/** @jest-environment node */
import {
  addMonths,
  betCounters,
  CALL_DEADLINE_MONTHS,
  CUSTOMER_DEADLINE_MONTHS,
  NO_REPLY_LIMIT,
  SKIPPED_MONDAYS_LIMIT,
  weekOf,
} from './bet';
import { BUSINESS_STATUSES, DAY_MS } from './model';

// Exhaustive loops take seconds, and more when every project runs at once:
// the default of 5 s per test and per hook is too tight for them.
jest.setTimeout(60_000);

/** Monday 2026-03-02, 10:00 in Paris. */
const FIRST_MONDAY = Date.parse('2026-03-02T09:00:00Z');
const WEEKS = 10;
const sent = (week: number, business = 'b1', day = 0) => ({
  business_id: business,
  created_at: new Date(FIRST_MONDAY + (week * 7 + day) * DAY_MS).toISOString(),
  detail: { kind: 'first_message' },
  type: 'message_sent',
});

describe('the weeks of the bet, for every way to hold or skip 10 Mondays × every day of the 11th week', () => {
  /** Bit `n` set: a message was marked done in week `n`. 1,023 histories. */
  const histories = Array.from({ length: 2 ** WEEKS - 1 }, (_, index) => {
    const mask = index + 1;
    return Array.from({ length: WEEKS }, (_, week) => week).filter(
      (week) => mask & (1 << week),
    );
  });

  it('counts the weeks held, and the full weeks skipped back from last week', () => {
    for (const held of histories) {
      for (const lastWeek of [WEEKS - 1, WEEKS, WEEKS + 3]) {
        for (let day = 0; day < 7; day += 1) {
          const now = new Date(FIRST_MONDAY + (lastWeek * 7 + day) * DAY_MS);
          if (now.getTime() < Date.parse(sent(Math.max(...held)).created_at))
            continue;
          const bet = betCounters({
            activities: held.map((week) => sent(week)),
            businesses: [],
            now,
          });
          const last = Math.max(...held);
          const expected = last === lastWeek ? 0 : lastWeek - 1 - last;
          if (
            bet.weeksHeld !== held.length ||
            bet.weeksSkippedInARow !== expected ||
            bet.alerts.includes('mondays_skipped') !==
              expected >= SKIPPED_MONDAYS_LIMIT ||
            bet.startedAt !== sent(Math.min(...held)).created_at
          ) {
            throw new Error(JSON.stringify({ bet, held, now }));
          }
        }
      }
    }
  });

  it('never counts the week in progress as skipped', () => {
    for (let day = 0; day < 7; day += 1) {
      const now = new Date(FIRST_MONDAY + (1 * 7 + day) * DAY_MS);
      expect(
        betCounters({ activities: [sent(0)], businesses: [], now })
          .weeksSkippedInARow,
      ).toBe(0);
    }
  });

  it('counts a week once, whatever the day and the number of messages', () => {
    for (let day = 0; day < 7; day += 1) {
      const activities = [sent(0), sent(0, 'b2', day), sent(0, 'b1', day)];
      const bet = betCounters({
        activities,
        businesses: [],
        now: new Date(FIRST_MONDAY + 6 * DAY_MS),
      });
      expect(bet.weeksHeld).toBe(1);
      expect(bet.contacted).toBe(2);
    }
  });
});

describe('the counters and the alerts, on a grid of pipelines', () => {
  const start = sent(0);
  const months = (count: number, ms = 0) =>
    new Date(addMonths(new Date(start.created_at), count).getTime() + ms);

  it('gives the two deadlines 3 and 6 months after the first message, and raises each alert from its day on, unless met', () => {
    for (const calls of [0, 1]) {
      for (const customers of [0, 1]) {
        for (const now of [
          months(3, -1),
          months(3),
          months(6, -1),
          months(6),
          months(9),
        ]) {
          const bet = betCounters({
            activities: [
              start,
              // A message every week, so the skipped Mondays stay out of it.
              ...Array.from({ length: 45 }, (_, week) => sent(week + 1)),
              ...(calls
                ? [
                    {
                      business_id: 'b1',
                      created_at: start.created_at,
                      type: 'call_booked',
                    },
                  ]
                : []),
            ],
            businesses: customers ? [{ id: 'b1', status: 'customer' }] : [],
            now,
          });
          expect(bet.callDeadline).toBe(
            months(CALL_DEADLINE_MONTHS).toISOString(),
          );
          expect(bet.customerDeadline).toBe(
            months(CUSTOMER_DEADLINE_MONTHS).toISOString(),
          );
          expect(bet.alerts.includes('no_call')).toBe(
            calls === 0 && now >= months(3),
          );
          expect(bet.alerts.includes('no_customer')).toBe(
            customers === 0 && now >= months(6),
          );
        }
      }
    }
  });

  it('counts each business once per column, for every status × 0 to 60 businesses', () => {
    for (const status of BUSINESS_STATUSES) {
      for (let count = 0; count <= 60; count += 1) {
        const businesses = Array.from({ length: count }, (_, index) => ({
          id: `b${index}`,
          status,
        }));
        const activities = businesses.flatMap(({ id }) => [
          sent(0, id),
          sent(1, id),
          { business_id: id, created_at: start.created_at, type: 'replied' },
          { business_id: id, created_at: start.created_at, type: 'replied' },
          {
            business_id: id,
            created_at: start.created_at,
            type: 'call_booked',
          },
        ]);
        const bet = betCounters({
          activities,
          businesses,
          now: new Date(FIRST_MONDAY + 8 * DAY_MS),
        });
        expect([bet.contacted, bet.replies, bet.calls]).toEqual([
          count,
          count,
          count,
        ]);
        expect(bet.closedNoReply).toBe(status === 'no_reply' ? count : 0);
        expect(bet.customers).toBe(status === 'customer' ? count : 0);
        expect(bet.alerts.includes('no_reply_limit')).toBe(
          status === 'no_reply' && count >= NO_REPLY_LIMIT,
        );
      }
    }
  });

  it('shows nothing before the first message: no start, no deadline, no alert', () => {
    const bet = betCounters({
      activities: [],
      businesses: [{ id: 'b1', status: 'prospect' }],
      now: new Date(FIRST_MONDAY),
    });
    expect(bet).toMatchObject({
      alerts: [],
      callDeadline: null,
      customerDeadline: null,
      startedAt: null,
      weeksHeld: 0,
      weeksSkippedInARow: 0,
    });
  });

  it('files a message at 00:30 on a Paris Monday under that Monday', () => {
    // Sunday 23:30 UTC in winter is Monday 00:30 in Paris.
    const moment = new Date('2026-03-01T23:30:00Z');
    expect(weekOf(moment)).toBe(weekOf(new Date(FIRST_MONDAY)));
  });
});
