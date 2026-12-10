import fc from 'fast-check';
import { fontSizeFor } from './og-font-size';

describe('fontSizeFor (7119e353)', () => {
  // Proof: fontSizeFor is a step function of title.length with thresholds
  // 20 < 40 < 70 < 110 and values 80 > 64 > 52 > 42 > 34, so it is
  // non-increasing in length and bounded by [34, 80]. The property checks
  // it on random lengths and on every threshold boundary.
  it('7119e353: never grows with a longer title and stays within 34–80', () => {
    fc.assert(
      fc.property(fc.nat(400), fc.nat(400), (a, b) => {
        const [short, long] = a <= b ? [a, b] : [b, a];
        const small = fontSizeFor('x'.repeat(short));
        const big = fontSizeFor('x'.repeat(long));
        expect(big).toBeLessThanOrEqual(small);
        for (const size of [small, big]) {
          expect(size).toBeGreaterThanOrEqual(34);
          expect(size).toBeLessThanOrEqual(80);
        }
      }),
      {
        examples: [
          [20, 21],
          [40, 41],
          [70, 71],
          [110, 111],
          [0, 200],
        ],
      },
    );
  });
});
