import fc from 'fast-check';
import {
  DUO_ANSWERS,
  DUO_ZONES,
  effortFor,
  encodeZones,
  IPHONE_DUO_READINESS,
  twoPaneDays,
} from './iphone-duo';

const questions = Object.entries(DUO_ANSWERS);
/** The page accepts 5 to 120 screens; test a wider range. */
const screens = fc.integer({ max: 500, min: 0 });

describe('DUO_ANSWERS order (9c47b00c)', () => {
  // The bug: answers were listed best first, so questions did not read
  // No → Yes and the order changed from one question to the next.
  it.each(questions)(
    '9c47b00c: %s lists answers worst first: penalties never increase, the last answer is free',
    (_id, { answers }) => {
      fc.assert(
        fc.property(screens, (n) => {
          for (let i = 1; i < answers.length; i += 1) {
            expect(answers[i].penalty).toBeLessThanOrEqual(
              answers[i - 1].penalty,
            );
          }
          const last = answers[answers.length - 1];
          expect(last.penalty).toBe(0);
          expect(last.days(n)).toBe(0);
          // Worst first: the first answer is the one that costs points.
          expect(answers[0].penalty).toBeGreaterThan(0);
        }),
        { examples: [[5], [120]] },
      );
    },
  );
});

describe('iPhone Duo data invariants', () => {
  const checks = IPHONE_DUO_READINESS.categories.flatMap((c) => c.checks);

  // Proof: exhaustive over the static data. Every check the page renders
  // looks up DUO_ANSWERS[check.id].answers[index]; a missing id would throw
  // on the page, an extra entry would be dead copy.
  it('every Check has exactly one DUO_ANSWERS entry, and every entry is a Check', () => {
    expect(new Set(checks.map((c) => c.id)).size).toBe(checks.length);
    expect(checks.map((c) => c.id).sort()).toEqual(
      Object.keys(DUO_ANSWERS).sort(),
    );
  });

  // Proof: exhaustive. The page scores 100 − Σ penalties and each zone's
  // lost points must stay within [0, weight] or reportDetails drops the
  // line. Because answers are worst first (above), the worst case of a
  // zone is the sum of its first answers' penalties; it equals the weight,
  // so the zones' weights (which add to 100) bound the score to [0, 100]
  // with no clamping needed.
  it('the worst answers of each category add up to its weight, and the weights to 100', () => {
    const total = Object.values(DUO_ZONES).reduce((s, z) => s + z.weight, 0);
    expect(total).toBe(100);
    for (const category of IPHONE_DUO_READINESS.categories) {
      const worst = category.checks.reduce(
        (sum, check) => sum + DUO_ANSWERS[check.id].answers[0].penalty,
        0,
      );
      expect(worst).toBe(DUO_ZONES[category.key].weight);
    }
  });

  // Proof: each `days` is perScreen(r) = n·r with r ≥ 0 or fixed(d) with
  // d ≥ 0 (checked on the data at n = 0 and n = 1 below), so it is affine
  // with a non-negative slope: non-negative and non-decreasing in n.
  it('effort is never negative and never decreases with more screens', () => {
    fc.assert(
      fc.property(screens, screens, (a, b) => {
        const [lo, hi] = a <= b ? [a, b] : [b, a];
        for (const [, { answers }] of questions) {
          for (const answer of answers) {
            expect(answer.days(lo)).toBeGreaterThanOrEqual(0);
            expect(answer.days(hi)).toBeGreaterThanOrEqual(answer.days(lo));
          }
        }
        expect(twoPaneDays(hi)).toBeGreaterThanOrEqual(twoPaneDays(lo));
      }),
    );
  });

  // Proof: costLow = d·550 ≤ d·750 = costHigh for d ≥ 0, and weeks is d
  // divided by positive numbers (max(1, devs) ≥ 1, 3.5).
  it('effortFor: costLow ≤ costHigh, weeks ≥ 0, more devs never means more weeks', () => {
    fc.assert(
      fc.property(
        fc.integer({ max: 2000, min: 0 }),
        fc.integer({ max: 12, min: -3 }),
        (days, devs) => {
          const e = effortFor(days, devs);
          expect(e.costLow).toBeLessThanOrEqual(e.costHigh);
          expect(e.weeks).toBeGreaterThanOrEqual(0);
          expect(effortFor(days, devs + 1).weeks).toBeLessThanOrEqual(e.weeks);
        },
      ),
    );
  });

  // Proof: encodeZones joins `key:points` with ','; keys of DUO_ZONES
  // contain neither ':' nor ',', and integers print without them, so
  // splitting on ',' then ':' (what reportDetails does) gives back the map.
  it('encodeZones round-trips through the split reportDetails does', () => {
    fc.assert(
      fc.property(
        fc.record(
          Object.fromEntries(
            Object.keys(DUO_ZONES).map((k) => [k, fc.nat(100)]),
          ) as Record<string, fc.Arbitrary<number>>,
        ),
        (lost) => {
          const decoded = Object.fromEntries(
            encodeZones(lost)
              .split(',')
              .map((pair) => {
                const [key, points] = pair.split(':');
                return [key, Number(points)];
              }),
          );
          expect(decoded).toEqual(lost);
        },
      ),
    );
  });
});
