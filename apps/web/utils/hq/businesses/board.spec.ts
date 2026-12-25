import { BOARD_COLUMNS, type BoardColumnId, boardView } from './board';
import {
  action,
  bundle,
  business,
  daysAgo,
  daysFromNow,
  followUpBundle as followUp,
  NOW,
  posting,
  readyBundle as ready,
} from './fixtures';
import type { BusinessBundle } from './sync';
import { type BusinessView, viewsOf } from './week';

const board = (bundles: BusinessBundle[]) =>
  boardView(viewsOf(bundles, NOW), NOW);

const ids = (views: BusinessView[]) =>
  views.map((view) => view.bundle.business.id);

const column = (bundles: BusinessBundle[], id: BoardColumnId) =>
  ids(
    board(bundles)
      .columns.find((entry) => entry.id === id)
      ?.cards.map((card) => card.view) ?? [],
  );

const preparing = (
  id: string,
  postings: BusinessBundle['postings'],
): BusinessBundle =>
  bundle({ business: business({ id }), contacts: [], postings });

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
  it('puts every business in one place: a column, or a closed group', () => {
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
    const { closed, columns } = board(bundles);
    const inColumns = columns.map(
      (entry) => [entry.id, ids(entry.cards.map((card) => card.view))] as const,
    );
    const inClosed = closed.map(
      (entry) => [entry.group, ids(entry.views)] as const,
    );

    expect(inColumns).toEqual([
      ['preparing', ['preparing']],
      ['ready', ['ready-snoozed', 'ready-due']],
      ['contacted', ['follow-up-due', 'follow-up-planned', 'waiting']],
      ['in_discussion', ['reminder', 'talking']],
      ['customer', ['customer']],
    ]);
    expect(inClosed).toEqual([
      ['no_reply', ['no-reply']],
      ['disqualified', ['disqualified']],
    ]);

    const shown = [...inColumns, ...inClosed].flatMap(([, list]) => list);
    expect([...shown].sort()).toEqual(
      bundles.map((entry) => entry.business.id).sort(),
    );
  });

  it('keeps the five columns and both closed groups when empty', () => {
    const { closed, columns } = board([]);
    expect(columns.map((entry) => entry.id)).toEqual([...BOARD_COLUMNS]);
    expect(columns.every((entry) => entry.cards.length === 0)).toBe(true);
    expect(closed).toEqual([
      { group: 'no_reply', views: [] },
      { group: 'disqualified', views: [] },
    ]);
  });

  it('keeps on the board what the session already shows, marked as due', () => {
    expect(
      board([ready('due', 2), followUp('late', -1)]).columns.flatMap((entry) =>
        entry.cards.map((card) => [
          card.view.bundle.business.id,
          card.view.due,
        ]),
      ),
    ).toEqual([
      ['due', true],
      ['late', true],
    ]);
  });

  it('gives each card what its postings amount to', () => {
    const [card] = board([
      preparing('two-live', [
        posting({ first_seen_at: daysAgo(40), id: 'a' }),
        posting({ first_seen_at: daysAgo(12), id: 'b' }),
      ]),
    ]).columns[0].cards;
    expect(card.postings).toEqual({ ageDays: 12, count: 2, status: 'live' });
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
