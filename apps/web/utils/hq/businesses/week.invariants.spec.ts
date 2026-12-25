/** @jest-environment node */
import { BOARD_COLUMNS, boardView, CLOSED_GROUPS } from './board';
import { parisDayNumber } from './dates';
import {
  action,
  bundle,
  business,
  contact,
  daysAgo,
  daysFromNow,
  NOW,
  posting,
} from './fixtures';
import {
  BUSINESS_STATUSES,
  DAY_MS,
  POSTING_STATUSES,
  VOUCHED_FOR_DAYS,
} from './model';
import {
  livePostingAgeDays,
  livePostings,
  missingPieces,
  postingSummary,
} from './readiness';
import type { BusinessBundle } from './sync';
import {
  type BusinessGroup,
  type BusinessView,
  viewsOf,
  weekView,
} from './week';

// Exhaustive loops take seconds, and more when every project runs at once:
// the default of 5 s per test and per hook is too tight for them.
jest.setTimeout(60_000);

/**
 * Every business the screens can be handed, by class: 6 statuses × 7 open
 * actions × 3 due days × 3 snoozes × 5 primary contacts × 6 sets of
 * postings = 11,340 bundles. Rows the sync would never leave (a customer
 * with an open follow-up) are in on purpose: the screens read whatever the
 * tables hold.
 */
const OPEN = [
  null,
  { kind: 'first_message' },
  { draft_subject: null, kind: 'first_message' },
  { kind: 'first_message', signal: '  ' },
  { kind: 'follow_up_1' },
  { kind: 'follow_up_2' },
  { channel: null, draft_body: null, draft_subject: null, kind: 'reminder' },
] as const;
const DUE = [daysAgo(3), NOW.toISOString(), daysFromNow(3)];
const SNOOZE = [null, daysAgo(1), daysFromNow(5)];
const PRIMARY = [
  [],
  [contact()],
  [
    contact({
      email: null,
      email_status: 'none',
      linkedin_url: 'https://www.linkedin.com/in/jane-doe',
    }),
  ],
  [contact({ email: null, email_status: 'not_found' })],
  [contact({ opted_out: true })],
];
const POSTINGS = [
  [],
  [posting()],
  [posting({ last_seen_at: daysAgo(6), status: 'unverifiable' })],
  [posting({ last_seen_at: daysAgo(8), status: 'unverifiable' })],
  [posting({ status: 'expired' })],
  [
    posting({ first_seen_at: daysAgo(40), id: 'posting-2', status: 'expired' }),
    posting(),
  ],
];

const BUNDLES: BusinessBundle[] = [];
for (const status of BUSINESS_STATUSES) {
  for (const open of OPEN) {
    for (const due_at of DUE) {
      for (const snoozed_until of SNOOZE) {
        for (const contacts of PRIMARY) {
          for (const postings of POSTINGS) {
            const id = `business-${BUNDLES.length}`;
            BUNDLES.push(
              bundle({
                actions: open
                  ? [
                      action({
                        ...open,
                        business_id: id,
                        due_at,
                        snoozed_until,
                      }),
                    ]
                  : [],
                business: business({
                  id,
                  status,
                  // Spread over a year so the sorts have something to sort.
                  updated_at: daysAgo(BUNDLES.length % 365),
                }),
                contacts,
                postings,
              }),
            );
          }
        }
      }
    }
  }
}
const VIEWS = viewsOf(BUNDLES, NOW);
const ACTIONABLE: BusinessGroup[] = ['follow_up', 'ready', 'reminder'];
const time = (value: string | null) => new Date(value ?? 0).getTime();

describe('viewOf, for 11,340 businesses', () => {
  it('covers the domain it claims, and reaches every group', () => {
    expect(BUNDLES).toHaveLength(6 * 7 * 3 * 3 * 5 * 6);
    expect(new Set(VIEWS.map((view) => view.group)).size).toBe(9);
  });

  it('puts a business in a group of its own status', () => {
    const groupsOf: Record<string, BusinessGroup[]> = {
      contacted: ['follow_up', 'waiting'],
      customer: ['customer'],
      disqualified: ['disqualified'],
      in_discussion: ['in_discussion', 'reminder'],
      no_reply: ['no_reply'],
      prospect: ['preparing', 'ready'],
    };
    for (const view of VIEWS) {
      expect(groupsOf[view.bundle.business.status]).toContain(view.group);
    }
  });

  it('calls a business ready only with a reachable contact, a reason, a full draft and a live posting', () => {
    for (const view of VIEWS) {
      if (view.group !== 'ready') continue;
      const { open, primary } = view;
      expect(open?.kind).toBe('first_message');
      expect(open?.signal?.trim()).toBeTruthy();
      expect(open?.draft_body?.trim()).toBeTruthy();
      if (open?.channel === 'email')
        expect(open.draft_subject?.trim()).toBeTruthy();
      expect(primary && !primary.opted_out).toBe(true);
      expect(
        Boolean(primary?.linkedin_url) ||
          primary?.email_status === 'verified' ||
          primary?.email_status === 'found_unverified',
      ).toBe(true);
      expect(view.live.length).toBeGreaterThan(0);
    }
  });

  it('lists what is missing for a prospect in preparation, and for nobody else', () => {
    for (const view of VIEWS) {
      expect(view.missing.length > 0).toBe(view.group === 'preparing');
    }
  });

  it('shows a day only for the three groups that need a click, and "due" only with a day', () => {
    for (const view of VIEWS) {
      expect(view.dueAt !== null).toBe(ACTIONABLE.includes(view.group));
      if (view.due) expect(view.dueAt).not.toBeNull();
    }
  });

  it('is due exactly from the Paris day of the later of its date and its snooze', () => {
    for (const view of VIEWS) {
      if (!ACTIONABLE.includes(view.group) || !view.open) continue;
      const { due_at, snoozed_until } = view.open;
      const day = Math.max(
        parisDayNumber(new Date(due_at)),
        snoozed_until ? parisDayNumber(new Date(snoozed_until)) : -Infinity,
      );
      expect(view.due).toBe(day <= parisDayNumber(NOW));
    }
  });

  it('never shows as due an action pushed back to a later day', () => {
    for (const view of VIEWS) {
      if (view.open?.snoozed_until === SNOOZE[2]) expect(view.due).toBe(false);
    }
  });

  it('dates the signal at the latest posting first seen, else at the day the business was added', () => {
    for (const view of VIEWS) {
      const { business: row, postings } = view.bundle;
      expect(time(view.latestSignalAt)).toBe(
        postings.length
          ? Math.max(...postings.map((each) => time(each.first_seen_at)))
          : time(row.created_at),
      );
    }
  });
});

describe('the Monday session, for the same 11,340 businesses', () => {
  const week = weekView(VIEWS);
  const lists = [week.followUps, week.reminders, week.ready];

  it('holds exactly the businesses due in the three groups that need a click, each once', () => {
    const shown = lists.flat();
    expect(new Set(shown).size).toBe(shown.length);
    expect(new Set(shown)).toEqual(new Set(VIEWS.filter((view) => view.due)));
    for (const view of week.followUps) expect(view.group).toBe('follow_up');
    for (const view of week.reminders) expect(view.group).toBe('reminder');
    for (const view of week.ready) expect(view.group).toBe('ready');
  });

  it('counts every business in preparation, due or not', () => {
    expect(new Set(week.preparing)).toEqual(
      new Set(VIEWS.filter((view) => view.group === 'preparing')),
    );
  });

  it('lists the latest follow-up first and the freshest signal first', () => {
    const sorted = (
      list: BusinessView[],
      pick: (view: BusinessView) => string | null,
      direction: 1 | -1,
    ) =>
      list.every(
        (view, index) =>
          index === 0 ||
          direction * (time(pick(list[index - 1])) - time(pick(view))) <= 0,
      );
    expect(sorted(week.followUps, (view) => view.dueAt, 1)).toBe(true);
    expect(sorted(week.reminders, (view) => view.dueAt, 1)).toBe(true);
    expect(sorted(week.ready, (view) => view.latestSignalAt, -1)).toBe(true);
  });
});

describe('the board, for the same 11,340 businesses', () => {
  const board = boardView(VIEWS, NOW);
  const columns = new Map(
    board.columns.map((column) => [column.id, column.cards]),
  );
  const closed = new Map(board.closed.map((each) => [each.group, each.views]));

  it('always has its five columns and its two closed groups, in order', () => {
    expect(board.columns.map((column) => column.id)).toEqual([
      ...BOARD_COLUMNS,
    ]);
    expect(board.closed.map((each) => each.group)).toEqual([...CLOSED_GROUPS]);
  });

  it('shows each business in exactly one place', () => {
    const placed = [
      ...board.columns.flatMap((column) =>
        column.cards.map((card) => card.view),
      ),
      ...board.closed.flatMap((each) => each.views),
    ];
    expect(placed).toHaveLength(VIEWS.length);
    expect(new Set(placed).size).toBe(VIEWS.length);
  });

  it('shows it under the stage its status says', () => {
    for (const [id, cards] of columns) {
      for (const { view } of cards) {
        const { status } = view.bundle.business;
        expect(id === 'preparing' || id === 'ready' ? 'prospect' : id).toBe(
          status,
        );
      }
    }
    for (const [group, views] of closed) {
      for (const view of views) expect(view.bundle.business.status).toBe(group);
    }
  });

  it('shows everything the Monday session shows', () => {
    const week = weekView(VIEWS);
    const onBoard = new Set(
      board.columns.flatMap((column) => column.cards.map((card) => card.view)),
    );
    for (const view of [
      ...week.followUps,
      ...week.reminders,
      ...week.ready,
      ...week.preparing,
    ]) {
      expect(onBoard.has(view)).toBe(true);
    }
  });

  it('never says "live" on a card whose business lacks a live posting, nor the reverse', () => {
    for (const cards of columns.values()) {
      for (const { postings, view } of cards) {
        const counts =
          postings.status === 'live' || postings.status === 'vouched';
        expect(counts).toBe(view.live.length > 0);
        if (counts) expect(postings.count).toBe(view.live.length);
        expect(postings.status === 'vouched').toBe(view.vouchedOnly);
        if (view.group === 'ready') expect(counts).toBe(true);
        expect(view.missing.includes('live_posting')).toBe(
          view.group === 'preparing' && !counts,
        );
      }
    }
  });

  it('puts a card with a day above a card without one in "Contactées" and "En discussion"', () => {
    for (const id of ['contacted', 'in_discussion'] as const) {
      const cards = columns.get(id) ?? [];
      const firstWithout = cards.findIndex((card) => card.view.dueAt === null);
      if (firstWithout === -1) continue;
      expect(
        cards.slice(firstWithout).every((card) => card.view.dueAt === null),
      ).toBe(true);
    }
  });

  it('puts a business with a live posting above one without in "En préparation"', () => {
    const cards = columns.get('preparing') ?? [];
    const firstWithout = cards.findIndex((card) => card.view.live.length === 0);
    expect(
      cards.slice(firstWithout).every((card) => card.view.live.length === 0),
    ).toBe(true);
  });
});

describe('which postings count as live, for every status × every age around the 7 days', () => {
  /** Every millisecond of the second around the limit, and whole days from 0 to 30. */
  const ages = [
    ...Array.from({ length: 31 }, (_, days) => days * DAY_MS),
    ...Array.from(
      { length: 2001 },
      (_, ms) => VOUCHED_FOR_DAYS * DAY_MS - 1000 + ms,
    ),
  ];

  it('counts a posting HQ read live, and one the Monday task saw within 7 days, to the millisecond', () => {
    for (const status of POSTING_STATUSES) {
      for (const age of ages) {
        const row = posting({
          last_seen_at: new Date(NOW.getTime() - age).toISOString(),
          status,
        });
        const counts = livePostings([row], NOW).length === 1;
        expect(counts).toBe(
          status === 'live' ||
            (status === 'unverifiable' && age <= VOUCHED_FOR_DAYS * DAY_MS),
        );
        // The badge, the readiness and the list agree on it.
        expect(
          ['live', 'vouched'].includes(postingSummary([row], NOW).status),
        ).toBe(counts);
        expect(livePostingAgeDays([row], NOW) !== null).toBe(counts);
        expect(
          missingPieces({
            action: null,
            contacts: [],
            now: NOW,
            postings: [row],
          }).includes('live_posting'),
        ).toBe(!counts);
      }
    }
  });

  it('gives ages in whole days, never negative, the badge showing the freshest and the angle the oldest', () => {
    const firstSeen = [-2, 0, 0.5, 1, 59, 59.99, 60, 400];
    for (const a of firstSeen) {
      for (const b of firstSeen) {
        const rows = [
          posting({ first_seen_at: daysAgo(a) }),
          posting({ first_seen_at: daysAgo(b), id: 'posting-2' }),
        ];
        const badge = postingSummary(rows, NOW).ageDays;
        const oldest = livePostingAgeDays(rows, NOW);
        expect(badge).toBe(Math.max(0, Math.floor(Math.min(a, b))));
        expect(oldest).toBe(Math.max(0, Math.floor(Math.max(a, b))));
      }
    }
  });
});
