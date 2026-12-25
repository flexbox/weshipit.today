/** @jest-environment node */
import fc from 'fast-check';
import {
  heldTaskLaunch,
  releaseTaskLaunch,
  saveTaskLaunchSession,
  TASK_LAUNCH_HOLD_MS,
  takeTaskLaunch,
} from './repository';
import { FakeDb } from './testing/fake-db';

// Exhaustive loops take seconds, and more when every project runs at once:
// the default of 5 s per test and per hook is too tight for them.
jest.setTimeout(60_000);

/**
 * The lock on "Lancer la veille", run against the in-memory tables: the
 * real `launched_at` column, with its '-infinity' default.
 *
 * Not covered here, and proved from the code instead (docs/invariants.md):
 * two requests at the same instant. `takeTaskLaunch` is one UPDATE with its
 * condition in the WHERE (repository.ts:1327-1332), and PostgreSQL checks
 * that condition again on the row once the first writer has committed.
 */
const T0 = Date.parse('2026-03-02T09:00:00.000Z');
const HOLD = TASK_LAUNCH_HOLD_MS;
const at = (ms: number) => new Date(T0 + ms);

async function taken(elapsed: number) {
  const db = new FakeDb();
  expect(await takeTaskLaunch(db.client, at(0))).toEqual({ taken: true });
  return { answer: await takeTaskLaunch(db.client, at(elapsed)), db };
}

describe('a second launch, for every second of 20 minutes and every millisecond around the 15th', () => {
  const moments = [
    ...Array.from({ length: 20 * 60 + 1 }, (_, seconds) => seconds * 1000),
    ...Array.from({ length: 3001 }, (_, ms) => HOLD - 1500 + ms),
  ];

  it('is refused for 15 minutes, with a wait that adds up, and passes after', async () => {
    for (const elapsed of moments) {
      if (elapsed === HOLD) continue; // The millisecond below.
      const { answer, db } = await taken(elapsed);
      expect(answer.taken).toBe(elapsed > HOLD);
      const held = await heldTaskLaunch(db.client, at(elapsed));
      // The screen and the button agree on who holds the launch.
      expect(held?.launchedAt.getTime()).toBe(answer.taken ? T0 + elapsed : T0);
      expect(held?.freeAt.getTime()).toBe(
        (held?.launchedAt.getTime() ?? 0) + HOLD,
      );
      if (answer.taken) continue;
      expect(answer.minutesAgo).toBe(Math.floor(elapsed / 60_000));
      expect(answer.minutesLeft).toBe(
        Math.max(1, Math.ceil((HOLD - elapsed) / 60_000)),
      );
      expect(answer.minutesLeft).toBeGreaterThanOrEqual(1);
      expect(answer.minutesLeft).toBeLessThanOrEqual(15);
    }
  });

  /**
   * REFUTED, for one millisecond: "the button and the screen agree". Taking
   * asks for a launch strictly older than 15 minutes (repository.ts:1331,
   * `lt`); holding asks for one strictly younger (:1309, `<`). At 15 minutes
   * exactly neither is true: the launch is refused, the screen shows none,
   * and the message says someone else launched it just now.
   * Theoretical: one millisecond in 15 minutes, and the next click passes.
   */
  it.failing(
    'is refused only while the screen shows a launch, at 15 minutes to the millisecond',
    async () => {
      const { answer, db } = await taken(HOLD);
      const held = await heldTaskLaunch(db.client, at(HOLD));
      expect(answer.taken || held !== null).toBe(true);
    },
  );

  it('at 15 minutes exactly: refused, shown as free, "launched just now" (current behaviour)', async () => {
    const { answer, db } = await taken(HOLD);
    expect(answer).toEqual({ minutesAgo: 0, minutesLeft: 1, taken: false });
    expect(await heldTaskLaunch(db.client, at(HOLD))).toBeNull();
  });

  it('counts a launch dated slightly ahead of the clock as "just now"', async () => {
    for (const ahead of [1, 50, 999, 60_000]) {
      const { answer, db } = await taken(-ahead);
      expect(answer).toEqual({ minutesAgo: 0, minutesLeft: 15, taken: false });
      expect(
        (await heldTaskLaunch(db.client, at(-ahead)))?.launchedAt.getTime(),
      ).toBe(T0);
    }
  });
});

type Step =
  | { type: 'wait'; ms: number }
  | { type: 'take' }
  | { type: 'release'; which: number }
  | { type: 'link'; which: number };

const steps = fc.array(
  fc.oneof(
    { arbitrary: fc.constant<Step>({ type: 'take' }), weight: 4 },
    {
      arbitrary: fc
        .constantFrom(0, 1, 999, 60_000, HOLD - 1, HOLD, HOLD + 1, 2 * HOLD)
        .map((ms): Step => ({ ms, type: 'wait' })),
      weight: 4,
    },
    {
      arbitrary: fc.nat(3).map((which): Step => ({ type: 'release', which })),
      weight: 2,
    },
    {
      arbitrary: fc.nat(3).map((which): Step => ({ type: 'link', which })),
      weight: 2,
    },
  ),
  { maxLength: 30, size: 'max' },
);

describe('any sequence of clicks, releases and waits (500 sequences)', () => {
  it('never lets two launches run within 15 minutes, and only the holder releases or links', async () => {
    await fc.assert(
      fc.asyncProperty(steps, async (list) => {
        const db = new FakeDb();
        let now = 0;
        /** Launch times, latest last; `holder` is the one that still holds. */
        const launches: number[] = [];
        let holder: number | null = null;
        let link: string | null = null;

        for (const step of list) {
          if (step.type === 'wait') now += step.ms;
          else if (step.type === 'take') {
            const answer = await takeTaskLaunch(db.client, at(now));
            const free = holder === null || now - holder > HOLD;
            // The one millisecond above is refused though free: allowed here.
            if (answer.taken && !free) return false;
            if (!answer.taken && free && now - (holder ?? -Infinity) !== HOLD)
              return false;
            if (answer.taken) {
              launches.push(now);
              holder = now;
              link = null;
            }
          } else {
            // The last launches, the current holder included when there is one.
            const target = launches[launches.length - 1 - step.which];
            if (target === undefined) continue;
            if (step.type === 'release') {
              if (!(await releaseTaskLaunch(db.client, at(target))))
                return false;
              if (target === holder) {
                holder = null;
                // Known: the link of a released launch stays in the table.
              }
            } else {
              const saved = await saveTaskLaunchSession(
                db.client,
                at(target),
                `https://claude.ai/run/${target}`,
              );
              if (saved !== (target === holder)) return false;
              if (saved) link = `https://claude.ai/run/${target}`;
            }
          }

          const held = await heldTaskLaunch(db.client, at(now));
          const expected =
            holder !== null && now - holder < HOLD ? holder : null;
          if (
            (held?.launchedAt.getTime() ?? null) !==
            (expected === null ? null : T0 + expected)
          )
            return false;
          if (held && held.sessionUrl !== link) return false;
        }
        return true;
      }),
      { numRuns: 500, seed: 20261225 },
    );
  });
});
