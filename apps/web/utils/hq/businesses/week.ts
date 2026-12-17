import { isDue } from './dates';
import {
  type BusinessAction,
  type BusinessContact,
  type BusinessStatus,
  DAY_MS,
  type JobPosting,
} from './model';
import { livePostings, type MissingPiece, missingPieces } from './readiness';
import { type BusinessBundle, openAction, primaryContact } from './sync';

/**
 * What the screens show: each business placed in one group, and the Monday
 * session made of the three groups that need a click. Pure.
 */

export type BusinessGroup =
  /** A follow-up is planned (due or not). */
  | 'follow_up'
  /** In discussion, with a reminder date. */
  | 'reminder'
  /** Spotted, and nothing is missing to write the first message. */
  | 'ready'
  /** Spotted, research unfinished. */
  | 'preparing'
  /** Two follow-ups sent, waiting for the 14 days to pass. */
  | 'waiting'
  | 'in_discussion'
  | 'customer'
  | 'no_reply'
  | 'disqualified';

export const GROUP_LABELS: Record<BusinessGroup, string> = {
  customer: 'Clientes',
  disqualified: 'Écartées',
  follow_up: 'Relances prévues',
  in_discussion: 'En discussion',
  no_reply: 'Sans réponse',
  preparing: 'En préparation',
  ready: 'Prêtes à contacter',
  reminder: 'En discussion, rappel prévu',
  waiting: 'En attente de réponse',
};

/**
 * Order of the groups under the session, on the Businesses screen. The
 * three groups with an action are not here: what is due is in the session,
 * and what is planned is in "later".
 */
export const REST_ORDER = [
  'in_discussion',
  'preparing',
  'waiting',
  'customer',
  'no_reply',
  'disqualified',
] as const satisfies readonly BusinessGroup[];

export interface BusinessView {
  bundle: BusinessBundle;
  group: BusinessGroup;
  open: BusinessAction | null;
  primary: BusinessContact | null;
  live: JobPosting[];
  /** What a spotted business still lacks; empty for the other groups. */
  missing: MissingPiece[];
  /** True when the open action is for today or earlier, Paris time. */
  due: boolean;
  /** When the open action comes back, null without one. */
  dueAt: string | null;
  /** Most recent posting seen, else the day the business was added. */
  latestSignalAt: string;
  /** The primary email was found but not verified. */
  emailUnverified: boolean;
  /** Live only on the word of the Monday task: HQ can't read the page. */
  vouchedOnly: boolean;
}

const latest = (a: string, b: string | null) =>
  b && new Date(b).getTime() > new Date(a).getTime() ? b : a;

export function viewOf(bundle: BusinessBundle, now: Date): BusinessView {
  const { business } = bundle;
  const status = business.status as BusinessStatus;
  const open = openAction(bundle.actions);
  const primary = primaryContact(bundle.contacts);
  const live = livePostings(bundle.postings, now);
  const missing =
    status === 'prospect'
      ? missingPieces({
          action: open?.kind === 'first_message' ? open : null,
          contacts: bundle.contacts,
          now,
          postings: bundle.postings,
        })
      : [];

  let group: BusinessGroup;
  if (status === 'prospect') group = missing.length ? 'preparing' : 'ready';
  else if (status === 'contacted') group = open ? 'follow_up' : 'waiting';
  else if (status === 'in_discussion') {
    group = open?.kind === 'reminder' ? 'reminder' : 'in_discussion';
  } else group = status;

  const dueAt = open ? latest(open.due_at, open.snoozed_until) : null;
  const actionable =
    group === 'ready' || group === 'follow_up' || group === 'reminder';

  return {
    bundle,
    due: actionable && dueAt !== null && isDue(new Date(dueAt), now),
    dueAt: actionable ? dueAt : null,
    emailUnverified: primary?.email_status === 'found_unverified',
    group,
    latestSignalAt: bundle.postings.reduce(
      (acc, posting) => latest(acc, posting.first_seen_at),
      bundle.postings.length
        ? bundle.postings[0].first_seen_at
        : business.created_at,
    ),
    live,
    missing,
    open,
    primary,
    vouchedOnly:
      live.length > 0 &&
      live.every((posting) => posting.status === 'unverifiable'),
  };
}

export interface WeekView {
  followUps: BusinessView[];
  reminders: BusinessView[];
  ready: BusinessView[];
  /** Ready or planned, but pushed to a later day. */
  later: BusinessView[];
  preparing: BusinessView[];
  /** Every business without an action, by group, in `REST_ORDER`. */
  rest: { group: (typeof REST_ORDER)[number]; views: BusinessView[] }[];
}

const byDate =
  (pick: (view: BusinessView) => string | null, direction: 1 | -1) =>
  (a: BusinessView, b: BusinessView) =>
    direction *
    (new Date(pick(a) ?? 0).getTime() - new Date(pick(b) ?? 0).getTime());

/**
 * The Businesses screen: the Monday session (what is due, in the order to
 * handle it), then every other business. Each business is in one list only,
 * `preparing` aside, which is also the "preparing" group of `rest`.
 */
export function weekView(
  bundles: readonly BusinessBundle[],
  now: Date,
): WeekView {
  const views = bundles.map((bundle) => viewOf(bundle, now));
  const due = (group: BusinessGroup) =>
    views.filter((view) => view.group === group && view.due);
  const preparing = views
    .filter((view) => view.group === 'preparing')
    .sort(byDate((view) => view.latestSignalAt, -1));
  return {
    followUps: due('follow_up').sort(byDate((view) => view.dueAt, 1)),
    later: views
      .filter(
        (view) =>
          !view.due &&
          (view.group === 'ready' ||
            view.group === 'follow_up' ||
            view.group === 'reminder'),
      )
      .sort(byDate((view) => view.dueAt, 1)),
    preparing,
    // The freshest signal first: a posting from last week beats an old one.
    ready: due('ready').sort(byDate((view) => view.latestSignalAt, -1)),
    reminders: due('reminder').sort(byDate((view) => view.dueAt, 1)),
    rest: REST_ORDER.map((group) => ({
      group,
      views:
        group === 'preparing'
          ? preparing
          : views.filter((view) => view.group === group),
    })).filter((entry) => entry.views.length > 0),
  };
}

/** Whole days from now to a date, on the calendar; negative when past. */
export function daysUntil(date: string, now: Date): number {
  return Math.round((new Date(date).getTime() - now.getTime()) / DAY_MS);
}
