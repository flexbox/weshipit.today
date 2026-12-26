import { fallbackFollowUp, fallbackSubject, isFallbackBody } from './drafts';
import {
  type ActionKind,
  type Angle,
  type Business,
  type BusinessAction,
  type BusinessContact,
  type BusinessStatus,
  type Channel,
  type EmailStatus,
  type JobPosting,
} from './model';
import { computeNextAction, type NextAction } from './next-action';
import { livePostingAgeDays } from './readiness';

/**
 * Keeps the one open action of a business in line with its state. The open
 * action is a copy of what `computeNextAction` answers, so this runs after
 * every change (a click, a write from the Monday task, the daily check) and
 * repairs whatever an earlier write left half done. `planSync` is pure;
 * `repository.ts` applies the plan.
 */

export interface BusinessBundle {
  business: Business;
  postings: JobPosting[];
  contacts: BusinessContact[];
  actions: BusinessAction[];
}

export interface ActionDraft {
  kind: ActionKind;
  channel: Channel | null;
  contact_id: string | null;
  signal: string | null;
  draft_subject: string | null;
  draft_body: string | null;
  due_at: string;
}

export interface SyncPlan {
  /** Two follow-ups and 14 days of silence: close as "no reply". */
  closeNoReply: boolean;
  cancelOpenId: string | null;
  create: ActionDraft | null;
  update: { id: string; patch: Partial<ActionDraft> } | null;
}

const NOTHING: SyncPlan = {
  cancelOpenId: null,
  closeNoReply: false,
  create: null,
  update: null,
};

export const openAction = (actions: readonly BusinessAction[]) =>
  actions.find((action) => !action.done_at && !action.cancelled_at) ?? null;

export const primaryContact = (contacts: readonly BusinessContact[]) =>
  contacts.find((contact) => contact.is_primary) ?? null;

const contactOf = (bundle: BusinessBundle, id: string | null | undefined) =>
  bundle.contacts.find((contact) => contact.id === id) ?? null;

const isFollowUp = (kind: string): kind is 'follow_up_1' | 'follow_up_2' =>
  kind === 'follow_up_1' || kind === 'follow_up_2';

/** Messages marked done since the first message of the current round. */
function currentRound(bundle: BusinessBundle) {
  const since = bundle.business.contacted_at
    ? new Date(bundle.business.contacted_at).getTime()
    : null;
  const done = bundle.actions
    .filter(
      (action) =>
        action.done_at &&
        since !== null &&
        // The first message is marked done at the very moment of contacted_at.
        // The second of margin also takes in a follow-up done less than a
        // second before a new round starts: only a script is that fast, and
        // its new round then begins at follow-up 2 (docs/invariants.md, CE12).
        new Date(action.done_at).getTime() >= since - 1000,
    )
    .sort((a, b) => (a.done_at as string).localeCompare(b.done_at as string));
  const followUps = done.filter((action) => isFollowUp(action.kind));
  return {
    firstSubject:
      done.find((action) => action.kind === 'first_message')?.draft_subject ??
      null,
    followUpsDone: new Set(followUps.map((action) => action.kind)).size,
    lastFollowUpDoneAt: followUps.length
      ? new Date(followUps[followUps.length - 1].done_at as string)
      : null,
  };
}

export function nextActionFor(bundle: BusinessBundle, now: Date): NextAction {
  const primary = primaryContact(bundle.contacts);
  const round = currentRound(bundle);
  return computeNextAction({
    contactedAt: bundle.business.contacted_at
      ? new Date(bundle.business.contacted_at)
      : null,
    followUpsDone: round.followUpsDone,
    lastFollowUpDoneAt: round.lastFollowUpDoneAt,
    livePostingAgeDays: livePostingAgeDays(bundle.postings, now),
    now,
    primary: primary && {
      emailStatus: primary.email_status as EmailStatus,
      hasLinkedin: Boolean(primary.linkedin_url),
      optedOut: primary.opted_out,
    },
    // A reminder date is a day: it is due from that morning, Paris time.
    remindAt: bundle.business.remind_at
      ? new Date(`${bundle.business.remind_at}T08:00:00Z`)
      : null,
    status: bundle.business.status as BusinessStatus,
  });
}

/** The line shown above a follow-up: why now, and with which pitch. */
export function followUpSignal(
  kind: 'follow_up_1' | 'follow_up_2',
  angle: Angle,
): string {
  const label = kind === 'follow_up_1' ? 'Relance 1' : 'Relance 2';
  if (angle === 'hiring_done') {
    return `${label} : l’offre n’est plus en ligne, demander si le recrutement a abouti.`;
  }
  return angle === 'unfilled_role'
    ? `${label} : offre en ligne depuis plus de deux mois, proposer une mission.`
    : `${label} : offre toujours en ligne, proposer un renfort.`;
}

export function planSync(bundle: BusinessBundle, now: Date): SyncPlan {
  const { business } = bundle;
  const open = openAction(bundle.actions);
  const primary = primaryContact(bundle.contacts);
  const next = nextActionFor(bundle, now);

  if (next?.kind === 'close_no_reply') {
    return { ...NOTHING, cancelOpenId: open?.id ?? null, closeNoReply: true };
  }

  if (next === null) {
    // A spotted business keeps the draft the task wrote while its research
    // is being finished, unless the person it was written for, or the
    // primary contact, said no. Everything else has nothing left to do.
    const refused =
      primary?.opted_out || contactOf(bundle, open?.contact_id)?.opted_out;
    const keep =
      business.status === 'prospect' &&
      open?.kind === 'first_message' &&
      !refused;
    return { ...NOTHING, cancelOpenId: open && !keep ? open.id : null };
  }

  if (next.kind === 'reminder') {
    const dueAt = next.dueAt.toISOString();
    if (open?.kind === 'reminder') {
      return new Date(open.due_at).getTime() === next.dueAt.getTime()
        ? NOTHING
        : {
            ...NOTHING,
            // A new date replaces any snooze of the old one.
            update: { id: open.id, patch: { due_at: dueAt } },
          };
    }
    return {
      ...NOTHING,
      cancelOpenId: open?.id ?? null,
      create: {
        channel: null,
        contact_id: null,
        draft_body: null,
        draft_subject: null,
        due_at: dueAt,
        kind: 'reminder',
        signal: null,
      },
    };
  }

  // A message. `next` is only a message when the primary contact has a way in.
  const contactId = primary?.id ?? null;

  if (next.kind === 'first_message') {
    // Only the Monday task or the owner writes a first message.
    if (!open) return NOTHING;
    if (open.kind !== 'first_message') {
      return { ...NOTHING, cancelOpenId: open.id };
    }
    const patch: Partial<ActionDraft> = {};
    if (open.channel !== next.channel) patch.channel = next.channel;
    if (open.contact_id !== contactId) patch.contact_id = contactId;
    // An email found after a LinkedIn draft was written: give it a subject
    // so the business stays ready. A LinkedIn message has none.
    if (next.channel === 'email' && !open.draft_subject?.trim()) {
      patch.draft_subject = fallbackSubject(business.name);
    } else if (next.channel === 'linkedin' && open.draft_subject !== null) {
      patch.draft_subject = null;
    }
    return Object.keys(patch).length
      ? { ...NOTHING, update: { id: open.id, patch } }
      : NOTHING;
  }

  const round = currentRound(bundle);
  const template = {
    businessName: business.name,
    channel: next.channel,
    firstName: primary?.first_name ?? '',
    firstSubject: round.firstSubject,
    kind: next.kind,
  };
  const fallback = fallbackFollowUp({ ...template, angle: next.angle });
  const signal = followUpSignal(next.kind, next.angle);

  if (open?.kind === next.kind) {
    const patch: Partial<ActionDraft> = {};
    if (open.channel !== next.channel) patch.channel = next.channel;
    if (open.contact_id !== contactId) patch.contact_id = contactId;
    // HQ's own text follows the state of the posting and the primary
    // contact. A draft written by the task or edited by hand is never
    // replaced. HQ's text is recognised with the first name it was written
    // for, which is no longer the primary contact's once that one changed.
    const wasFallback = [contactOf(bundle, open.contact_id), primary].some(
      (addressee) =>
        isFallbackBody(open.draft_body, {
          ...template,
          channel: (open.channel ?? next.channel) as Channel,
          firstName: addressee?.first_name ?? '',
        }),
    );
    if (wasFallback) {
      if (open.draft_body !== fallback.body) patch.draft_body = fallback.body;
      if (open.draft_subject !== fallback.subject) {
        patch.draft_subject = fallback.subject;
      }
      if (open.signal !== signal) patch.signal = signal;
    } else if (next.channel === 'email' && !open.draft_subject?.trim()) {
      patch.draft_subject = fallback.subject;
    } else if (next.channel === 'linkedin' && open.draft_subject !== null) {
      patch.draft_subject = null;
    }
    return Object.keys(patch).length
      ? { ...NOTHING, update: { id: open.id, patch } }
      : NOTHING;
  }

  return {
    ...NOTHING,
    cancelOpenId: open?.id ?? null,
    create: {
      channel: next.channel,
      contact_id: contactId,
      draft_body: fallback.body,
      draft_subject: fallback.subject,
      due_at: next.dueAt.toISOString(),
      kind: next.kind,
      signal,
    },
  };
}
