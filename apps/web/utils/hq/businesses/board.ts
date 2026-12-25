import { type PostingSummary, postingSummary } from './readiness';
import { type BusinessGroup, type BusinessView, byDate } from './week';

/**
 * The lower half of the Businesses screen: every business on a board, one
 * column per stage of the pipeline, to see where each one stands. Read-only:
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

/** Where each group shows. A new group has to be placed here to compile. */
const PLACE_OF: Record<BusinessGroup, BoardColumnId | ClosedGroup> = {
  customer: 'customer',
  disqualified: 'disqualified',
  follow_up: 'contacted',
  in_discussion: 'in_discussion',
  no_reply: 'no_reply',
  preparing: 'preparing',
  ready: 'ready',
  reminder: 'in_discussion',
  waiting: 'contacted',
};

/** One business on the board, with what its postings amount to. */
export interface BoardCard {
  view: BusinessView;
  postings: PostingSummary;
}

export interface BoardView {
  /** The five columns, always all of them, in pipeline order. */
  columns: { id: BoardColumnId; cards: BoardCard[] }[];
  /** The two closed groups, always both. */
  closed: { group: ClosedGroup; views: BusinessView[] }[];
}

type Compare = (a: BusinessView, b: BusinessView) => number;

/**
 * Oldest date first, like `byDate`, but a view without a date goes last:
 * in a column, a business with nothing planned sits under those with a day.
 */
const datedFirst =
  (pick: (view: BusinessView) => string | null): Compare =>
  (a, b) =>
    Number(!pick(a)) - Number(!pick(b)) || byDate(pick, 1)(a, b);

const lastChange = byDate((view) => view.bundle.business.updated_at, -1);
const freshestSignal = byDate((view) => view.latestSignalAt, -1);

/**
 * The card nearest its next move on top. In preparation, a business with a
 * posting that counts as live comes first: without one it can't become
 * ready, whatever else gets filled in.
 */
const COLUMN_ORDER: Record<BoardColumnId, Compare> = {
  // A planned follow-up has a date; two follow-ups sent has none.
  contacted: datedFirst((view) => view.dueAt),
  customer: lastChange,
  in_discussion: (a, b) =>
    datedFirst((view) => view.dueAt)(a, b) || lastChange(a, b),
  preparing: (a, b) =>
    Number(b.live.length > 0) - Number(a.live.length > 0) ||
    freshestSignal(a, b),
  ready: freshestSignal,
};

/** Each business in exactly one place: a column, or a closed group. */
export function boardView(
  views: readonly BusinessView[],
  now: Date,
): BoardView {
  const placed = (place: BoardColumnId | ClosedGroup) =>
    views.filter((view) => PLACE_OF[view.group] === place);
  return {
    closed: CLOSED_GROUPS.map((group) => ({
      group,
      views: placed(group).sort(lastChange),
    })),
    columns: BOARD_COLUMNS.map((id) => ({
      cards: placed(id)
        .sort(COLUMN_ORDER[id])
        .map((view) => ({
          postings: postingSummary(view.bundle.postings, now),
          view,
        })),
      id,
    })),
  };
}
