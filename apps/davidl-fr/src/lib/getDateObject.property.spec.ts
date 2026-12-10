import fc from 'fast-check';
import { designDetailsPosts } from '~/data';
import { getDateObject } from './getDateObject';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

// Simulates a fixed UTC offset (in hours) by redirecting the local Date
// getters to the UTC getters of the shifted instant. Jest does not honour a
// runtime TZ change, and whole-day dates need no DST handling.
const getters = ['FullYear', 'Month', 'Date', 'Hours', 'Minutes'] as const;
const withOffset = (hours: number, run: () => void) => {
  const spies = getters.map((g) =>
    jest.spyOn(Date.prototype, `get${g}`).mockImplementation(function (
      this: Date,
    ) {
      const shifted = new Date(this.getTime() + hours * 3_600_000);
      return (shifted as any)[`getUTC${g}`]();
    }),
  );
  try {
    run();
  } finally {
    spies.forEach((s) => s.mockRestore());
  }
};

describe('getDateObject: implicit invariants', () => {
  // Proven for every valid date: hour is 12 when getHours() is 0, else
  // getHours() - 12 when > 12, else getHours(), so hour is in 1..12 and
  // (hour % 12) + (pm ? 12 : 0) recovers getHours() (ampm is 'pm' iff
  // getHours() >= 12). minute is zero-padded to two digits for 0..59.
  it('12-hour clock fields encode the local time exactly', () => {
    fc.assert(
      fc.property(
        fc.date({
          noInvalidDate: true,
          min: new Date(0),
          max: new Date('2100-01-01'),
        }),
        (d) => {
          const o = getDateObject(d.toISOString());
          expect(o.hour).toBeGreaterThanOrEqual(1);
          expect(o.hour).toBeLessThanOrEqual(12);
          expect((o.hour % 12) + (o.ampm === 'pm' ? 12 : 0)).toBe(d.getHours());
          expect(o.minute).toMatch(/^\d{2}$/);
          expect(Number(o.minute)).toBe(d.getMinutes());
          expect(o.month).toBe(MONTHS[d.getMonth()]);
          expect([o.year, o.day]).toEqual([d.getFullYear(), d.getDate()]);
        },
      ),
      {
        examples: [[new Date(2026, 0, 1, 0, 5)], [new Date(2026, 0, 1, 12, 0)]],
      },
    );
  });

  // Exhaustive over the static data: every design post has a unique slug
  // (pages/mobile/[slug].tsx finds the post by slug) and a YYYY-MM-DD createdAt
  // that getDateObject turns into a real month name.
  it('design posts have unique slugs and parseable dates', () => {
    const slugs = designDetailsPosts.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    designDetailsPosts.forEach((p) => {
      expect(p.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(MONTHS).toContain(getDateObject(p.createdAt).month);
    });
  });

  // Positive control for the it.failing test below: the simulation must match
  // what a real zone does (checked with `TZ=America/Los_Angeles node`:
  // new Date('2020-02-11') has getDate() 10 and getHours() 16), and must leave
  // dates intact for zones east of UTC, so that the failure below comes from
  // getDateObject and not from a broken simulation.
  it('timezone simulation matches a real UTC-8 zone and keeps eastern zones intact', () => {
    withOffset(-8, () => {
      const d = new Date('2020-02-11');
      expect([d.getDate(), d.getHours()]).toEqual([10, 16]);
      expect(getDateObject('2020-02-11')).toMatchObject({
        day: 10,
        hour: 4,
        ampm: 'pm',
      });
    });
    fc.assert(
      fc.property(
        fc.constantFrom(...designDetailsPosts.map((p) => p.createdAt)),
        fc.integer({ min: 0, max: 14 }),
        (createdAt, offset) => {
          withOffset(offset, () => {
            expect(getDateObject(createdAt).day).toBe(
              Number(createdAt.slice(8, 10)),
            );
          });
        },
      ),
    );
  });

  // COUNTEREXAMPLE: createdAt '2020-02-11' in a UTC-8 zone (America/Los_Angeles)
  // gives day 10 (observed) instead of 11 (expected). Date-only ISO strings
  // parse as UTC midnight but getDateObject reads local getters, so visitors
  // west of UTC see every design post one day early (and a hydration mismatch
  // with the UTC-built static page). Reproduced outside Jest with
  // `TZ=America/Los_Angeles node -e "new Date('2020-02-11').getDate()"` -> 10.
  it.failing(
    'shows the calendar date written in createdAt, in any timezone',
    () => {
      fc.assert(
        fc.property(
          fc.constantFrom(...designDetailsPosts.map((p) => p.createdAt)),
          fc.constantFrom(0, -8, 1, 13),
          (createdAt, offset) => {
            withOffset(offset, () => {
              expect(getDateObject(createdAt).day).toBe(
                Number(createdAt.slice(8, 10)),
              );
            });
          },
        ),
        { examples: [['2020-02-11', -8]] },
      );
    },
  );
});
