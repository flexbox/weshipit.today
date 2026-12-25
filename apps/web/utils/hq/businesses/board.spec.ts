import { BOARD_COLUMNS, boardView, offerSummary } from './board';
import {
  action,
  bundle,
  business,
  daysAgo,
  daysFromNow,
  NOW,
  posting,
} from './fixtures';
import type { BusinessBundle } from './sync';
import type { BusinessView } from './week';

const ids = (views: BusinessView[]) =>
  views.map((view) => view.bundle.business.id);

const column = (
  bundles: BusinessBundle[],
  id: (typeof BOARD_COLUMNS)[number],
) =>
  ids(
    boardView(bundles, NOW).columns.find((entry) => entry.id === id)?.views ??
      [],
  );

const ready = (id: string, firstSeenDays: number, snoozedDays?: number) =>
  bundle({
    actions: [
      action({
        snoozed_until:
          snoozedDays === undefined ? null : daysFromNow(snoozedDays),
      }),
    ],
    business: business({ id }),
    postings: [posting({ first_seen_at: daysAgo(firstSeenDays) })],
  });

const preparing = (
  id: string,
  postings: BusinessBundle['postings'],
): BusinessBundle =>
  bundle({ business: business({ id }), contacts: [], postings });

const followUp = (id: string, dueDays: number) =>
  bundle({
    actions: [
      action({ done_at: daysAgo(7) }),
      action({ due_at: daysFromNow(dueDays), kind: 'follow_up_1' }),
    ],
    business: business({ contacted_at: daysAgo(7), id, status: 'contacted' }),
  });

const waiting = (id: string) =>
  bundle({
    business: business({ contacted_at: daysAgo(30), id, status: 'contacted' }),
  });

const inDiscussion = (id: string, updatedDays: number, remindDays?: number) =>
  bundle({
    actions:
      remindDays === undefined
        ? []
        : [
            action({
              channel: null,
              due_at: daysFromNow(remindDays),
              kind: 'reminder',
            }),
          ],
    business: business({
      id,
      status: 'in_discussion',
      updated_at: daysAgo(updatedDays),
    }),
  });

describe('boardView', () => {
  it('puts every open business in one column, and the closed ones under', () => {
    const bundles = [
      preparing('preparing', []),
      ready('ready-due', 2),
      ready('ready-snoozed', 1, 7),
      followUp('follow-up-due', -3),
      followUp('follow-up-planned', 5),
      waiting('waiting'),
      inDiscussion('talking', 1),
      inDiscussion('reminder', 1, 3),
      bundle({ business: business({ id: 'customer', status: 'customer' }) }),
      bundle({ business: business({ id: 'no-reply', status: 'no_reply' }) }),
      bundle({
        business: business({
          disqualified_reason: 'Hors cible',
          id: 'disqualified',
          status: 'disqualified',
        }),
      }),
    ];
    const board = boardView(bundles, NOW);

    expect(board.columns.map((entry) => [entry.id, ids(entry.views)])).toEqual([
      ['preparing', ['preparing']],
      ['ready', ['ready-snoozed', 'ready-due']],
      ['contacted', ['follow-up-due', 'follow-up-planned', 'waiting']],
      ['in_discussion', ['reminder', 'talking']],
      ['customer', ['customer']],
    ]);
    expect(
      board.closed.map((entry) => [entry.group, ids(entry.views)]),
    ).toEqual([
      ['no_reply', ['no-reply']],
      ['disqualified', ['disqualified']],
    ]);

    const shown = [...board.columns, ...board.closed].flatMap((entry) =>
      ids(entry.views),
    );
    expect([...shown].sort()).toEqual(
      bundles.map((entry) => entry.business.id).sort(),
    );
  });

  it('keeps the five columns when the pipeline is empty', () => {
    const board = boardView([], NOW);
    expect(board.columns.map((entry) => entry.id)).toEqual([...BOARD_COLUMNS]);
    expect(board.columns.every((entry) => entry.views.length === 0)).toBe(true);
    expect(board.closed.map((entry) => entry.group)).toEqual([
      'no_reply',
      'disqualified',
    ]);
  });

  it('keeps on the board what the session already shows, marked as due', () => {
    const board = boardView([ready('due', 2), followUp('late', -1)], NOW);
    expect(
      board.columns.flatMap((entry) =>
        entry.views.map((view) => [view.bundle.business.id, view.due]),
      ),
    ).toEqual([
      ['due', true],
      ['late', true],
    ]);
  });

  it('sorts in preparation by live posting first, then freshest signal', () => {
    expect(
      column(
        [
          preparing('expired-fresh', [
            posting({ first_seen_at: daysAgo(1), status: 'expired' }),
          ]),
          preparing('none', []),
          preparing('live-old', [posting({ first_seen_at: daysAgo(40) })]),
          preparing('live-fresh', [posting({ first_seen_at: daysAgo(3) })]),
          // Unreadable by HQ, but seen live by the Monday task this week.
          preparing('vouched', [
            posting({
              first_seen_at: daysAgo(10),
              last_seen_at: daysAgo(2),
              status: 'unverifiable',
            }),
          ]),
        ],
        'preparing',
      ),
    ).toEqual(['live-fresh', 'vouched', 'live-old', 'expired-fresh', 'none']);
  });

  it('sorts contacted by the next follow-up, then those only waiting', () => {
    expect(
      column(
        [waiting('waiting'), followUp('next-week', 5), followUp('late', -3)],
        'contacted',
      ),
    ).toEqual(['late', 'next-week', 'waiting']);
  });

  it('sorts in discussion by reminder date, then by last change', () => {
    expect(
      column(
        [
          inDiscussion('quiet', 9),
          inDiscussion('recent', 1),
          inDiscussion('reminder-later', 1, 10),
          inDiscussion('reminder-soon', 20, 2),
        ],
        'in_discussion',
      ),
    ).toEqual(['reminder-soon', 'reminder-later', 'recent', 'quiet']);
  });

  it('sorts customers by last change', () => {
    const customer = (id: string, updatedDays: number) =>
      bundle({
        business: business({
          id,
          status: 'customer',
          updated_at: daysAgo(updatedDays),
        }),
      });
    expect(
      column([customer('old', 60), customer('new', 2)], 'customer'),
    ).toEqual(['new', 'old']);
  });
});

describe('offerSummary', () => {
  const summary = (postings: BusinessBundle['postings']) =>
    offerSummary({ bundle: bundle({ postings }) }, NOW);

  it('says when a business has no posting', () => {
    expect(summary([])).toEqual({ ageDays: null, count: 0, status: 'none' });
  });

  it('counts the live postings and gives the age of the freshest', () => {
    expect(
      summary([
        posting({ first_seen_at: daysAgo(40), id: 'a' }),
        posting({ first_seen_at: daysAgo(12), id: 'b' }),
        posting({ id: 'c', status: 'expired' }),
      ]),
    ).toEqual({ ageDays: 12, count: 2, status: 'live' });
  });

  it('falls back on unverifiable, then on expired', () => {
    expect(
      summary([
        posting({ id: 'a', status: 'unverifiable' }),
        posting({ id: 'b', status: 'expired' }),
      ]),
    ).toEqual({ ageDays: null, count: 1, status: 'unverifiable' });
    expect(
      summary([
        posting({ id: 'a', status: 'expired' }),
        posting({ id: 'b', status: 'expired' }),
      ]),
    ).toEqual({ ageDays: null, count: 2, status: 'expired' });
  });
});
