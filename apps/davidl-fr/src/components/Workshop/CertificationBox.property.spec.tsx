import { render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { light } from '~/components/Theme';
import fc from 'fast-check';
import React from 'react';
import { allWorkshops, countChallenges } from '~/pages/api/workshop';
import { CertificationBox } from './CertificationBox';
import {
  challengesToUnlockCertification,
  isCertificationUnlocked,
} from './certificationThreshold';

describe('certification threshold', () => {
  // f69d180a: the locked copy must name a count that agrees with the unlock check.
  //
  // Why it holds for every n in [1, 2^40]: the double nearest 0.8 is slightly
  // above 0.8, so the exact product n * 0.8(double) is >= 0.8n. If 0.8n is an
  // integer k, round-to-nearest cannot go below the representable k; if not,
  // 0.8n is at least 0.2 away from the next integer, far more than the
  // rounding error (< 2^-12 for n <= 2^40). So floor(n * 0.8) = floor(0.8n)
  // exactly, and m = floor(0.8n) + 1 > 0.8n. Then 100m - 80n is a positive
  // integer, so the exact m*100/n exceeds 80 by at least 1/n, far more than
  // half an ulp of 80 (~7e-15), and the correctly rounded division stays > 80.
  // And 100(m-1) <= 80n, so the correctly rounded (m-1)*100/n is <= 80.
  it('f69d180a: m = challengesToUnlockCertification(n) is the smallest count that unlocks', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 1_000_000_000 }), (n) => {
        const m = challengesToUnlockCertification(n);
        expect(isCertificationUnlocked(m, n)).toBe(true);
        expect(isCertificationUnlocked(m - 1, n)).toBe(false);
      }),
      // n = 5 and n = 10: 0.8n is an integer, where Math.ceil(0.8n) disagrees.
      // n = 22: the real curriculum size.
      { examples: [[5], [10], [22], [1]] },
    );
  });

  // Unlocking is monotone in the number of challenges done: it is `done > 0.8n`.
  it('f69d180a: unlock is monotone and flips exactly at the advertised count', () => {
    fc.assert(
      fc.property(
        fc
          .integer({ min: 1, max: 500 })
          .chain((n) =>
            fc.tuple(fc.constant(n), fc.integer({ min: 0, max: n })),
          ),
        ([n, done]) => {
          expect(isCertificationUnlocked(done, n)).toBe(
            done >= challengesToUnlockCertification(n),
          );
        },
      ),
    );
  });

  // The rendered component shows the unlock link iff the copy's count is reached,
  // and otherwise names that same count.
  it('f69d180a: CertificationBox copy agrees with what it unlocks, for every progress value', () => {
    const total = countChallenges(allWorkshops);
    const needed = challengesToUnlockCertification(total);
    fc.assert(
      fc.property(fc.integer({ min: 0, max: total }), (done) => {
        const { unmount } = render(
          <ThemeProvider theme={light}>
            <CertificationBox workshopsDone={done} />
          </ThemeProvider>,
        );
        const unlocked = screen.queryByText(/add your certification/i) !== null;
        expect(unlocked).toBe(done >= needed);
        if (!unlocked) {
          expect(
            screen.getByText(
              `Complete at least ${needed} of ${total} challenges to unlock your certification.`,
            ),
          ).toBeInTheDocument();
        }
        unmount();
      }),
      { examples: [[needed - 1], [needed], [0]] },
    );
  });
});
