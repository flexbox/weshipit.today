import fc from 'fast-check';
import { allWorkshops } from '~/pages/api/workshop';
import { ChallengeRecord } from '~/types/workshop';
import {
  countDoneChallenges,
  formatWorshopToDone,
  isCurriculumChallenge,
} from './formatWorshopToDone';
import { countChallenges } from '~/pages/api/workshop';

const realPairs = allWorkshops.flatMap((w) =>
  w.challenges.map((c) => ({ module: w.id, exercise: c.exercice })),
);

// Records mixing real curriculum pairs, legacy/unknown modules and duplicates.
const record: fc.Arbitrary<ChallengeRecord> = fc
  .oneof(
    fc.constantFrom(...realPairs),
    fc.record({
      module: fc.oneof(
        fc.constantFrom('react-navigation', 'github-101', 'expo'),
        fc.constantFrom(...allWorkshops.map((w) => w.id)),
        fc.string({ maxLength: 6 }),
      ),
      exercise: fc.integer({ min: -1, max: 9 }),
    }),
  )
  .map((p) => ({ ...p, created_at: '2026-01-01T00:00:00.000Z' }));
const records = fc.array(record, { maxLength: 40 });

describe('formatWorshopToDone: implicit invariants', () => {
  // Proven: the function maps workshops and challenges 1:1 with spread copies,
  // only overriding `status`, set to 'done' exactly when `records.find` finds a
  // record with the same module and exercise.
  it('keeps the curriculum shape and marks done exactly the recorded challenges', () => {
    fc.assert(
      fc.property(records, (rs) => {
        const out = formatWorshopToDone(allWorkshops, rs);
        expect(out.map((w) => w.id)).toEqual(allWorkshops.map((w) => w.id));
        out.forEach((w, i) => {
          const src = allWorkshops[i];
          expect(w.challenges.map(({ status, ...c }) => c)).toEqual(
            src.challenges.map(({ status, ...c }) => c),
          );
          w.challenges.forEach((c) => {
            const recorded = rs.some(
              (r) => r.module === w.id && r.exercise === c.exercice,
            );
            expect(c.status).toBe(recorded ? 'done' : 'todo');
          });
        });
      }),
    );
  });

  // Proven: status only depends on the existence of a matching record
  // (`find(...) !== undefined`), which does not depend on record order.
  it('does not depend on the order of records', () => {
    fc.assert(
      fc.property(
        records.chain((rs) =>
          fc.tuple(
            fc.constant(rs),
            fc.shuffledSubarray(rs, {
              minLength: rs.length,
              maxLength: rs.length,
            }),
          ),
        ),
        ([rs, shuffled]) => {
          expect(formatWorshopToDone(allWorkshops, shuffled)).toEqual(
            formatWorshopToDone(allWorkshops, rs),
          );
        },
      ),
    );
  });

  // Proven given the data checks in findNextChallenge.property.spec.ts
  // (workshop ids unique, exercise numbers unique within a workshop): each
  // counted challenge is a distinct curriculum pair, done iff some record
  // matches it, so the count equals the number of distinct recorded pairs that
  // isCurriculumChallenge accepts. Bounds and monotonicity follow.
  it('counts distinct recorded curriculum challenges, bounded by countChallenges and monotone', () => {
    const total = countChallenges(allWorkshops);
    fc.assert(
      fc.property(records, records, (rs, more) => {
        const distinct = new Set(
          rs
            .filter((r) =>
              isCurriculumChallenge(allWorkshops, r.module, r.exercise),
            )
            .map((r) => `${r.module}#${r.exercise}`),
        );
        const done = countDoneChallenges(allWorkshops, rs);
        expect(done).toBe(distinct.size);
        expect(done).toBeGreaterThanOrEqual(0);
        expect(done).toBeLessThanOrEqual(total);
        expect(
          countDoneChallenges(allWorkshops, [...rs, ...more]),
        ).toBeGreaterThanOrEqual(done);
      }),
    );
    // Every curriculum challenge done reaches exactly the advertised total.
    expect(
      countDoneChallenges(
        allWorkshops,
        realPairs.map((p) => ({ ...p, created_at: '' })),
      ),
    ).toBe(total);
  });
});
