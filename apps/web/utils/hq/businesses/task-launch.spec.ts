/** @jest-environment node */
import {
  type Db,
  heldTaskLaunch,
  releaseTaskLaunch,
  saveTaskLaunchSession,
  TASK_LAUNCH_HOLD_MS,
  takeTaskLaunch,
} from './repository';

/**
 * The two queries of a launch, answered from a script: each UPDATE says
 * whether it passed, each read gives the `launched_at` found then. The
 * real UPDATE was checked against PostgreSQL by hand (see the journal in
 * docs/hq/businesses-journal.md); this
 * covers what a database can't replay on demand.
 */
interface Row {
  launched_at: string;
  launch_session_url: string | null;
}

function scripted(script: {
  updates: (boolean | Error)[];
  /** A `launched_at`, or the whole row. */
  reads?: (string | Row | null | Error)[];
}) {
  const updates = [...script.updates];
  const reads = [...(script.reads ?? [])];
  const calls = { reads: 0, updates: 0 };
  const answer = <T>(value: T | Error, data: (value: T) => unknown) =>
    value instanceof Error
      ? { data: null, error: value }
      : { data: data(value), error: null };
  const db = {
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => {
            calls.reads += 1;
            return answer(reads.shift() ?? null, (value) =>
              typeof value === 'string'
                ? { launch_session_url: null, launched_at: value }
                : value,
            );
          },
        }),
      }),
      update: () => {
        const filtered = {
          eq: () => filtered,
          lte: () => filtered,
          select: async () => {
            calls.updates += 1;
            return answer(updates.shift() ?? false, (passed) =>
              passed ? [{ id: true }] : [],
            );
          },
          // `await db.from().update().eq().eq()`, without a select.
          then: (resolve: (value: unknown) => void) => {
            calls.updates += 1;
            const value = updates.shift() ?? false;
            resolve({ error: value instanceof Error ? value : null });
          },
        };
        return filtered;
      },
    }),
  } as unknown as Db;
  return { calls, db };
}

const NOW = new Date('2026-12-17T10:00:00.000Z');
const minutesAgo = (minutes: number) =>
  new Date(NOW.getTime() - minutes * 60_000).toISOString();

describe('takeTaskLaunch', () => {
  it('takes a free launch with one query', async () => {
    const { calls, db } = scripted({ updates: [true] });
    expect(await takeTaskLaunch(db, NOW)).toEqual({ taken: true });
    expect(calls).toEqual({ reads: 0, updates: 1 });
  });

  it('says how long ago the launch was taken and when it is free', async () => {
    const { db } = scripted({ reads: [minutesAgo(3.5)], updates: [false] });
    expect(await takeTaskLaunch(db, NOW)).toEqual({
      minutesAgo: 3,
      minutesLeft: 12,
      taken: false,
    });
  });

  it('never announces less than a minute to wait', async () => {
    const { db } = scripted({ reads: [minutesAgo(14.99)], updates: [false] });
    expect(await takeTaskLaunch(db, NOW)).toEqual({
      minutesAgo: 14,
      minutesLeft: 1,
      taken: false,
    });
  });

  it('tries again when the launch was given back in between', async () => {
    // Refused, then the other request gives its launch back before the read.
    const { calls, db } = scripted({
      reads: ['-infinity'],
      updates: [false, true],
    });
    expect(await takeTaskLaunch(db, NOW)).toEqual({ taken: true });
    expect(calls).toEqual({ reads: 1, updates: 2 });
  });

  it('gives numbers, never NaN, when it loses twice', async () => {
    const { calls, db } = scripted({
      reads: ['-infinity', '-infinity'],
      updates: [false, false],
    });
    const launch = await takeTaskLaunch(db, NOW);
    expect(launch).toEqual({ minutesAgo: 0, minutesLeft: 1, taken: false });
    expect(calls).toEqual({ reads: 2, updates: 2 });
  });

  it('retries a launch that expired in between', async () => {
    const expired = new Date(
      NOW.getTime() - TASK_LAUNCH_HOLD_MS - 1,
    ).toISOString();
    const { db } = scripted({ reads: [expired], updates: [false, true] });
    expect(await takeTaskLaunch(db, NOW)).toEqual({ taken: true });
  });

  it('counts a launch a few milliseconds ahead as taken just now', async () => {
    // The request that won read its clock after this one did.
    const ahead = new Date(NOW.getTime() + 5).toISOString();
    const { calls, db } = scripted({ reads: [ahead], updates: [false] });
    expect(await takeTaskLaunch(db, NOW)).toEqual({
      minutesAgo: 0,
      minutesLeft: 15,
      taken: false,
    });
    expect(calls).toEqual({ reads: 1, updates: 1 });
  });

  it('throws when the database refuses, so nothing is launched', async () => {
    const refused = new Error('column launched_at does not exist');
    await expect(
      takeTaskLaunch(scripted({ updates: [refused] }).db, NOW),
    ).rejects.toBe(refused);
    await expect(
      takeTaskLaunch(scripted({ reads: [refused], updates: [false] }).db, NOW),
    ).rejects.toBe(refused);
  });
});

describe('releaseTaskLaunch', () => {
  it('says whether the launch was given back', async () => {
    const logged = jest
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);
    expect(await releaseTaskLaunch(scripted({ updates: [true] }).db, NOW)).toBe(
      true,
    );
    expect(
      await releaseTaskLaunch(
        scripted({ updates: [new Error('database down')] }).db,
        NOW,
      ),
    ).toBe(false);
    expect(logged).toHaveBeenCalledTimes(1);
    logged.mockRestore();
  });
});

describe('saveTaskLaunchSession', () => {
  it('says whether the page of the run was saved', async () => {
    const logged = jest
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);
    const url = 'https://claude.ai/code/session_1';
    expect(
      await saveTaskLaunchSession(scripted({ updates: [true] }).db, NOW, url),
    ).toBe(true);
    // No row had that launch date: nothing was written.
    expect(
      await saveTaskLaunchSession(scripted({ updates: [false] }).db, NOW, url),
    ).toBe(false);
    expect(
      await saveTaskLaunchSession(
        scripted({ updates: [new Error('database down')] }).db,
        NOW,
        url,
      ),
    ).toBe(false);
    logged.mockRestore();
  });
});

describe('heldTaskLaunch', () => {
  const url = 'https://claude.ai/code/session_1';
  const running = (row: Row | null | Error) =>
    heldTaskLaunch(scripted({ reads: [row], updates: [] }).db, NOW);

  it('gives the launch of the last 15 minutes and when the next is free', async () => {
    expect(
      await running({ launch_session_url: url, launched_at: minutesAgo(4) }),
    ).toEqual({
      freeAt: new Date('2026-12-17T10:11:00.000Z'),
      launchedAt: new Date('2026-12-17T09:56:00.000Z'),
      sessionUrl: url,
    });
  });

  it('gives it without a page to follow too: a run may exist', async () => {
    expect(
      await running({ launch_session_url: null, launched_at: minutesAgo(4) }),
    ).toEqual({
      freeAt: new Date('2026-12-17T10:11:00.000Z'),
      launchedAt: new Date('2026-12-17T09:56:00.000Z'),
      sessionUrl: null,
    });
  });

  it('is null after 15 minutes, or at rest', async () => {
    expect(
      await running({ launch_session_url: url, launched_at: minutesAgo(15) }),
    ).toBeNull();
    expect(
      await running({ launch_session_url: url, launched_at: '-infinity' }),
    ).toBeNull();
    expect(await running(null)).toBeNull();
  });

  it('is null, and does not throw, when the database refuses', async () => {
    const logged = jest
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);
    expect(
      await running(new Error('column launch_session_url does not exist')),
    ).toBeNull();
    expect(logged).toHaveBeenCalledTimes(1);
    logged.mockRestore();
  });
});
