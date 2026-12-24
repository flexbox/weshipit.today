import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import {
  EXPIRED_REASON_LABELS,
  POSTING_SOURCES,
  type ExpiredReason,
} from './model';
import { MISSING_LABELS, postingAgeDays } from './readiness';
import {
  BusinessError,
  type Db,
  findContactEmail,
  findDecisionMakers,
  getHunterBudget,
  loadBundle,
  loadBundles,
  logActivity,
  setBusinessAction,
  touchTaskHeartbeat,
  upsertBusiness,
  upsertContact,
  upsertJobPosting,
} from './repository';
import {
  actionInput,
  businessInput,
  contactInput,
  issuesOf,
  jobPostingInput,
  normalizeDomain,
} from './schemas';
import { type BusinessView, viewOf } from './week';

/**
 * The MCP server the Monday task talks to. It can read the businesses and
 * write what it found; it cannot send a message, delete anything, change a
 * status or reopen a business that was set aside. The Hunter key stays in
 * HQ: the task only asks HQ to look a decision-maker or an email up.
 */

export const MCP_INSTRUCTIONS = `HQ est le CRM de prospection de weshipit.today. Tu y écris le résultat de la veille du lundi : des entreprises (« businesses ») qui recrutent en React Native, leurs offres, un décideur, et le brouillon du premier message. David relit et envoie lui-même.

Ordre des appels :
1. list_businesses et get_hunter_budget, pour savoir ce qui existe déjà.
2. D’abord terminer les entreprises « en préparation » (champ missing), puis en chercher de nouvelles. Objectif : 6 entreprises prêtes par semaine.
3. Pour chaque entreprise : upsert_business (avec l’effectif) → upsert_job_posting (une par offre) → find_decision_makers si elle n’a pas encore de contact (Hunter cherche le décideur et son email) → sinon, ou si Hunter ne trouve rien : upsert_business_contact (le décideur trouvé sur le web) puis find_contact_email → set_business_action (raison + brouillon).

Règles :
- Une entreprise = un domaine. Une offre = une URL. Rappeler un outil avec les mêmes valeurs ne crée pas de doublon.
- Ne jamais inventer une URL, un nom ou un email. Un contact sans source_url (page publique où son nom et son poste sont écrits) est refusé.
- LinkedIn : ne garder que l’URL d’un profil trouvée par une recherche web publique. Ne pas ouvrir ni copier le contenu d’un profil.
- Une entreprise au statut disqualified ne se rouvre pas : la laisser. Un contact opted_out ne se modifie plus.
- Décideur visé selon l’effectif : moins de 50 personnes, CTO puis cofondateur ou CEO ; de 50 à 300, CTO, VP Engineering, Head of Mobile ou Engineering Manager Mobile ; plus de 300, Head of Mobile ou Engineering Manager Mobile. Le CPO en second si l’offre parle de roadmap produit. Trois contacts au plus par entreprise, un seul principal.
- Hunter : find_decision_makers une fois par entreprise (2 crédits au plus, une seule recherche tous les 90 jours), puis un seul find_contact_email par entreprise, pour un contact principal trouvé sur le web. Si le budget est épuisé ou si rien n’est trouvé, le message partira par LinkedIn : écrire alors le brouillon sans objet.
- Brouillon : en français, court, sans jargon, signé « David — weshipit.today ». Offre en ligne depuis moins de 60 jours : proposer un renfort le temps du recrutement. Depuis 60 jours ou plus : poste non pourvu, proposer une mission. Ne pas écrire de mention de désinscription ni d’origine du contact : HQ les ajoute à chaque email.
- Tu ne peux ni envoyer, ni supprimer, ni changer un statut.`;

const ok = (value: unknown) => ({
  content: [{ text: JSON.stringify(value, null, 2), type: 'text' as const }],
});

const refused = (message: string) => ({
  content: [{ text: message, type: 'text' as const }],
  isError: true,
});

function summary(view: BusinessView, now: Date) {
  const { business } = view.bundle;
  return {
    contacted_at: business.contacted_at,
    domain: business.domain,
    group: view.group,
    id: business.id,
    live_postings: view.live.map((posting) => ({
      age_days: postingAgeDays(posting, now),
      title: posting.title,
      url: posting.url,
    })),
    /** What is still needed before David can contact the business. */
    missing: view.missing.map((piece) => MISSING_LABELS[piece]),
    name: business.name,
    open_action: view.open && {
      channel: view.open.channel,
      due_at: view.dueAt ?? view.open.due_at,
      has_draft: Boolean(view.open.draft_body?.trim()),
      kind: view.open.kind,
    },
    primary_contact: view.primary && {
      email_status: view.primary.email_status,
      has_linkedin: Boolean(view.primary.linkedin_url),
      id: view.primary.id,
      name: `${view.primary.first_name} ${view.primary.last_name}`,
      opted_out: view.primary.opted_out,
      title: view.primary.title,
    },
    status: business.status,
  };
}

export function createBusinessesMcpServer(db: Db): McpServer {
  const server = new McpServer(
    { name: 'weshipit-hq-businesses', version: '1.0.0' },
    { instructions: MCP_INSTRUCTIONS },
  );

  /**
   * Every tool leaves a trace of the call (the Monday reminder warns when
   * the task goes silent) and turns a refused rule into an answer the task
   * can read and act on.
   */
  const guarded =
    <Args>(handler: (args: Args, now: Date) => Promise<unknown>) =>
    async (args: Args) => {
      const now = new Date();
      await touchTaskHeartbeat(db, now);
      try {
        return ok(await handler(args, now));
      } catch (error) {
        if (error instanceof BusinessError) return refused(error.message);
        if (error instanceof z.ZodError) return refused(issuesOf(error));
        console.error('[hq] mcp: tool failed', error);
        return refused('Erreur interne de HQ. Réessayer plus tard.');
      }
    };

  server.registerTool(
    'list_businesses',
    {
      annotations: { readOnlyHint: true },
      description:
        'Liste toutes les entreprises déjà dans HQ avec leur statut, leur groupe et ce qui leur manque (missing). À appeler en premier. Les groupes : ready (prête à contacter), preparing (recherche à terminer), follow_up, waiting, reminder, in_discussion, customer, no_reply, disqualified.',
      inputSchema: {
        group: z
          .string()
          .optional()
          .describe('Ne garder qu’un groupe, par exemple "preparing".'),
      },
    },
    guarded<{ group?: string }>(async ({ group }, now) => {
      const views = (await loadBundles(db)).map((bundle) =>
        viewOf(bundle, now),
      );
      return views
        .filter((view) => !group || view.group === group)
        .map((view) => summary(view, now));
    }),
  );

  server.registerTool(
    'get_business',
    {
      annotations: { readOnlyHint: true },
      description:
        'Tout ce que HQ sait d’une entreprise : offres, contacts, brouillon en cours, historique récent. Donner son id ou son domaine.',
      inputSchema: {
        domain: z
          .string()
          .optional()
          .describe('Domaine, par exemple "example.com".'),
        id: z
          .string()
          .optional()
          .describe('Identifiant renvoyé par list_businesses.'),
      },
    },
    guarded<{ id?: string; domain?: string }>(async (args, now) => {
      let id = args.id;
      if (!id) {
        const domain = args.domain ? normalizeDomain(args.domain) : null;
        if (!domain)
          throw new BusinessError('Donner un id ou un domaine valide.');
        const { data, error } = await db
          .from('businesses')
          .select('id')
          .eq('domain', domain)
          .maybeSingle();
        if (error) throw error;
        if (!data) return { found: false };
        id = data.id;
      }
      const bundle = await loadBundle(db, id);
      if (!bundle) return { found: false };
      const { data: activities, error } = await db
        .from('business_activities')
        .select('type, actor, detail, created_at')
        .eq('business_id', id)
        .order('created_at', { ascending: false })
        .limit(20);
      if (error) throw error;
      const view = viewOf(bundle, now);
      return {
        ...summary(view, now),
        activities,
        business: bundle.business,
        contacts: bundle.contacts.map((contact) => ({
          email: contact.email,
          email_status: contact.email_status,
          first_name: contact.first_name,
          id: contact.id,
          is_primary: contact.is_primary,
          last_name: contact.last_name,
          linkedin_url: contact.linkedin_url,
          opted_out: contact.opted_out,
          source_url: contact.source_url,
          title: contact.title,
        })),
        found: true,
        open_action: view.open && {
          channel: view.open.channel,
          draft_body: view.open.draft_body,
          draft_subject: view.open.draft_subject,
          due_at: view.open.due_at,
          kind: view.open.kind,
          signal: view.open.signal,
        },
        postings: bundle.postings.map((posting) => ({
          age_days: postingAgeDays(posting, now),
          expired_reason: posting.expired_reason
            ? EXPIRED_REASON_LABELS[posting.expired_reason as ExpiredReason]
            : null,
          source: posting.source,
          status: posting.status,
          title: posting.title,
          url: posting.url,
        })),
      };
    }),
  );

  server.registerTool(
    'upsert_business',
    {
      description:
        'Crée une entreprise ou complète celle qui existe déjà pour ce domaine. Ne change jamais son statut. rn_confirmed demande rn_evidence_url ; une levée de fonds demande last_funding_source_url. Laisser vide ce qui n’est pas connu.',
      inputSchema: {
        city: z.string().optional(),
        domain: z
          .string()
          .describe(
            'Domaine du site de l’entreprise, par exemple "example.com".',
          ),
        headcount: z.number().optional().describe('Effectif approximatif.'),
        last_funding_amount_eur: z.number().optional(),
        last_funding_date: z.string().optional().describe('AAAA-MM-JJ'),
        last_funding_source_url: z.string().optional(),
        name: z.string(),
        remote_friendly: z.boolean().optional(),
        rn_confirmed: z
          .boolean()
          .optional()
          .describe('React Native est utilisé en production.'),
        rn_evidence_url: z
          .string()
          .optional()
          .describe(
            'Page qui le prouve : offre, article technique, fiche de store.',
          ),
      },
    },
    guarded<Record<string, unknown>>(async (args) => {
      const { business, created } = await upsertBusiness(
        db,
        businessInput.parse(args),
      );
      return {
        created,
        id: business.id,
        note:
          business.status === 'disqualified'
            ? 'Entreprise écartée par David : ne rien préparer pour elle.'
            : undefined,
        status: business.status,
      };
    }),
  );

  server.registerTool(
    'upsert_job_posting',
    {
      description:
        'Enregistre une offre vue en ligne aujourd’hui, ou rafraîchit sa date « vue pour la dernière fois ». Une offre = une URL. seen: "expired" pour signaler une offre qui a disparu (utile pour LinkedIn, que HQ ne vérifie pas lui-même).',
      inputSchema: {
        business_id: z.string(),
        seen: z.enum(['live', 'expired']).optional(),
        source: z.enum(POSTING_SOURCES),
        title: z.string(),
        url: z.string().describe('URL exacte de l’offre, telle que vue.'),
      },
    },
    guarded<Record<string, unknown>>(async (args, now) => {
      const { created, posting } = await upsertJobPosting(
        db,
        jobPostingInput.parse(args),
        'task',
        now,
      );
      return { created, id: posting.id, status: posting.status };
    }),
  );

  server.registerTool(
    'upsert_business_contact',
    {
      description:
        'Enregistre un décideur de l’entreprise. source_url est obligatoire : la page publique où son nom et son poste sont écrits. Trois contacts au plus, un seul principal (le premier l’est d’office). linkedin_url : seulement l’adresse d’un profil (linkedin.com/in/…), trouvée par une recherche web. email : seulement s’il est écrit sur une page publique, sinon utiliser find_contact_email.',
      inputSchema: {
        business_id: z.string(),
        email: z.string().optional(),
        first_name: z.string(),
        is_primary: z.boolean().optional(),
        last_name: z.string(),
        linkedin_url: z.string().optional(),
        source_url: z.string(),
        title: z.string().optional().describe('Poste, par exemple "CTO".'),
      },
    },
    guarded<Record<string, unknown>>(async (args, now) => {
      const { contact, created } = await upsertContact(
        db,
        contactInput.parse(args),
        'web',
        now,
      );
      return {
        created,
        email_status: contact.email_status,
        id: contact.id,
        is_primary: contact.is_primary,
      };
    }),
  );

  server.registerTool(
    'get_hunter_budget',
    {
      annotations: { readOnlyHint: true },
      description:
        'Crédits Hunter restants ce mois-ci. À zéro, find_decision_makers et find_contact_email refusent : chercher le décideur sur le web et préparer un message LinkedIn.',
      inputSchema: {},
    },
    guarded(async (_args, now) => {
      const budget = await getHunterBudget(db, { askHunter: true, now });
      return {
        budget: budget.budget,
        configured: budget.configured,
        remaining: budget.remaining,
        used: budget.used,
      };
    }),
  );

  server.registerTool(
    'find_contact_email',
    {
      description:
        'Demande à Hunter l’email du contact principal d’une entreprise (1 crédit, 0,5 de plus si une vérification est nécessaire). HQ refuse si l’email est déjà connu, si Hunter n’a rien trouvé il y a moins de 90 jours, si le contact s’est opposé ou si le budget est épuisé. Un refus n’est pas une erreur : passer par LinkedIn.',
      inputSchema: { contact_id: z.string() },
    },
    guarded<{ contact_id: string }>(async ({ contact_id }, now) => {
      const { budget, message, outcome } = await findContactEmail(
        db,
        z
          .string()
          .regex(/^[0-9a-f-]{36}$/i)
          .parse(contact_id),
        'task',
        { now },
      );
      return {
        credits_remaining: budget.remaining,
        email_status: outcome.ok ? outcome.result.email_status : undefined,
        found: outcome.ok && Boolean(outcome.result.email),
        message,
        refused: !outcome.ok,
      };
    }),
  );

  server.registerTool(
    'find_decision_makers',
    {
      description:
        'Demande à Hunter les décideurs d’une entreprise (CTO, CEO, cofondateur, VP Engineering, Head of Mobile ou Engineering Manager, selon l’effectif) et les enregistre avec leur email : deux au plus, 1 crédit par personne trouvée. Le meilleur devient le contact principal s’il n’y en a pas. À appeler avant de chercher un décideur sur le web. HQ refuse si l’entreprise a déjà 3 contacts, si Hunter a déjà cherché il y a moins de 90 jours ou si le budget est épuisé. Un refus ou un résultat vide n’est pas une erreur : chercher alors sur le web.',
      inputSchema: { business_id: z.string() },
    },
    guarded<{ business_id: string }>(async ({ business_id }, now) => {
      const { added, budget, message, refused } = await findDecisionMakers(
        db,
        z
          .string()
          .regex(/^[0-9a-f-]{36}$/i)
          .parse(business_id),
        'task',
        { now },
      );
      return {
        contacts: added.map((contact) => ({
          email_status: contact.email_status,
          id: contact.id,
          is_primary: contact.is_primary,
          name: `${contact.first_name} ${contact.last_name}`,
          title: contact.title,
        })),
        credits_remaining: budget.remaining,
        message,
        refused: refused !== null,
      };
    }),
  );

  server.registerTool(
    'set_business_action',
    {
      description:
        'Écrit la raison de contacter l’entreprise maintenant (signal) et le brouillon du message : premier message d’une entreprise repérée, ou relance ouverte d’une entreprise déjà contactée. Le canal n’est pas un choix : email si un email est connu (draft_subject obligatoire), LinkedIn sinon (pas d’objet). Demande un contact principal joignable.',
      inputSchema: {
        business_id: z.string(),
        draft_body: z
          .string()
          .describe('Le message, signé « David — weshipit.today ».'),
        draft_subject: z.string().optional().describe('Objet, pour un email.'),
        signal: z
          .string()
          .describe(
            'Une phrase : pourquoi maintenant. Par exemple l’offre et son ancienneté.',
          ),
      },
    },
    guarded<Record<string, unknown>>(async (args, now) => {
      const action = await setBusinessAction(db, actionInput.parse(args), now);
      return { channel: action.channel, id: action.id, kind: action.kind };
    }),
  );

  server.registerTool(
    'log_business_activity',
    {
      description:
        'Ajoute une note à l’historique d’une entreprise : une information utile à David qui n’a pas sa place ailleurs.',
      inputSchema: {
        business_id: z.string(),
        text: z.string().describe('Une ou deux phrases.'),
      },
    },
    guarded<{ business_id: string; text: string }>(async (args) => {
      const input = z
        .object({
          business_id: z.string().regex(/^[0-9a-f-]{36}$/i),
          text: z.string().trim().min(1).max(1000),
        })
        .parse(args);
      const bundle = await loadBundle(db, input.business_id);
      if (!bundle) throw new BusinessError('Entreprise introuvable.');
      await logActivity(db, input.business_id, 'note', 'task', {
        text: input.text,
      });
      return { logged: true };
    }),
  );

  return server;
}
