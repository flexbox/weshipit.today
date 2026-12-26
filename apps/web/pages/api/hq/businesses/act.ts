import type { NextApiRequest, NextApiResponse } from 'next';
import { z } from 'zod';
import { baseUrl } from '../../../../utils/hq/base-url';
import { finalMessage } from '../../../../utils/hq/businesses/drafts';
import {
  freshnessNotice,
  runFreshnessCheck,
} from '../../../../utils/hq/businesses/freshness-runner';
import {
  type ActionKind,
  BUSINESS_STATUSES,
  DRAFT_MAX,
} from '../../../../utils/hq/businesses/model';
import {
  fireMondayTask,
  MONDAY_TASK_FAILURES,
  mondayTaskConfigured,
} from '../../../../utils/hq/businesses/monday-task';
import { findJobPostings } from '../../../../utils/hq/businesses/posting-search-runner';
import {
  sendMondayReminder,
  SlackRefusedError,
} from '../../../../utils/hq/businesses/reminder-runner';
import {
  bookCall,
  BusinessError,
  changeStatus,
  type Db,
  disqualify,
  findContactEmail,
  findDecisionMakers,
  loadBundle,
  markCustomer,
  markDone,
  markReplied,
  optOutContact,
  releaseTaskLaunch,
  reopen,
  saveDraft,
  saveNote,
  saveTaskLaunchSession,
  setBusinessAction,
  setPrimaryContact,
  snooze,
  takeTaskLaunch,
  type TaskLaunch,
  upsertBusiness,
  upsertContact,
  upsertJobPosting,
} from '../../../../utils/hq/businesses/repository';
import {
  actionInput,
  businessInput,
  contactInput,
  issuesOf,
  jobPostingInput,
  uuid,
} from '../../../../utils/hq/businesses/schemas';
import {
  openAction,
  primaryContact,
} from '../../../../utils/hq/businesses/sync';
import { getOwner } from '../../../../utils/hq/require-owner';
import { getShipmail } from '../../../../utils/hq/shipmail';
import { getHqAdmin } from '../../../../utils/hq/supabase';

/** The posting check and the posting search can take most of a minute. */
export const config = { maxDuration: 60 };

/**
 * Only HQ pages, so the redirect can't be pointed somewhere else. Judged as
 * a browser reads it: "/hq/../..//example.com" is "//example.com", another
 * site.
 */
function safeReturnTo(value: unknown): string {
  if (typeof value !== 'string') return '/hq/businesses';
  let url: URL;
  try {
    url = new URL(value, 'http://hq');
  } catch {
    return '/hq/businesses';
  }
  const page = `${url.pathname}${url.search}`;
  return url.origin === 'http://hq' && /^\/hq\/businesses(\/|\?|$)/.test(page)
    ? page
    : '/hq/businesses';
}

/** A form field: trimmed, and undefined when left empty. */
const field = (value: unknown) =>
  typeof value === 'string' && value.trim() ? value.trim() : undefined;

const draftFields = z.object({
  body: z.string().trim().min(1, 'message vide').max(DRAFT_MAX.body),
  subject: z
    .string()
    .trim()
    .max(DRAFT_MAX.subject)
    .transform((value) => value || null)
    .nullish(),
});

/** What a handler answers: where to go next, and what to say there. */
interface Outcome {
  redirect?: string;
  notice?: string;
  /** An absolute URL outside HQ (the Shipmail review page). */
  external?: string;
}

type Body = Record<string, unknown>;
/** `origin` is the address HQ was opened at, for links sent outside. */
type Handler = (db: Db, body: Body, origin: string) => Promise<Outcome | void>;

/** Saves the draft shown in the form, when the form carries one. */
async function saveDraftFrom(
  db: Db,
  body: Body,
  businessId: string,
  actionId: string,
) {
  if (typeof body.body !== 'string') return;
  const draft = draftFields.parse(body);
  await saveDraft(db, businessId, actionId, {
    body: draft.body,
    subject: draft.subject ?? null,
  });
}

/**
 * Saves the email as a draft in the Shipmail mailbox, with the legal lines
 * under it. Nothing is sent: the answer is the page where the draft is
 * reviewed and sent by hand.
 */
async function shipmailDraft(db: Db, businessId: string): Promise<string> {
  const shipmail = getShipmail();
  const mailboxId = process.env.SHIPMAIL_PROSPECTING_MAILBOX_ID;
  if (!shipmail || !mailboxId) {
    throw new BusinessError(
      'Shipmail n’est pas configuré pour les brouillons (SHIPMAIL_API_KEY, SHIPMAIL_PROSPECTING_MAILBOX_ID). Utilise « Copier ».',
    );
  }
  const bundle = await loadBundle(db, businessId);
  const open = bundle && openAction(bundle.actions);
  const contact = bundle && primaryContact(bundle.contacts);
  if (!bundle || !open || open.channel !== 'email' || !contact?.email) {
    throw new BusinessError('Aucun email à préparer pour cette entreprise.');
  }
  if (contact.opted_out) {
    throw new BusinessError('Ce contact refuse d’être contacté.');
  }
  try {
    const draft = await shipmail.mailboxes.createInboxDraft(
      mailboxId,
      {
        subject: open.draft_subject ?? '',
        text: finalMessage({
          body: open.draft_body ?? '',
          channel: 'email',
          contact,
          kind: open.kind as ActionKind,
        }),
        to: [
          {
            address: contact.email,
            name: `${contact.first_name} ${contact.last_name}`,
          },
        ],
      },
      // One draft per version of the text, even on a double click.
      { idempotencyKey: `business-draft:${open.id}:${open.updated_at}` },
    );
    if (!draft.review_url?.startsWith('https://')) {
      throw new BusinessError(
        'Brouillon enregistré dans Shipmail, mais sans lien de relecture (clé de test). Ouvre le dossier Brouillons.',
      );
    }
    return draft.review_url;
  } catch (error) {
    if (error instanceof BusinessError) throw error;
    console.error('[hq] businesses: Shipmail draft failed', error);
    throw new BusinessError(
      'Shipmail n’a pas enregistré le brouillon. Utilise « Copier » et envoie depuis ta boîte.',
    );
  }
}

const ids = (body: Body) => ({
  actionId: uuid.parse(body.actionId),
  businessId: uuid.parse(body.businessId),
});

const HANDLERS: Record<string, Handler> = {
  async add_business(db, body) {
    const { business, created } = await upsertBusiness(
      db,
      businessInput.parse({
        domain: body.domain,
        name: field(body.name) ?? '',
      }),
    );
    return {
      notice: created ? undefined : 'Cette entreprise existait déjà.',
      redirect: `/hq/businesses/${business.id}`,
    };
  },

  async add_contact(db, body) {
    await upsertContact(
      db,
      contactInput.parse({
        business_id: body.businessId,
        email: field(body.email),
        first_name: body.first_name,
        last_name: body.last_name,
        linkedin_url: field(body.linkedin_url),
        source_url: body.source_url,
        title: field(body.title),
      }),
      'manual',
    );
  },

  async add_posting(db, body) {
    await upsertJobPosting(
      db,
      jobPostingInput.parse({
        business_id: body.businessId,
        source: 'other',
        title: body.title,
        url: body.url,
      }),
      'owner',
    );
  },

  async call(db, body) {
    await bookCall(db, uuid.parse(body.businessId));
  },

  async customer(db, body) {
    await markCustomer(db, uuid.parse(body.businessId));
  },

  async disqualify(db, body) {
    const reason = field(body.reason);
    if (!reason)
      throw new BusinessError('Écarter une entreprise demande une raison.');
    await disqualify(db, uuid.parse(body.businessId), reason.slice(0, 300));
  },

  async done(db, body) {
    const { actionId, businessId } = ids(body);
    await saveDraftFrom(db, body, businessId, actionId);
    await markDone(db, businessId, actionId);
  },

  async find_email(db, body) {
    const { message } = await findContactEmail(
      db,
      uuid.parse(body.contactId),
      'owner',
    );
    return { notice: message };
  },

  async find_decision_makers(db, body) {
    const { message } = await findDecisionMakers(
      db,
      uuid.parse(body.businessId),
      'owner',
    );
    return { notice: message };
  },

  /** Reads the web for the business's open roles and records them. */
  async find_postings(db, body) {
    const { message } = await findJobPostings(
      db,
      uuid.parse(body.businessId),
      'owner',
    );
    return { notice: message };
  },

  async note(db, body) {
    const remindAt = field(body.remind_at);
    if (remindAt && !/^\d{4}-\d{2}-\d{2}$/.test(remindAt)) {
      throw new BusinessError('Date de rappel invalide.');
    }
    await saveNote(db, uuid.parse(body.businessId), {
      note: field(body.note)?.slice(0, 2000) ?? null,
      remindAt: remindAt ?? null,
    });
  },

  async opt_out(db, body) {
    await optOutContact(db, uuid.parse(body.contactId));
  },

  async primary(db, body) {
    await setPrimaryContact(db, uuid.parse(body.contactId));
  },

  async reopen(db, body) {
    await reopen(db, uuid.parse(body.businessId));
  },

  async replied(db, body) {
    await markReplied(db, uuid.parse(body.businessId));
  },

  /** The daily posting check, started by hand. */
  async run_freshness(db) {
    return { notice: freshnessNotice(await runFreshnessCheck(db)) };
  },

  /** The Monday Slack message, sent now. */
  async run_reminder(db, _body, origin) {
    try {
      await sendMondayReminder(db, `${origin}/hq/businesses`);
    } catch (error) {
      // Anything else (the database) gets the generic answer below.
      if (!(error instanceof SlackRefusedError)) throw error;
      console.error('[hq] businesses: reminder not sent', error);
      throw new BusinessError(
        'Slack n’a pas reçu le rappel. Vérifie HQ_SLACK_WEBHOOK_URL sur Vercel.',
      );
    }
    return { notice: 'Rappel envoyé sur Slack.' };
  },

  /** The Monday task, started now instead of next Monday. */
  async run_search(db) {
    if (!mondayTaskConfigured()) {
      throw new BusinessError(MONDAY_TASK_FAILURES.not_configured);
    }
    // Taken before the call, so that two clicks can't both start a run.
    const now = new Date();
    let launch: TaskLaunch;
    try {
      launch = await takeTaskLaunch(db, now);
    } catch (error) {
      console.error('[hq] businesses: launch not taken', error);
      throw new BusinessError(
        'La base n’a pas pu noter le lancement, la veille n’est pas lancée. Si les migrations du 17 décembre (hq_monday_task_launch) ne sont pas passées : bun nx db-push web.',
      );
    }
    if (!launch.taken) {
      throw new BusinessError(
        `La veille ${
          launch.minutesAgo === 0
            ? 'vient d’être lancée'
            : `a été lancée il y a ${launch.minutesAgo} min`
        }. Laisse-la finir : nouveau lancement possible dans ${launch.minutesLeft} min.`,
      );
    }
    const result = await fireMondayTask();
    if (!result.ok) {
      // A clear "no" from Claude: nothing runs, the next click may try again.
      // Without an answer a run may exist, so the launch stays taken.
      const stillHeld =
        result.reason !== 'unconfirmed' && !(await releaseTaskLaunch(db, now));
      throw new BusinessError(
        MONDAY_TASK_FAILURES[result.reason] +
          (stillHeld
            ? ' HQ n’a pas pu libérer le bouton : il reste bloqué 15 minutes.'
            : ''),
      );
    }
    // The screen reads the launch from the database and says the run is on,
    // with a link when its page was saved. The address of that page stays
    // out of HQ's own address.
    if (result.sessionUrl !== null) {
      await saveTaskLaunchSession(db, now, result.sessionUrl);
    }
    return {};
  },

  async save(db, body) {
    const { actionId, businessId } = ids(body);
    await saveDraftFrom(db, body, businessId, actionId);
    return { notice: 'Brouillon enregistré.' };
  },

  /** The first message written by hand, when the Monday task wrote none. */
  async set_action(db, body) {
    await setBusinessAction(
      db,
      actionInput.parse({
        business_id: body.businessId,
        draft_body: body.body,
        draft_subject: field(body.subject),
        signal: body.signal,
      }),
    );
  },

  /** The status picked by hand in the status menu. */
  async set_status(db, body) {
    await changeStatus(
      db,
      uuid.parse(body.businessId),
      z.enum(BUSINESS_STATUSES).parse(body.status),
    );
  },

  async shipmail(db, body) {
    const { actionId, businessId } = ids(body);
    await saveDraftFrom(db, body, businessId, actionId);
    return { external: await shipmailDraft(db, businessId) };
  },

  async snooze(db, body) {
    const { actionId, businessId } = ids(body);
    const weeks = Number(body.weeks);
    if (weeks !== 1 && weeks !== 2 && weeks !== 4) {
      throw new BusinessError('Report de 1, 2 ou 4 semaines.');
    }
    await snooze(db, businessId, actionId, weeks);
  },
};

/**
 * Every button of the Businesses screens posts here with an `intent`
 * (optionally `intent:argument`, as in `snooze:2`). The answer is a redirect
 * back to the page, with `?error=` or `?notice=` to show.
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end();
  }
  if (!(await getOwner(req, res))) return res.status(401).end();

  const body: Body = { ...(req.body ?? {}) };
  const returnTo = safeReturnTo(body.returnTo);
  const back = (target: string, key?: 'error' | 'notice', message?: string) => {
    const url = new URL(target, 'http://hq');
    url.searchParams.delete('error');
    url.searchParams.delete('notice');
    if (key && message) url.searchParams.set(key, message);
    return res.redirect(303, `${url.pathname}${url.search}`);
  };

  const [intent, argument] = String(body.intent ?? '').split(':');
  if (intent === 'snooze' && argument) body.weeks = argument;
  if (intent === 'set_status' && argument) body.status = argument;
  const run = Object.hasOwn(HANDLERS, intent) ? HANDLERS[intent] : null;
  if (!run) {
    return back(returnTo, 'error', 'Requête invalide. Recharge la page.');
  }

  try {
    const outcome = (await run(getHqAdmin(), body, baseUrl(req.headers))) ?? {};
    if (outcome.external) return res.redirect(303, outcome.external);
    return back(
      safeReturnTo(outcome.redirect ?? returnTo),
      outcome.notice ? 'notice' : undefined,
      outcome.notice,
    );
  } catch (error) {
    if (error instanceof BusinessError) {
      return back(returnTo, 'error', error.message);
    }
    if (error instanceof z.ZodError) {
      return back(returnTo, 'error', `Saisie invalide : ${issuesOf(error)}.`);
    }
    console.error(`[hq] businesses: ${intent} failed`, error);
    return back(returnTo, 'error', 'Action impossible, réessaie.');
  }
}
