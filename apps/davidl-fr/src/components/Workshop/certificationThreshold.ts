/** Share of the curriculum (in %) a student must strictly exceed to unlock the certification. */
export const CERTIFICATION_PERCENT = 80;

/** Progress in percent, as shown in the certification bar. */
export const certificationProgress = (done: number, total: number) =>
  (done * 100) / total;

/** Unlock check: strictly more than 80% of the challenges done. */
export const isCertificationUnlocked = (done: number, total: number) =>
  certificationProgress(done, total) > CERTIFICATION_PERCENT;

/**
 * Smallest number of challenges that unlocks the certification, shown in the
 * locked copy. Must agree with `isCertificationUnlocked`.
 */
export const challengesToUnlockCertification = (total: number) =>
  Math.floor(total * 0.8) + 1;
