import { addMonths, betCounters, weekOf } from './bet';

// A Monday, 09:00 in Paris.
const NOW = new Date('2026-12-14T08:00:00Z');
const sent = (
  business_id: string,
  created_at: string,
  kind = 'first_message',
) => ({
  business_id,
  created_at,
  detail: { kind },
  type: 'message_sent',
});

describe('weekOf', () => {
  it('gives the same week from Monday to Sunday', () => {
    const monday = weekOf(new Date('2026-12-14T08:00:00Z'));
    expect(weekOf(new Date('2026-12-20T22:00:00Z'))).toBe(monday);
    expect(weekOf(new Date('2026-12-21T08:00:00Z'))).toBe(monday + 7);
    expect(weekOf(new Date('2026-12-13T12:00:00Z'))).toBe(monday - 7);
  });

  it('follows the Paris calendar, not UTC', () => {
    // Monday 00:30 in Paris is still Sunday in UTC.
    expect(weekOf(new Date('2026-12-13T23:30:00Z'))).toBe(
      weekOf(new Date('2026-12-14T08:00:00Z')),
    );
  });
});

describe('addMonths', () => {
  it('keeps the day, or the last day of a shorter month', () => {
    expect(addMonths(new Date('2026-12-14T08:00:00Z'), 3).toISOString()).toBe(
      '2027-03-14T08:00:00.000Z',
    );
    expect(addMonths(new Date('2026-11-30T08:00:00Z'), 3).toISOString()).toBe(
      '2027-02-28T08:00:00.000Z',
    );
  });
});

describe('betCounters', () => {
  it('is all zeros before the first message', () => {
    expect(betCounters({ activities: [], businesses: [], now: NOW })).toEqual({
      alerts: [],
      callDeadline: null,
      calls: 0,
      closedNoReply: 0,
      contacted: 0,
      customerDeadline: null,
      customers: 0,
      replies: 0,
      startedAt: null,
      weeksHeld: 0,
      weeksSkippedInARow: 0,
    });
  });

  it('counts each business once, and only first messages as contacted', () => {
    const counters = betCounters({
      activities: [
        sent('a', '2026-12-07T09:00:00Z'),
        sent('b', '2026-12-07T09:05:00Z'),
        sent('a', '2026-12-14T07:30:00Z', 'follow_up_1'),
        {
          business_id: 'a',
          created_at: '2026-12-14T07:40:00Z',
          type: 'replied',
        },
        {
          business_id: 'a',
          created_at: '2026-12-14T07:45:00Z',
          type: 'replied',
        },
        {
          business_id: 'a',
          created_at: '2026-12-14T07:50:00Z',
          type: 'call_booked',
        },
      ],
      businesses: [
        { id: 'a', status: 'in_discussion' },
        { id: 'b', status: 'no_reply' },
        { id: 'c', status: 'customer' },
      ],
      now: NOW,
    });
    expect(counters).toMatchObject({
      alerts: [],
      callDeadline: '2027-03-07T09:00:00.000Z',
      calls: 1,
      closedNoReply: 1,
      contacted: 2,
      customerDeadline: '2027-06-07T09:00:00.000Z',
      customers: 1,
      replies: 1,
      startedAt: '2026-12-07T09:00:00.000Z',
      weeksHeld: 2,
      weeksSkippedInARow: 0,
    });
  });

  it('counts the weeks skipped since the last message', () => {
    const activities = [sent('a', '2026-11-16T09:00:00Z')];
    // 23 Nov, 30 Nov and 7 Dec were skipped; this week isn't over.
    expect(betCounters({ activities, businesses: [], now: NOW })).toMatchObject(
      { alerts: ['mondays_skipped'], weeksSkippedInARow: 3 },
    );
    expect(
      betCounters({
        activities,
        businesses: [],
        now: new Date('2026-12-07T08:00:00Z'),
      }),
    ).toMatchObject({ alerts: [], weeksSkippedInARow: 2 });
  });

  it('ends the streak with a message this week', () => {
    expect(
      betCounters({
        activities: [
          sent('a', '2026-11-16T09:00:00Z'),
          sent('b', '2026-12-14T07:00:00Z'),
        ],
        businesses: [],
        now: NOW,
      }),
    ).toMatchObject({ alerts: [], weeksHeld: 2, weeksSkippedInARow: 0 });
  });

  it('flags three months without a call and six without a customer', () => {
    const activities = [
      sent('a', '2026-06-01T09:00:00Z'),
      sent('b', '2026-12-08T09:00:00Z'),
    ];
    expect(
      betCounters({ activities, businesses: [], now: NOW }).alerts,
    ).toEqual(['no_call', 'no_customer']);
    expect(
      betCounters({
        activities: [
          ...activities,
          {
            business_id: 'a',
            created_at: '2026-07-01T09:00:00Z',
            type: 'call_booked',
          },
        ],
        businesses: [{ id: 'a', status: 'customer' }],
        now: NOW,
      }).alerts,
    ).toEqual([]);
  });

  it('flags fifty businesses closed without a reply', () => {
    const businesses = Array.from({ length: 50 }, (_, index) => ({
      id: String(index),
      status: 'no_reply',
    }));
    expect(
      betCounters({ activities: [], businesses, now: NOW }).alerts,
    ).toEqual(['no_reply_limit']);
    expect(
      betCounters({ activities: [], businesses: businesses.slice(1), now: NOW })
        .alerts,
    ).toEqual([]);
  });
});
