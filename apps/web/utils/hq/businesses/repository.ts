import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../database.types';
import { isLinkedinUrl } from './freshness';
import {
  type DomainSearchPerson,
  getHunter,
  HunterError,
  type HunterClient,
} from './hunter';
import {
  type BudgetState,
  budgetState,
  DECISION_MAKER_REFUSAL_LABELS,
  type DecisionMakerRefusal,
  decisionMakerLimit,
  decisionMakerTitles,
  emailStatusOf,
  rankDecisionMakers,
  lookUpEmail,
  type LookupOutcome,
  monthlyBudget,
  monthStart,
  REFUSAL_LABELS,
} from './hunter-budget';
import {
  type ActivityActor,
  type ActivityType,
  type Business,
  type BusinessAction,
  type BusinessContact,
  type BusinessStatus,
  DAY_MS,
  type EmailStatus,
  type JobPosting,
  MAX_CONTACTS_PER_BUSINESS,
} from './model';
import { contactChannel } from './next-action';
import type {
  ActionInput,
  BusinessInput,
  ContactInput,
  JobPostingInput,
} from './schemas';
import {
  type BusinessBundle,
  openAction,
  planSync,
  primaryContact,
  type SyncPlan,
} from './sync';

/**
 * Every read and write of the Businesses tables. The Monday task (through
 * the MCP server), the HQ screens and the scheduled jobs all go through
 * here, so the rules hold whoever is asking. Nothing here sends a message,
 * and nothing deletes a business.
 */

export type Db = SupabaseClient<Database>;

/** A refusal the caller can show as is: a rule said no. */
export class BusinessError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BusinessError';
  }
}

/** Statuses that can still have something to do. */
const ACTIVE_STATUSES: BusinessStatus[] = [
  'prospect',
  'contacted',
  'in_discussion',
];

const BUNDLE_SELECT =
  '*, business_job_postings(*), business_contacts(*), business_actions(*)';

type BundleRow = Business & {
  business_job_postings: JobPosting[];
  business_contacts: BusinessContact[];
  business_actions: BusinessAction[];
};

function toBundle(row: BundleRow): BusinessBundle {
  const {
    business_actions: actions,
    business_contacts: contacts,
    business_job_postings: postings,
    ...business
  } = row;
  return {
    actions,
    business,
    contacts: [...contacts].sort(
      (a, b) =>
        Number(b.is_primary) - Number(a.is_primary) ||
        a.created_at.localeCompare(b.created_at),
    ),
    postings: [...postings].sort((a, b) =>
      b.first_seen_at.localeCompare(a.first_seen_at),
    ),
  };
}

export async function loadBundles(
  db: Db,
  filter: { statuses?: readonly BusinessStatus[] } = {},
): Promise<BusinessBundle[]> {
  let query = db
    .from('businesses')
    .select(BUNDLE_SELECT)
    .order('created_at', { ascending: false });
  if (filter.statuses) query = query.in('status', [...filter.statuses]);
  const { data, error } = await query;
  if (error) throw error;
  return (data as unknown as BundleRow[]).map(toBundle);
}

export async function loadBundle(
  db: Db,
  id: string,
): Promise<BusinessBundle | null> {
  const { data, error } = await db
    .from('businesses')
    .select(BUNDLE_SELECT)
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data ? toBundle(data as unknown as BundleRow) : null;
}

async function requireBundle(db: Db, id: string): Promise<BusinessBundle> {
  const bundle = await loadBundle(db, id);
  if (!bundle) throw new BusinessError('Entreprise introuvable.');
  return bundle;
}

export async function logActivity(
  db: Db,
  businessId: string,
  type: ActivityType,
  actor: ActivityActor,
  detail: Record<string, unknown> = {},
): Promise<void> {
  const { error } = await db.from('business_activities').insert({
    actor,
    business_id: businessId,
    detail: detail as never,
    type,
  });
  // The history is a record, not a rule: a failed line never blocks a click.
  if (error) console.error('[hq] businesses: activity not logged', error);
}

/* ------------------------------------------------------------------ */
/* Keeping the open action in line                                     */
/* ------------------------------------------------------------------ */

const UNIQUE_VIOLATION = '23505';

async function applyPlan(
  db: Db,
  bundle: BusinessBundle,
  plan: SyncPlan,
  now: Date,
): Promise<void> {
  const at = now.toISOString();
  const businessId = bundle.business.id;

  if (plan.cancelOpenId) {
    const { error } = await db
      .from('business_actions')
      .update({ cancelled_at: at, updated_at: at })
      .eq('id', plan.cancelOpenId)
      .is('done_at', null);
    if (error) throw error;
  }
  if (plan.closeNoReply) {
    const { error } = await db
      .from('businesses')
      .update({ status: 'no_reply', updated_at: at })
      .eq('id', businessId)
      .eq('status', 'contacted');
    if (error) throw error;
    await logActivity(db, businessId, 'status_changed', 'system', {
      from: 'contacted',
      reason: 'Deux relances sans réponse',
      to: 'no_reply',
    });
  }
  if (plan.update) {
    const { error } = await db
      .from('business_actions')
      .update({
        ...plan.update.patch,
        // A new date replaces any snooze of the old one.
        ...(plan.update.patch.due_at ? { snoozed_until: null } : {}),
        updated_at: at,
      })
      .eq('id', plan.update.id);
    if (error) throw error;
  }
  if (plan.create) {
    const { error } = await db
      .from('business_actions')
      .insert({ ...plan.create, business_id: businessId });
    // Two requests at once: the other one created it, which is fine.
    if (error && error.code !== UNIQUE_VIOLATION) throw error;
  }
}

/** Brings the open action of one business in line with its state. */
export async function syncBusiness(
  db: Db,
  businessId: string,
  now = new Date(),
): Promise<void> {
  const bundle = await loadBundle(db, businessId);
  if (!bundle) return;
  await applyPlan(db, bundle, planSync(bundle, now), now);
}

/**
 * The same for every business that can still have something to do. Run by
 * the daily job: it closes the businesses that stayed silent, and repairs
 * what a failed request left behind.
 */
export async function syncAll(db: Db, now = new Date()): Promise<number> {
  const bundles = await loadBundles(db, { statuses: ACTIVE_STATUSES });
  let changed = 0;
  for (const bundle of bundles) {
    const plan = planSync(bundle, now);
    if (plan.cancelOpenId || plan.closeNoReply || plan.create || plan.update) {
      await applyPlan(db, bundle, plan, now);
      changed += 1;
    }
  }
  return changed;
}

/* ------------------------------------------------------------------ */
/* Writes shared by the Monday task and the HQ forms                    */
/* ------------------------------------------------------------------ */

type Defined<T> = { [K in keyof T]?: Exclude<T[K], undefined> };

/** Drops the keys left out, so an update never erases what it doesn't name. */
function defined<T extends Record<string, unknown>>(value: T): Defined<T> {
  return Object.fromEntries(
    Object.entries(value).filter(([, item]) => item !== undefined),
  ) as Defined<T>;
}

/** What the Monday task is told about a business the owner set aside. */
export const SET_ASIDE_NOTE =
  'Entreprise écartée par David : ne rien préparer pour elle.';

/** The Monday task writes nothing to a business set aside. */
async function refuseSetAside(db: Db, businessId: string) {
  const { data, error } = await db
    .from('businesses')
    .select('status')
    .eq('id', businessId)
    .maybeSingle();
  if (error) throw error;
  if (data?.status === 'disqualified') throw new BusinessError(SET_ASIDE_NOTE);
}

/**
 * One business per domain: creates it, or completes the one that exists.
 * A business set aside is returned as it is to the Monday task.
 */
export async function upsertBusiness(
  db: Db,
  input: BusinessInput,
  actor: ActivityActor = 'owner',
): Promise<{ business: Business; created: boolean }> {
  const { data: existing, error: readError } = await db
    .from('businesses')
    .select('*')
    .eq('domain', input.domain)
    .maybeSingle();
  if (readError) throw readError;

  if (!existing) {
    const { data, error } = await db
      .from('businesses')
      .insert(defined(input) as BusinessInput)
      .select('*')
      .single();
    if (error) throw error;
    return { business: data, created: true };
  }

  if (actor === 'task' && existing.status === 'disqualified') {
    return { business: existing, created: false };
  }

  const { domain: _domain, ...facts } = input;
  const { data, error } = await db
    .from('businesses')
    .update({ ...defined(facts), updated_at: new Date().toISOString() })
    .eq('id', existing.id)
    .select('*')
    .single();
  if (error) throw error;
  return { business: data, created: false };
}

/**
 * Records a posting seen by the Monday task or typed by hand. Calling it
 * again with the same URL only refreshes "last seen".
 */
export async function upsertJobPosting(
  db: Db,
  input: JobPostingInput,
  actor: ActivityActor,
  now = new Date(),
): Promise<{ posting: JobPosting; created: boolean }> {
  if (actor === 'task') await refuseSetAside(db, input.business_id);
  const at = now.toISOString();
  const linkedin = isLinkedinUrl(input.url);
  // HQ never reads LinkedIn, so it can only take the task's word for it.
  const liveStatus = linkedin ? 'unverifiable' : 'live';
  const source = linkedin ? 'linkedin' : input.source;

  const { data: existing, error: readError } = await db
    .from('business_job_postings')
    .select('*')
    .eq('url', input.url)
    .maybeSingle();
  if (readError) throw readError;
  if (existing && existing.business_id !== input.business_id) {
    throw new BusinessError(
      'Cette offre est déjà rattachée à une autre entreprise.',
    );
  }

  let posting: JobPosting;
  if (!existing) {
    const { data, error } = await db
      .from('business_job_postings')
      .insert({
        business_id: input.business_id,
        expired_reason: input.seen === 'expired' ? 'not_found' : null,
        source,
        status: input.seen === 'expired' ? 'expired' : liveStatus,
        title: input.title,
        url: input.url,
      })
      .select('*')
      .single();
    if (error) throw error;
    posting = data;
    await logActivity(db, input.business_id, 'posting_detected', actor, {
      source,
      title: input.title,
      url: input.url,
    });
  } else if (input.seen === 'expired') {
    const { data, error } = await db
      .from('business_job_postings')
      .update({
        expired_reason: existing.expired_reason ?? 'not_found',
        status: 'expired',
        title: input.title,
      })
      .eq('id', existing.id)
      .select('*')
      .single();
    if (error) throw error;
    posting = data;
    if (existing.status !== 'expired') {
      await logActivity(db, input.business_id, 'posting_expired', actor, {
        reason: 'not_found',
        url: input.url,
      });
    }
  } else {
    const revived = existing.status === 'expired';
    const { data, error } = await db
      .from('business_job_postings')
      .update({
        last_seen_at: at,
        title: input.title,
        ...(revived
          ? { check_failures: 0, expired_reason: null, status: liveStatus }
          : {}),
      })
      .eq('id', existing.id)
      .select('*')
      .single();
    if (error) throw error;
    posting = data;
    if (revived) {
      await logActivity(db, input.business_id, 'posting_revived', actor, {
        url: input.url,
      });
    }
  }

  await syncBusiness(db, input.business_id, now);
  return { created: !existing, posting };
}

const LINKEDIN_TAKEN =
  'Ce profil LinkedIn est déjà rattaché à un autre contact.';

async function demoteOtherPrimary(db: Db, businessId: string, keepId?: string) {
  let query = db
    .from('business_contacts')
    .update({ is_primary: false })
    .eq('business_id', businessId)
    .eq('is_primary', true);
  if (keepId) query = query.neq('id', keepId);
  const { error } = await query;
  if (error) throw error;
}

/**
 * Records a decision-maker. At most three per business, one of them
 * primary. A contact who opted out is never touched again. `source` says
 * who is writing: 'web' is the Monday task, 'manual' the owner.
 */
export async function upsertContact(
  db: Db,
  input: ContactInput,
  source: 'web' | 'manual',
  now = new Date(),
): Promise<{ contact: BusinessContact; created: boolean }> {
  const bundle = await requireBundle(db, input.business_id);
  if (source === 'web' && bundle.business.status === 'disqualified') {
    throw new BusinessError(SET_ASIDE_NOTE);
  }
  const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
  const existing = bundle.contacts.find(
    (contact) =>
      same(contact.first_name, input.first_name) &&
      same(contact.last_name, input.last_name),
  );
  if (existing?.opted_out) {
    throw new BusinessError(
      'Ce contact refuse d’être contacté : sa fiche ne change plus.',
    );
  }

  // A business with contacts keeps a primary one: `is_primary: false` is
  // only heard when another contact holds the place.
  const otherPrimary = bundle.contacts.some(
    (contact) => contact.is_primary && contact.id !== existing?.id,
  );
  const wantsPrimary = !otherPrimary || Boolean(input.is_primary);

  // Checked before anything is written: the unique index would refuse the
  // profile after the primary contact was demoted.
  if (input.linkedin_url) {
    let taken = db
      .from('business_contacts')
      .select('id')
      .eq('linkedin_url', input.linkedin_url);
    if (existing) taken = taken.neq('id', existing.id);
    const { data, error } = await taken;
    if (error) throw error;
    if (data.length > 0) throw new BusinessError(LINKEDIN_TAKEN);
  }

  let contact: BusinessContact;
  try {
    if (!existing) {
      if (bundle.contacts.length >= MAX_CONTACTS_PER_BUSINESS) {
        throw new BusinessError(
          `Déjà ${MAX_CONTACTS_PER_BUSINESS} contacts pour cette entreprise : c’est le maximum.`,
        );
      }
      if (wantsPrimary) await demoteOtherPrimary(db, input.business_id);
      const { data, error } = await db
        .from('business_contacts')
        .insert({
          business_id: input.business_id,
          email: input.email ?? null,
          // An address read on a public page was never checked by Hunter.
          email_status: input.email ? 'found_unverified' : 'none',
          first_name: input.first_name,
          is_primary: wantsPrimary,
          last_name: input.last_name,
          linkedin_url: input.linkedin_url ?? null,
          source,
          source_fetched_at: now.toISOString(),
          source_url: input.source_url,
          title: input.title ?? null,
        })
        .select('*')
        .single();
      if (error) throw error;
      contact = data;
    } else {
      if (wantsPrimary && !existing.is_primary) {
        await demoteOtherPrimary(db, input.business_id, existing.id);
      }
      const { data, error } = await db
        .from('business_contacts')
        .update({
          ...defined({
            linkedin_url: input.linkedin_url ?? undefined,
            title: input.title ?? undefined,
          }),
          // A known address is kept: only an empty one is filled in.
          ...(input.email && !existing.email
            ? { email: input.email, email_status: 'found_unverified' }
            : {}),
          is_primary: wantsPrimary,
          source_fetched_at: now.toISOString(),
          source_url: input.source_url,
        })
        .eq('id', existing.id)
        .select('*')
        .single();
      if (error) throw error;
      contact = data;
    }
  } catch (error) {
    if ((error as { code?: string }).code === UNIQUE_VIOLATION) {
      throw new BusinessError(LINKEDIN_TAKEN);
    }
    throw error;
  }

  await syncBusiness(db, input.business_id, now);
  return { contact, created: !existing };
}

/**
 * Writes the reason and the draft of the next message: the first message of
 * a spotted business, or the open follow-up of a contacted one. The channel
 * is not a choice: email when one is known, LinkedIn otherwise.
 */
export async function setBusinessAction(
  db: Db,
  input: ActionInput,
  now = new Date(),
): Promise<BusinessAction> {
  const bundle = await requireBundle(db, input.business_id);
  const { business } = bundle;
  if (business.status !== 'prospect' && business.status !== 'contacted') {
    throw new BusinessError(
      `Aucun message à préparer pour une entreprise au statut « ${business.status} ».`,
    );
  }
  const primary = primaryContact(bundle.contacts);
  const channel = contactChannel(
    primary && {
      emailStatus: primary.email_status as EmailStatus,
      hasLinkedin: Boolean(primary.linkedin_url),
      optedOut: primary.opted_out,
    },
  );
  if (!primary || !channel) {
    throw new BusinessError(
      'Il faut d’abord un contact principal avec un email ou un profil LinkedIn.',
    );
  }
  if (channel === 'email' && !input.draft_subject) {
    throw new BusinessError('Un email a besoin d’un objet (draft_subject).');
  }

  const at = now.toISOString();
  const open = openAction(bundle.actions);
  const draft = {
    channel,
    contact_id: primary.id,
    draft_body: input.draft_body,
    draft_subject: channel === 'email' ? input.draft_subject : null,
    signal: input.signal,
    updated_at: at,
  };

  if (business.status === 'contacted') {
    if (!open || open.kind === 'first_message' || open.kind === 'reminder') {
      throw new BusinessError(
        'Aucune relance ouverte pour cette entreprise : rien à rédiger.',
      );
    }
    const { data, error } = await db
      .from('business_actions')
      .update(draft)
      .eq('id', open.id)
      .select('*')
      .single();
    if (error) throw error;
    return data;
  }

  if (open && open.kind !== 'first_message') {
    await db
      .from('business_actions')
      .update({ cancelled_at: at, updated_at: at })
      .eq('id', open.id);
  }
  if (open?.kind === 'first_message') {
    const { data, error } = await db
      .from('business_actions')
      .update(draft)
      .eq('id', open.id)
      .select('*')
      .single();
    if (error) throw error;
    return data;
  }
  const { data, error } = await db
    .from('business_actions')
    .insert({
      ...draft,
      business_id: business.id,
      due_at: at,
      kind: 'first_message',
    })
    .select('*')
    .single();
  if (error) throw error;
  return data;
}

/* ------------------------------------------------------------------ */
/* Hunter                                                               */
/* ------------------------------------------------------------------ */

export interface HunterBudget extends BudgetState {
  configured: boolean;
}

/**
 * Credits left this month. With `askHunter`, what the Hunter plan itself
 * has left caps the answer (a free call); the screens skip it.
 */
export async function getHunterBudget(
  db: Db,
  {
    askHunter = false,
    hunter = getHunter(),
    now = new Date(),
  }: { askHunter?: boolean; hunter?: HunterClient | null; now?: Date } = {},
): Promise<HunterBudget> {
  const { data, error } = await db
    .from('hunter_usage')
    .select('credits')
    .gte('created_at', monthStart(now).toISOString());
  if (error) throw error;
  const usedThisMonth = data.reduce((sum, row) => sum + Number(row.credits), 0);

  let hunterRemaining: number | null = null;
  if (askHunter && hunter) {
    try {
      hunterRemaining = (await hunter.account()).searchesRemaining;
    } catch (accountError) {
      // HQ's own ledger is enough to decide.
      console.error(
        '[hq] businesses: Hunter account unreachable',
        accountError,
      );
    }
  }
  return {
    ...budgetState({
      budget: monthlyBudget(),
      hunterRemaining,
      usedThisMonth,
    }),
    configured: hunter !== null,
  };
}

export type FindEmailResult = {
  outcome: LookupOutcome;
  /** One sentence for the person or the task that asked. */
  message: string;
  budget: HunterBudget;
};

/**
 * Asks Hunter for the email of one contact, behind the budget guard. A
 * refusal or an outage changes nothing: LinkedIn stays the way in.
 */
export async function findContactEmail(
  db: Db,
  contactId: string,
  actor: ActivityActor,
  {
    hunter = getHunter(),
    now = new Date(),
  }: { hunter?: HunterClient | null; now?: Date } = {},
): Promise<FindEmailResult> {
  const { data: contact, error } = await db
    .from('business_contacts')
    .select('*, businesses(id, domain, status)')
    .eq('id', contactId)
    .maybeSingle();
  if (error) throw error;
  if (!contact?.businesses) throw new BusinessError('Contact introuvable.');
  const business = contact.businesses;

  const before = await getHunterBudget(db, { askHunter: true, hunter, now });
  const outcome = await lookUpEmail(
    {
      businessStatus: business.status,
      contact,
      domain: business.domain,
      firstName: contact.first_name,
      lastName: contact.last_name,
      now,
      remaining: before.remaining,
    },
    {
      hunter,
      async logUsage(endpoint, credits) {
        const { error: usageError } = await db
          .from('hunter_usage')
          .insert({ business_id: business.id, credits, endpoint });
        if (usageError) throw usageError;
      },
    },
  );

  if (!outcome.ok) {
    return {
      budget: before,
      message:
        outcome.reason === 'hunter_error'
          ? `Hunter ne répond pas (${outcome.error.kind}) : passer par LinkedIn, ou réessayer plus tard.`
          : REFUSAL_LABELS[outcome.reason],
      outcome,
    };
  }

  const { result } = outcome;
  const { error: updateError } = await db
    .from('business_contacts')
    .update({
      email: result.email,
      email_status: result.email_status,
      hunter_checked_at: now.toISOString(),
      hunter_score: result.hunter_score,
    })
    .eq('id', contact.id);
  if (updateError) throw updateError;
  await logActivity(
    db,
    business.id,
    result.email ? 'email_found' : 'email_not_found',
    actor,
    {
      claimed: result.claimed,
      contact_id: contact.id,
      credits: outcome.credits,
      score: result.hunter_score,
      status: result.email_status,
    },
  );
  await syncBusiness(db, business.id, now);

  const budget = await getHunterBudget(db, { hunter, now });
  return {
    budget,
    message: result.email
      ? result.email_status === 'verified'
        ? 'Email trouvé et vérifié.'
        : 'Email trouvé, non vérifié.'
      : result.claimed
        ? 'Cette personne a demandé à Hunter de ne plus traiter ses données : pas d’email, LinkedIn seulement.'
        : 'Hunter n’a rien trouvé : passer par LinkedIn.',
    outcome,
  };
}

export type FindDecisionMakersResult = {
  /** The contacts added, best first; empty when refused or none found. */
  added: BusinessContact[];
  refused: DecisionMakerRefusal | 'hunter_error' | null;
  credits: number;
  /** One sentence for the person or the task that asked. */
  message: string;
  budget: HunterBudget;
};

/** Where the contact's name and title can be checked: a public page, else Hunter. */
const hunterSourceOf = (person: DomainSearchPerson, domain: string) =>
  person.sources[0] ?? `https://hunter.io/search/${domain}`;

/**
 * Asks Hunter for a business's decision-makers (a Domain Search filtered by
 * the titles its headcount calls for), behind the budget guard, and records
 * up to two of them with their email. The best one becomes the primary
 * contact when the business has none. A refusal or an outage changes
 * nothing: the web search stays the way in.
 */
export async function findDecisionMakers(
  db: Db,
  businessId: string,
  actor: ActivityActor,
  {
    hunter = getHunter(),
    now = new Date(),
  }: { hunter?: HunterClient | null; now?: Date } = {},
): Promise<FindDecisionMakersResult> {
  const bundle = await requireBundle(db, businessId);
  const { business } = bundle;

  const { data: lastSearch, error: lastError } = await db
    .from('hunter_usage')
    .select('created_at')
    .eq('business_id', businessId)
    .eq('endpoint', 'domain-search')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (lastError) throw lastError;

  const before = await getHunterBudget(db, { askHunter: true, hunter, now });
  const refuse = (
    reason: DecisionMakerRefusal | 'hunter_error',
    message: string,
  ): FindDecisionMakersResult => ({
    added: [],
    budget: before,
    credits: 0,
    message,
    refused: reason,
  });

  const guard = decisionMakerLimit({
    businessStatus: business.status,
    contactCount: bundle.contacts.length,
    lastSearchAt: lastSearch?.created_at ?? null,
    now,
    remaining: before.remaining,
  });
  if (!hunter) {
    return refuse(
      'not_configured',
      DECISION_MAKER_REFUSAL_LABELS.not_configured,
    );
  }
  if (!guard.ok) {
    return refuse(guard.reason, DECISION_MAKER_REFUSAL_LABELS[guard.reason]);
  }

  const titles = decisionMakerTitles(business.headcount);
  let found: Awaited<ReturnType<HunterClient['searchDomain']>>;
  try {
    found = await hunter.searchDomain({
      domain: business.domain,
      jobTitles: titles,
      limit: guard.limit,
    });
  } catch (error) {
    if (!(error instanceof HunterError)) throw error;
    return refuse(
      'hunter_error',
      `Hunter ne répond pas (${error.kind}) : chercher le décideur sur le web, ou réessayer plus tard.`,
    );
  }
  // Recorded even at 0 credits: it starts the 90 days before a new search.
  const { error: usageError } = await db.from('hunter_usage').insert({
    business_id: businessId,
    credits: found.credits,
    endpoint: 'domain-search',
  });
  if (usageError) throw usageError;

  const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
  const known = (person: DomainSearchPerson) =>
    bundle.contacts.some(
      (contact) =>
        same(contact.first_name, person.firstName) &&
        same(contact.last_name, person.lastName),
    );
  const people = rankDecisionMakers(found.people, titles).filter(
    (person) => !known(person),
  );

  const added: BusinessContact[] = [];
  let hasPrimary = bundle.contacts.some((contact) => contact.is_primary);
  for (const person of people) {
    if (bundle.contacts.length + added.length >= MAX_CONTACTS_PER_BUSINESS) {
      break;
    }
    const row = {
      business_id: businessId,
      email: person.email,
      email_status: emailStatusOf(person),
      first_name: person.firstName,
      hunter_checked_at: now.toISOString(),
      hunter_score: Math.round(person.confidence),
      is_primary: !hasPrimary,
      last_name: person.lastName,
      linkedin_url:
        person.linkedin && isLinkedinUrl(person.linkedin)
          ? person.linkedin
          : null,
      source: 'hunter' as const,
      source_fetched_at: now.toISOString(),
      source_url: hunterSourceOf(person, business.domain),
      title: person.position,
    };
    let { data, error } = await db
      .from('business_contacts')
      .insert(row)
      .select('*')
      .single();
    // A LinkedIn profile already on another contact: keep the person without it.
    if (error?.code === UNIQUE_VIOLATION && row.linkedin_url) {
      ({ data, error } = await db
        .from('business_contacts')
        .insert({ ...row, linkedin_url: null })
        .select('*')
        .single());
    }
    if (error?.code === UNIQUE_VIOLATION) continue;
    if (error) throw error;
    if (data) {
      added.push(data);
      hasPrimary = true;
    }
  }

  await logActivity(
    db,
    businessId,
    added.length ? 'contacts_found' : 'contacts_not_found',
    actor,
    {
      credits: found.credits,
      names: added.map((contact) =>
        [`${contact.first_name} ${contact.last_name}`, contact.title]
          .filter(Boolean)
          .join(', '),
      ),
      titles,
    },
  );
  if (added.length) await syncBusiness(db, businessId, now);

  const budget = await getHunterBudget(db, { hunter, now });
  return {
    added,
    budget,
    credits: found.credits,
    message: added.length
      ? `${added.length === 1 ? 'Un décideur trouvé' : `${added.length} décideurs trouvés`} par Hunter : ${added
          .map((contact) =>
            contact.title
              ? `${contact.first_name} ${contact.last_name} (${contact.title})`
              : `${contact.first_name} ${contact.last_name}`,
          )
          .join(', ')}.`
      : found.people.length
        ? 'Hunter n’a trouvé que des personnes déjà enregistrées.'
        : 'Hunter n’a trouvé aucun décideur : chercher sur le web (page équipe, article, conférence).',
    refused: null,
  };
}

/* ------------------------------------------------------------------ */
/* What the owner does from the screens                                 */
/* ------------------------------------------------------------------ */

async function setStatus(
  db: Db,
  bundle: BusinessBundle,
  to: BusinessStatus,
  patch: Partial<Business>,
  now: Date,
  reason?: string,
) {
  const { error } = await db
    .from('businesses')
    .update({ ...patch, status: to, updated_at: now.toISOString() })
    .eq('id', bundle.business.id);
  if (error) throw error;
  if (bundle.business.status !== to) {
    await logActivity(db, bundle.business.id, 'status_changed', 'owner', {
      from: bundle.business.status,
      to,
      ...(reason ? { reason } : {}),
    });
  }
}

/** "Fait": the message was sent, or the reminder was handled. */
export async function markDone(
  db: Db,
  businessId: string,
  actionId: string,
  now = new Date(),
): Promise<void> {
  const bundle = await requireBundle(db, businessId);
  const open = openAction(bundle.actions);
  if (!open || open.id !== actionId) {
    throw new BusinessError(
      'Cette action a déjà été traitée. Recharge la page.',
    );
  }
  const at = now.toISOString();
  if (open.kind !== 'reminder') {
    const primary = primaryContact(bundle.contacts);
    if (!primary || primary.opted_out) {
      throw new BusinessError('Ce contact refuse d’être contacté.');
    }
    if (!open.draft_body?.trim()) {
      throw new BusinessError('Le brouillon est vide.');
    }
  }

  const { data: done, error } = await db
    .from('business_actions')
    .update({ done_at: at, updated_at: at })
    .eq('id', open.id)
    .is('done_at', null)
    .is('cancelled_at', null)
    .select('id');
  if (error) throw error;
  // A double click: the first one did the work.
  if (done.length === 0) return;

  if (open.kind === 'first_message') {
    await setStatus(db, bundle, 'contacted', { contacted_at: at }, now);
  } else if (open.kind === 'reminder') {
    const { error: clearError } = await db
      .from('businesses')
      .update({ remind_at: null, updated_at: at })
      .eq('id', businessId);
    if (clearError) throw clearError;
  }
  if (open.kind !== 'reminder') {
    await logActivity(db, businessId, 'message_sent', 'owner', {
      channel: open.channel,
      contact_id: open.contact_id,
      kind: open.kind,
    });
  }
  await syncBusiness(db, businessId, now);
}

/** Saves the edited draft of the open action. */
export async function saveDraft(
  db: Db,
  businessId: string,
  actionId: string,
  draft: { subject: string | null; body: string },
  now = new Date(),
): Promise<void> {
  const { data, error } = await db
    .from('business_actions')
    .update({
      draft_body: draft.body,
      draft_subject: draft.subject,
      updated_at: now.toISOString(),
    })
    .eq('id', actionId)
    .eq('business_id', businessId)
    .is('done_at', null)
    .is('cancelled_at', null)
    .select('id');
  if (error) throw error;
  if (data.length === 0) {
    throw new BusinessError(
      'Cette action a déjà été traitée. Recharge la page.',
    );
  }
}

/** "Reporter": the open action comes back in 1, 2 or 4 weeks. */
export async function snooze(
  db: Db,
  businessId: string,
  actionId: string,
  weeks: 1 | 2 | 4,
  now = new Date(),
): Promise<void> {
  const until = new Date(now.getTime() + weeks * 7 * DAY_MS).toISOString();
  const { data, error } = await db
    .from('business_actions')
    .update({ snoozed_until: until, updated_at: now.toISOString() })
    .eq('id', actionId)
    .eq('business_id', businessId)
    .is('done_at', null)
    .is('cancelled_at', null)
    .select('kind');
  if (error) throw error;
  if (data.length === 0) {
    throw new BusinessError(
      'Cette action a déjà été traitée. Recharge la page.',
    );
  }
  await logActivity(db, businessId, 'snoozed', 'owner', {
    kind: data[0].kind,
    until,
    weeks,
  });
}

/** "A répondu": the follow-ups stop, the business is in discussion. */
export async function markReplied(
  db: Db,
  businessId: string,
  now = new Date(),
) {
  const bundle = await requireBundle(db, businessId);
  if (!['contacted', 'no_reply'].includes(bundle.business.status)) {
    throw new BusinessError('Cette entreprise n’attend pas de réponse.');
  }
  await setStatus(db, bundle, 'in_discussion', {}, now);
  await logActivity(db, businessId, 'replied', 'owner');
  await syncBusiness(db, businessId, now);
}

/** "Appel obtenu": counted in the bet, and the business is in discussion. */
export async function bookCall(db: Db, businessId: string, now = new Date()) {
  const bundle = await requireBundle(db, businessId);
  if (['disqualified', 'prospect'].includes(bundle.business.status)) {
    throw new BusinessError(
      'Un appel se note sur une entreprise déjà contactée.',
    );
  }
  if (bundle.business.status !== 'customer') {
    await setStatus(db, bundle, 'in_discussion', {}, now);
  }
  await logActivity(db, businessId, 'call_booked', 'owner');
  await syncBusiness(db, businessId, now);
}

export async function markCustomer(
  db: Db,
  businessId: string,
  now = new Date(),
) {
  const bundle = await requireBundle(db, businessId);
  await setStatus(
    db,
    bundle,
    'customer',
    { disqualified_reason: null, remind_at: null },
    now,
  );
  await syncBusiness(db, businessId, now);
}

/** "Écarter": always with a reason, and never undone automatically. */
export async function disqualify(
  db: Db,
  businessId: string,
  reason: string,
  now = new Date(),
) {
  const bundle = await requireBundle(db, businessId);
  await setStatus(
    db,
    bundle,
    'disqualified',
    { disqualified_reason: reason, remind_at: null },
    now,
    reason,
  );
  await syncBusiness(db, businessId, now);
}

/** Back to "spotted", for a new round: only the owner can do this. */
export async function reopen(db: Db, businessId: string, now = new Date()) {
  const bundle = await requireBundle(db, businessId);
  if (primaryContact(bundle.contacts)?.opted_out) {
    throw new BusinessError(
      'Le contact principal refuse d’être contacté : choisis-en un autre avant de rouvrir.',
    );
  }
  await setStatus(
    db,
    bundle,
    'prospect',
    { contacted_at: null, disqualified_reason: null, remind_at: null },
    now,
  );
  // A business set aside before its first message gets its draft back.
  const last = [...bundle.actions].sort((a, b) =>
    b.updated_at.localeCompare(a.updated_at),
  )[0];
  if (
    bundle.business.status === 'disqualified' &&
    last?.kind === 'first_message' &&
    last.cancelled_at &&
    !last.done_at
  ) {
    const { error } = await db
      .from('business_actions')
      .update({ cancelled_at: null, updated_at: now.toISOString() })
      .eq('id', last.id);
    if (error && error.code !== UNIQUE_VIOLATION) throw error;
  }
  await syncBusiness(db, businessId, now);
}

/**
 * "Contactée" picked by hand: a first message left outside HQ. It is
 * recorded like one sent from HQ (the open draft marked done, or a line
 * with no draft), so the round has the first message its follow-ups answer
 * and the bet counts the business.
 */
async function recordOutsideMessage(
  db: Db,
  bundle: BusinessBundle,
  at: string,
): Promise<void> {
  const businessId = bundle.business.id;
  const open = openAction(bundle.actions);
  const primary = primaryContact(bundle.contacts);
  let sent: { channel: string | null; contact_id: string | null };
  if (open?.kind === 'first_message') {
    const { error } = await db
      .from('business_actions')
      .update({ done_at: at, updated_at: at })
      .eq('id', open.id)
      .is('done_at', null)
      .is('cancelled_at', null);
    if (error) throw error;
    sent = { channel: open.channel, contact_id: open.contact_id };
  } else {
    sent = {
      // A message needs a channel: email when nothing says otherwise.
      channel:
        contactChannel(
          primary && {
            emailStatus: primary.email_status as EmailStatus,
            hasLinkedin: Boolean(primary.linkedin_url),
            optedOut: primary.opted_out,
          },
        ) ?? 'email',
      contact_id: primary?.id ?? null,
    };
    const { error } = await db.from('business_actions').insert({
      ...sent,
      business_id: businessId,
      done_at: at,
      due_at: at,
      kind: 'first_message',
      signal: 'Message envoyé hors de HQ.',
    });
    if (error) throw error;
  }
  await logActivity(db, businessId, 'message_sent', 'owner', {
    ...sent,
    kind: 'first_message',
    outside: true,
  });
}

/**
 * The status picked by hand from the business page, for when the screens'
 * buttons don't fit what happened. "Écartée" needs a reason: `disqualify`.
 */
export async function changeStatus(
  db: Db,
  businessId: string,
  to: BusinessStatus,
  now = new Date(),
) {
  if (to === 'disqualified') {
    throw new BusinessError('Écarter une entreprise demande une raison.');
  }
  if (to === 'prospect') return reopen(db, businessId, now);
  if (to === 'customer') return markCustomer(db, businessId, now);
  const bundle = await requireBundle(db, businessId);
  if (bundle.business.status === to) return;
  const at = now.toISOString();
  // "Contactée" starts a round now: with the dates of an old one, the sync
  // below would close a business without reply again at once.
  if (to === 'contacted') await recordOutsideMessage(db, bundle, at);
  await setStatus(
    db,
    bundle,
    to,
    {
      contacted_at:
        to === 'contacted' ? at : (bundle.business.contacted_at ?? at),
      disqualified_reason: null,
      // A reminder belongs to the discussion it was set in.
      ...(to === 'in_discussion' ? {} : { remind_at: null }),
    },
    now,
  );
  await syncBusiness(db, businessId, now);
}

/** The note of a business, and the day to come back to it. */
export async function saveNote(
  db: Db,
  businessId: string,
  input: { note: string | null; remindAt: string | null },
  now = new Date(),
) {
  const bundle = await requireBundle(db, businessId);
  const { error } = await db
    .from('businesses')
    .update({
      note: input.note,
      remind_at: input.remindAt,
      updated_at: now.toISOString(),
    })
    .eq('id', businessId);
  if (error) throw error;
  if (input.note && input.note !== bundle.business.note) {
    await logActivity(db, businessId, 'note', 'owner', { text: input.note });
  }
  await syncBusiness(db, businessId, now);
}

/**
 * The contact asked not to be contacted. Nothing is sent to them again and
 * Hunter is never asked about them; when they were the primary contact the
 * business is set aside.
 */
export async function optOutContact(
  db: Db,
  contactId: string,
  now = new Date(),
) {
  const { data: contact, error } = await db
    .from('business_contacts')
    .update({ opted_out: true })
    .eq('id', contactId)
    .select('id, business_id, is_primary')
    .maybeSingle();
  if (error) throw error;
  if (!contact) throw new BusinessError('Contact introuvable.');
  if (contact.is_primary) {
    const bundle = await requireBundle(db, contact.business_id);
    if (ACTIVE_STATUSES.includes(bundle.business.status as BusinessStatus)) {
      await disqualify(
        db,
        contact.business_id,
        'Le contact refuse d’être contacté',
        now,
      );
      return contact.business_id;
    }
  }
  await syncBusiness(db, contact.business_id, now);
  return contact.business_id;
}

/** Makes one contact the primary one of its business. */
export async function setPrimaryContact(
  db: Db,
  contactId: string,
  now = new Date(),
) {
  const { data: contact, error } = await db
    .from('business_contacts')
    .select('id, business_id, opted_out')
    .eq('id', contactId)
    .maybeSingle();
  if (error) throw error;
  if (!contact) throw new BusinessError('Contact introuvable.');
  if (contact.opted_out) {
    throw new BusinessError('Ce contact refuse d’être contacté.');
  }
  await demoteOtherPrimary(db, contact.business_id, contact.id);
  const { error: promoteError } = await db
    .from('business_contacts')
    .update({ is_primary: true })
    .eq('id', contact.id);
  if (promoteError) throw promoteError;
  await syncBusiness(db, contact.business_id, now);
  return contact.business_id;
}

/* ------------------------------------------------------------------ */
/* The Monday task's heartbeat                                          */
/* ------------------------------------------------------------------ */

/** Every call of the Monday task leaves a trace, so its silence shows. */
export async function touchTaskHeartbeat(db: Db, now = new Date()) {
  const { error } = await db
    .from('business_task_heartbeat')
    .update({ last_call_at: now.toISOString() })
    .eq('id', true);
  if (error) console.error('[hq] businesses: heartbeat not saved', error);
}

/** Last call of the Monday task, null when it never called. */
export async function taskLastCallAt(db: Db): Promise<Date | null> {
  const { data, error } = await db
    .from('business_task_heartbeat')
    .select('last_call_at')
    .eq('id', true)
    .maybeSingle();
  if (error) throw error;
  const date = data ? new Date(data.last_call_at) : null;
  return date && !Number.isNaN(date.getTime()) ? date : null;
}

/* ------------------------------------------------------------------ */
/* Starting the Monday task from HQ                                     */
/* ------------------------------------------------------------------ */

/**
 * How long a launch from HQ keeps the next one out. A run takes several
 * minutes, and a second one would redo the same searches.
 */
export const TASK_LAUNCH_HOLD_MS = 15 * 60 * 1000;

export type TaskLaunch =
  | { taken: true }
  /** Someone launched it `minutesAgo` minutes ago; free again in `minutesLeft`. */
  | { taken: false; minutesAgo: number; minutesLeft: number };

/**
 * Milliseconds since a launch that still keeps the next one out, else null.
 * A date slightly ahead of `now` counts as "just now": two requests a few
 * milliseconds apart don't read the clock in the order they are served.
 * '-infinity' (never launched, or given back) is not a date.
 */
function heldFor(launchedAt: string | null | undefined, now: Date) {
  const elapsed = now.getTime() - new Date(launchedAt ?? '').getTime();
  return Number.isFinite(elapsed) && elapsed < TASK_LAUNCH_HOLD_MS
    ? Math.max(0, elapsed)
    : null;
}

/**
 * Takes the launch of the Monday task for the next 15 minutes. One UPDATE
 * that only passes when the last launch is at least that old (the moment
 * `heldFor` stops showing it), so two clicks at the same moment can't both
 * get it.
 */
export async function takeTaskLaunch(
  db: Db,
  now = new Date(),
): Promise<TaskLaunch> {
  const freeBefore = new Date(now.getTime() - TASK_LAUNCH_HOLD_MS);
  // Twice at most: the launch that kept this one out can be given back
  // before its date is read, and then it is free to take.
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const { data, error } = await db
      .from('business_task_heartbeat')
      .update({ launch_session_url: null, launched_at: now.toISOString() })
      .eq('id', true)
      .lte('launched_at', freeBefore.toISOString())
      .select('id');
    if (error) throw error;
    if (data.length > 0) return { taken: true };

    const { data: row, error: readError } = await db
      .from('business_task_heartbeat')
      .select('launched_at')
      .eq('id', true)
      .maybeSingle();
    if (readError) throw readError;
    const elapsed = heldFor(row?.launched_at, now);
    if (elapsed !== null) {
      return {
        minutesAgo: Math.floor(elapsed / 60_000),
        minutesLeft: Math.max(
          1,
          Math.ceil((TASK_LAUNCH_HOLD_MS - elapsed) / 60_000),
        ),
        taken: false,
      };
    }
  }
  // Taken and given back around each try: someone else is launching now.
  return { minutesAgo: 0, minutesLeft: 1, taken: false };
}

/**
 * Gives the launch back, when Claude refused it and nothing runs. Only the
 * launch taken at `takenAt` is given back, never a later one. False when
 * the database refused: the launch then stays taken until it expires.
 */
export async function releaseTaskLaunch(
  db: Db,
  takenAt: Date,
): Promise<boolean> {
  const { error } = await db
    .from('business_task_heartbeat')
    .update({ launched_at: '-infinity' })
    .eq('id', true)
    .eq('launched_at', takenAt.toISOString());
  if (error) console.error('[hq] businesses: launch not released', error);
  return !error;
}

/**
 * Keeps the page of the run on claude.ai with the launch taken at
 * `takenAt`, so HQ can link to it while it runs. In the database and not in
 * the address of the page: addresses are sent to the analytics. False when
 * it was not saved, the screen then has no link to show.
 */
export async function saveTaskLaunchSession(
  db: Db,
  takenAt: Date,
  sessionUrl: string,
): Promise<boolean> {
  const { data, error } = await db
    .from('business_task_heartbeat')
    .update({ launch_session_url: sessionUrl })
    .eq('id', true)
    .eq('launched_at', takenAt.toISOString())
    .select('id');
  if (error) console.error('[hq] businesses: run link not saved', error);
  return !error && data.length > 0;
}

/** A launch from HQ that still keeps the next one out. */
export interface HeldTaskLaunch {
  launchedAt: Date;
  /** When "Lancer la veille" can start a run again. */
  freeAt: Date;
  /**
   * The page of the run on claude.ai. Null when Claude gave none, did not
   * answer (a run may exist all the same), or the page could not be saved.
   */
  sessionUrl: string | null;
}

/**
 * The launch from HQ of the last 15 minutes, with or without a page to
 * follow it; else null. Read by the screen on every load, so another tab
 * sees it too. Never throws: the screen must work before the migrations
 * are pushed, and without this line.
 */
export async function heldTaskLaunch(
  db: Db,
  now = new Date(),
): Promise<HeldTaskLaunch | null> {
  const { data, error } = await db
    .from('business_task_heartbeat')
    .select('launched_at, launch_session_url')
    .eq('id', true)
    .maybeSingle();
  if (error) {
    console.error('[hq] businesses: launch not read', error);
    return null;
  }
  if (heldFor(data?.launched_at, now) === null || !data) return null;
  const launchedAt = new Date(data.launched_at);
  return {
    freeAt: new Date(launchedAt.getTime() + TASK_LAUNCH_HOLD_MS),
    launchedAt,
    sessionUrl: data.launch_session_url,
  };
}
