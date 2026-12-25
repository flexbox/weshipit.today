import { postingAgeDays } from './readiness';
import type { BusinessBundle } from './sync';
import { type BusinessGroup, type BusinessView, viewOf } from './week';

/**
 * The lower half of the Businesses screen: every business on a board, one
 * column per step of the pipeline, to see where each one stands. Read-only:
 * a column is computed like the groups it gathers, so nothing is moved by
 * hand. Pure.
 */

export const BOARD_COLUMNS = [
  'preparing',
  'ready',
  'contacted',
  'in_discussion',
  'customer',
] as const;
export type BoardColumnId = (typeof BOARD_COLUMNS)[number];

export const BOARD_COLUMN_LABELS: Record<BoardColumnId, string> = {
  contacted: 'Contactées',
  customer: 'Clientes',
  in_discussion: 'En discussion',
  preparing: 'En préparation',
  ready: 'Prêtes',
};

/** Dead ends: listed under the board, not as columns. */
export const CLOSED_GROUPS = ['no_reply', 'disqualified'] as const;
export type ClosedGroup = (typeof CLOSED_GROUPS)[number];

export const CLOSED_LABELS: Record<ClosedGroup, string> = {
  disqualified: 'Écartées',
  no_reply: 'Sans réponse',
};

const COLUMN_OF: Record<BusinessGroup, BoardColumnId | null> = {
  customer: 'customer',
  disqualified: null,
  follow_up: 'contacted',
  in_discussion: 'in_discussion',
  no_reply: null,
  preparing: 'preparing',
  ready: 'ready',
  reminder: 'in_discussion',
  waiting: 'contacted',
};

export interface BoardView {
  /** The five columns, always all of them, in pipeline order. */
  columns: { id: BoardColumnId; views: BusinessView[] }[];
  /** The two closed groups, always both. */
  closed: { group: ClosedGroup; views: BusinessView[] }[];
}

type Compare = (a: BusinessView, b: BusinessView) => number;

const time = (value: string | null) => (value ? new Date(value).getTime() : 0);

/** Oldest date first; a view without one goes last. */
const soonest =
  (pick: (view: BusinessView) => string | null): Compare =>
  (a, b) => {
    const [left, right] = [pick(a), pick(b)];
    if (!left || !right) return Number(!left) - Number(!right);
    return time(left) - time(right);
  };

const newest =
  (pick: (view: BusinessView) => string | null): Compare =>
  (a, b) =>
    time(pick(b)) - time(pick(a));

const lastChange = newest((view) => view.bundle.business.updated_at);
const freshestSignal = newest((view) => view.latestSignalAt);

/**
 * The card nearest its next step on top. In preparation, a business with a
 * live posting comes first: without one it can't become ready, whatever
 * else gets filled in.
 */
const COLUMN_ORDER: Record<BoardColumnId, Compare> = {
  // A planned follow-up has a date; two follow-ups sent has none.
  contacted: soonest((view) => view.dueAt),
  customer: lastChange,
  in_discussion: (a, b) =>
    soonest((view) => view.dueAt)(a, b) || lastChange(a, b),
  preparing: (a, b) =>
    Number(b.live.length > 0) - Number(a.live.length > 0) ||
    freshestSignal(a, b),
  ready: freshestSignal,
};

export function boardView(
  bundles: readonly BusinessBundle[],
  now: Date,
): BoardView {
  const views = bundles.map((bundle) => viewOf(bundle, now));
  return {
    closed: CLOSED_GROUPS.map((group) => ({
      group,
      views: views.filter((view) => view.group === group).sort(lastChange),
    })),
    columns: BOARD_COLUMNS.map((id) => ({
      id,
      views: views
        .filter((view) => COLUMN_OF[view.group] === id)
        .sort(COLUMN_ORDER[id]),
    })),
  };
}

/** What the postings of a business say, as one badge on its card. */
export interface OfferSummary {
  /**
   * The best state among the postings: read live by HQ, else unreadable
   * (the site refuses automated visits), else expired, else none known.
   */
  status: 'live' | 'unverifiable' | 'expired' | 'none';
  /** How many postings are in that state. */
  count: number;
  /** Days since the freshest live posting was first seen; null otherwise. */
  ageDays: number | null;
}

const OFFER_STATUSES = ['live', 'unverifiable', 'expired'] as const;

export function offerSummary(
  view: Pick<BusinessView, 'bundle'>,
  now: Date,
): OfferSummary {
  const { postings } = view.bundle;
  for (const status of OFFER_STATUSES) {
    const matching = postings.filter((posting) => posting.status === status);
    if (matching.length === 0) continue;
    return {
      ageDays:
        status === 'live'
          ? Math.min(...matching.map((posting) => postingAgeDays(posting, now)))
          : null,
      count: matching.length,
      status,
    };
  }
  return { ageDays: null, count: 0, status: 'none' };
}
