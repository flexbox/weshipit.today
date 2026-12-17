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
import { viewOf, weekView } from './week';

const ready = (id: string, firstSeenDays: number, snoozedDays?: number) =>
  bundle({
    actions: [
      action({
        snoozed_until:
          snoozedDays === undefined ? null : daysFromNow(snoozedDays),
      }),
    ],
    business: business({ id, name: id }),
    postings: [posting({ first_seen_at: daysAgo(firstSeenDays) })],
  });

const followUp = (id: string, dueDays: number) =>
  bundle({
    actions: [
      action({ done_at: daysAgo(7) }),
      action({ due_at: daysFromNow(dueDays), kind: 'follow_up_1' }),
    ],
    business: business({ contacted_at: daysAgo(7), id, status: 'contacted' }),
  });

describe('viewOf', () => {
  it('calls a spotted business ready once nothing is missing', () => {
    expect(viewOf(ready('a', 3), NOW)).toMatchObject({
      due: true,
      group: 'ready',
      missing: [],
    });
  });

  it('lists what a business in preparation lacks', () => {
    expect(viewOf(bundle({ contacts: [], postings: [] }), NOW)).toMatchObject({
      due: false,
      group: 'preparing',
      missing: ['contact', 'signal', 'draft', 'live_posting'],
    });
  });

  it('does not count a follow-up draft as a first message', () => {
    expect(
      viewOf(bundle({ actions: [action({ kind: 'follow_up_1' })] }), NOW)
        .missing,
    ).toEqual(['signal', 'draft']);
  });

  it('flags an unverified email and a posting HQ cannot read', () => {
    expect(
      viewOf(
        bundle({
          actions: [action()],
          contacts: [contact({ email_status: 'found_unverified' })],
          postings: [posting({ status: 'unverifiable' })],
        }),
        NOW,
      ),
    ).toMatchObject({
      emailUnverified: true,
      group: 'ready',
      vouchedOnly: true,
    });
  });

  it.each([
    ['later today', '2026-12-14T13:00:00.000Z', true],
    ['tomorrow', '2026-12-15T07:00:00.000Z', false],
    ['two days ago', daysAgo(2), true],
  ])('a follow-up due %s → due %s', (_label, due_at, due) => {
    // NOW is 09:00 in Paris: the whole day counts, not the hour.
    const view = viewOf(
      bundle({
        actions: [
          action({ done_at: daysAgo(7) }),
          action({ due_at, kind: 'follow_up_1' }),
        ],
        business: business({ contacted_at: daysAgo(7), status: 'contacted' }),
      }),
      NOW,
    );
    expect(view).toMatchObject({ due, group: 'follow_up' });
  });

  it.each([
    ['waiting', business({ contacted_at: daysAgo(30), status: 'contacted' })],
    ['in_discussion', business({ status: 'in_discussion' })],
    ['customer', business({ status: 'customer' })],
    ['no_reply', business({ status: 'no_reply' })],
    [
      'disqualified',
      business({ disqualified_reason: 'Hors cible', status: 'disqualified' }),
    ],
  ] as const)('places a business in %s', (group, row) => {
    expect(viewOf(bundle({ business: row }), NOW)).toMatchObject({
      due: false,
      group,
      missing: [],
    });
  });

  it('shows the reminder of a business in discussion on its day', () => {
    const view = (due_at: string) =>
      viewOf(
        bundle({
          actions: [action({ channel: null, due_at, kind: 'reminder' })],
          business: business({ status: 'in_discussion' }),
        }),
        NOW,
      );
    expect(view(daysAgo(0))).toMatchObject({ due: true, group: 'reminder' });
    expect(view(daysFromNow(3))).toMatchObject({
      due: false,
      group: 'reminder',
    });
  });
});

describe('weekView', () => {
  it('sorts each list and sets aside what is for later', () => {
    const week = weekView(
      [
        ready('old-signal', 40),
        ready('fresh-signal', 2),
        ready('snoozed', 1, 7),
        followUp('late', -3),
        followUp('today', 0),
        followUp('next-week', 5),
        bundle({ business: business({ id: 'preparing' }), contacts: [] }),
        bundle({ business: business({ id: 'customer', status: 'customer' }) }),
      ],
      NOW,
    );
    const ids = (views: { bundle: { business: { id: string } } }[]) =>
      views.map((view) => view.bundle.business.id);
    expect(ids(week.ready)).toEqual(['fresh-signal', 'old-signal']);
    expect(ids(week.followUps)).toEqual(['late', 'today']);
    expect(ids(week.reminders)).toEqual([]);
    expect(ids(week.later)).toEqual(['next-week', 'snoozed']);
    expect(ids(week.preparing)).toEqual(['preparing']);
    expect(week.rest.map((entry) => [entry.group, ids(entry.views)])).toEqual([
      ['preparing', ['preparing']],
      ['customer', ['customer']],
    ]);
  });

  it('shows every business once', () => {
    const bundles = [
      ready('due', 2),
      ready('snoozed', 1, 7),
      followUp('late', -3),
      followUp('next-week', 5),
      bundle({ business: business({ id: 'preparing' }), contacts: [] }),
      ...(
        ['in_discussion', 'customer', 'no_reply', 'disqualified'] as const
      ).map((status) => bundle({ business: business({ id: status, status }) })),
      // Contacted, both follow-ups sent: nothing left to do but wait.
      bundle({
        business: business({ id: 'waiting', status: 'contacted' }),
      }),
    ];
    const week = weekView(bundles, NOW);
    const shown = [
      ...week.followUps,
      ...week.reminders,
      ...week.ready,
      ...week.later,
      ...week.rest.flatMap((entry) => entry.views),
    ].map((view) => view.bundle.business.id);
    expect([...shown].sort()).toEqual(
      bundles.map((entry) => entry.business.id).sort(),
    );
    expect(week.rest.map((entry) => entry.group)).toEqual([
      'in_discussion',
      'preparing',
      'waiting',
      'customer',
      'no_reply',
      'disqualified',
    ]);
  });
});
