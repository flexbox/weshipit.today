import fc from 'fast-check';
import { findCount, parseCompactCount, parseManualCount } from './metrics';

const count = fc.integer({ max: 2_147_483_647, min: 0 });
const group = (n: number, sep: string) =>
  String(n).replace(/\B(?=(\d{3})+(?!\d))/g, sep);

describe('parseManualCount', () => {
  // Proof: the regex accepts plain digits or groups of exactly three after
  // a 1–3 digit head, with one separator kind per gap; removing non-digits
  // gives back the digits of n, and n ≤ 2^31−1 passes the range check.
  it('reads back any count written plain or grouped by space, dot, comma or nbsp', () => {
    fc.assert(
      fc.property(
        count,
        fc.constantFrom('', ' ', '.', ',', ' ', ' '),
        (n, sep) => {
          expect(parseManualCount(` ${group(n, sep)} `)).toBe(n);
        },
      ),
    );
  });

  // Proof: a decimal like "1,5" has a 1-digit group after the separator,
  // which the regex refuses; any value above 2^31−1 is refused by the
  // range check. Output, when not null, is a safe non-negative integer.
  it('never returns a non-integer, a negative or an out-of-range number', () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 20 }), (s) => {
        const v = parseManualCount(s);
        if (v !== null) {
          expect(Number.isSafeInteger(v)).toBe(true);
          expect(v).toBeGreaterThanOrEqual(0);
          expect(v).toBeLessThanOrEqual(2_147_483_647);
        }
      }),
      { examples: [['1,5'], ['1.5K'], ['']] },
    );
  });
});

describe('parseCompactCount', () => {
  it('reads plain and thousands-grouped counts exactly', () => {
    fc.assert(
      fc.property(count, fc.constantFrom('', ',', '.'), (n, sep) => {
        expect(parseCompactCount(group(n, sep))).toBe(n);
      }),
    );
  });

  // Proof: with a K/M suffix, the first ',' becomes '.', Number parses the
  // decimal, and the result is rounded after multiplying, so `x.yzK` gives
  // round(x.yz·1000); the same with ',' as the decimal mark.
  it('reads K and M suffixes with a dot or comma decimal', () => {
    fc.assert(
      fc.property(
        fc.integer({ max: 999_99, min: 0 }),
        fc.constantFrom('K', 'k', 'M', 'm'),
        fc.constantFrom('.', ','),
        (hundredths, suffix, mark) => {
          const text = `${Math.floor(hundredths / 100)}${mark}${String(hundredths % 100).padStart(2, '0')}${suffix}`;
          const multiplier = suffix.toLowerCase() === 'k' ? 1e3 : 1e6;
          expect(parseCompactCount(text)).toBe(
            Math.round((hundredths / 100) * multiplier),
          );
        },
      ),
      {
        examples: [
          [113, 'K', '.'],
          [120, 'M', '.'],
        ],
      },
    );
  });

  it('findCount marks a count exact exactly when it has no K/M suffix', () => {
    fc.assert(
      fc.property(count, fc.boolean(), (n, compact) => {
        const raw = compact ? `${(n / 1000).toFixed(1)}K` : String(n);
        const result = findCount(
          `<b>${raw} followers</b>`,
          /<b>([^<]*) followers/,
        );
        expect(result.ok).toBe(true);
        if (result.ok) expect(result.exact).toBe(!compact);
      }),
    );
  });
});
