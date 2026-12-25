/** @jest-environment node */
import fc from 'fast-check';
import type { NextApiRequest, NextApiResponse } from 'next';

const mockTake = jest.fn();
const mockRelease = jest.fn();
const mockSaveSession = jest.fn();
const mockFire = jest.fn();
const mockReminder = jest.fn();

jest.mock('../require-owner', () => ({ getOwner: async () => ({}) }));
jest.mock('../supabase', () => ({ getHqAdmin: () => ({}) }));
jest.mock('../shipmail', () => ({ getShipmail: () => null }));
jest.mock('./repository', () => ({
  ...jest.requireActual('./repository'),
  releaseTaskLaunch: (...args: unknown[]) => mockRelease(...args),
  saveTaskLaunchSession: (...args: unknown[]) => mockSaveSession(...args),
  takeTaskLaunch: (...args: unknown[]) => mockTake(...args),
}));
jest.mock('./monday-task', () => ({
  ...jest.requireActual('./monday-task'),
  fireMondayTask: () => mockFire(),
  mondayTaskConfigured: () => true,
}));
jest.mock('./reminder-runner', () => ({
  ...jest.requireActual('./reminder-runner'),
  sendMondayReminder: (...args: unknown[]) => mockReminder(...args),
}));

// eslint-disable-next-line import/first
import handler from '../../../pages/api/hq/businesses/act';
// eslint-disable-next-line import/first
import { MONDAY_TASK_FAILURES, type MondayTaskFailure } from './monday-task';
// eslint-disable-next-line import/first
import { SlackRefusedError } from './reminder-runner';

/** Posts a form to the route and gives back where it redirects. */
async function post(body: Record<string, unknown>) {
  const redirect = jest.fn();
  const res = { redirect } as unknown as NextApiResponse;
  await handler(
    {
      body,
      headers: { host: 'hq.example.com' },
      method: 'POST',
    } as unknown as NextApiRequest,
    res,
  );
  expect(redirect).toHaveBeenCalledTimes(1);
  const [status, location] = redirect.mock.calls[0] as [number, string];
  expect(status).toBe(303);
  return { location, url: new URL(location, 'http://hq') };
}

let logged: jest.SpyInstance;
beforeEach(() => {
  logged = jest.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterEach(() => logged.mockRestore());

function reset() {
  for (const mock of [
    mockTake,
    mockRelease,
    mockSaveSession,
    mockFire,
    mockReminder,
  ]) {
    mock.mockReset();
  }
}

const returnTo = fc.oneof(
  fc.constant(undefined),
  fc.constantFrom('/hq/businesses', '/hq/businesses?notice=old&error=old'),
  fc.uuid().map((id) => `/hq/businesses/${id}`),
  // Anything else a form field can carry.
  fc.string(),
  fc.webUrl(),
);

/** A page of a run, as Claude answers it, or anything else in that field. */
const sessionUrl = fc.oneof(
  fc
    .stringMatching(/^[A-Za-z0-9_]{1,24}$/)
    .map((id) => `https://claude.ai/code/session_${id}`),
  fc.webUrl({ withFragments: true, withQueryParameters: true }),
  fc.string({ minLength: 1 }),
);

describe('run_search answers without the page of the run (7643424b)', () => {
  it('7643424b: whatever page Claude gives, the redirect stays in HQ and its address never carries that page; it is saved with the launch instead', async () => {
    await fc.assert(
      fc.asyncProperty(sessionUrl, returnTo, async (pageOfRun, back) => {
        reset();
        mockTake.mockResolvedValue({ taken: true });
        mockFire.mockResolvedValue({ ok: true, sessionUrl: pageOfRun });
        mockSaveSession.mockResolvedValue(true);

        const { location, url } = await post({
          intent: 'run_search',
          returnTo: back,
        });

        expect(url.pathname).toMatch(/^\/hq\/businesses(\/|$)/);
        expect(url.searchParams.has('link')).toBe(false);
        for (const value of url.searchParams.values()) {
          expect(value).not.toContain(pageOfRun);
        }
        if (pageOfRun.length > 3) {
          expect(location).not.toContain(pageOfRun);
          expect(location).not.toContain(encodeURIComponent(pageOfRun));
        }
        // Saved for the launch this request took, at the same instant.
        expect(mockSaveSession).toHaveBeenCalledTimes(1);
        const [, takenAt] = mockTake.mock.calls[0];
        expect(mockSaveSession.mock.calls[0].slice(1)).toEqual([
          takenAt,
          pageOfRun,
        ]);
      }),
      {
        examples: [
          // The bug: ?link=https://claude.ai/… sent to the analytics.
          ['https://claude.ai/code/session_01ABC', '/hq/businesses'],
        ],
        numRuns: 60,
      },
    );
  });
});

const refusal = fc.record({
  minutesAgo: fc.integer({ max: 14, min: 0 }),
  minutesLeft: fc.integer({ max: 15, min: 1 }),
  taken: fc.constant(false as const),
});
const failure = fc.constantFrom<MondayTaskFailure>(
  'not_configured',
  'not_found',
  'rate_limited',
  'refused',
  'unauthorized',
  'unconfirmed',
);
const claudeAnswer = fc.oneof(
  sessionUrl.map((url) => ({ ok: true as const, sessionUrl: url })),
  fc.constant({ ok: true as const, sessionUrl: null }),
  failure.map((reason) => ({ ok: false as const, reason })),
);

describe('run_search takes the launch first (0dc67ad0, ae5e3049)', () => {
  it('0dc67ad0: Claude is only called by the request that took the launch; every other click is told how long to wait', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.oneof(
          fc.constant({ taken: true as const }),
          refusal,
          fc.constant(new Error('column launched_at does not exist')),
        ),
        claudeAnswer,
        async (launch, answer) => {
          reset();
          if (launch instanceof Error) mockTake.mockRejectedValue(launch);
          else mockTake.mockResolvedValue(launch);
          mockFire.mockResolvedValue(answer);
          mockRelease.mockResolvedValue(true);
          mockSaveSession.mockResolvedValue(true);

          const { url } = await post({ intent: 'run_search' });
          const taken = !(launch instanceof Error) && launch.taken;

          expect(mockFire).toHaveBeenCalledTimes(taken ? 1 : 0);
          if (taken) return;
          const error = url.searchParams.get('error') ?? '';
          expect(error).not.toBe('');
          expect(error).not.toMatch(/NaN|undefined/);
          if (!(launch instanceof Error) && !launch.taken) {
            expect(error).toContain(`dans ${launch.minutesLeft} min`);
            expect(mockRelease).not.toHaveBeenCalled();
          }
        },
      ),
      { numRuns: 60 },
    );
  });

  it('0dc67ad0, ae5e3049: a clear no from Claude gives back the launch this request took; no answer keeps it; a launch that can’t be given back is said to stay blocked', async () => {
    await fc.assert(
      fc.asyncProperty(failure, fc.boolean(), async (reason, released) => {
        reset();
        mockTake.mockResolvedValue({ taken: true });
        mockFire.mockResolvedValue({ ok: false, reason });
        mockRelease.mockResolvedValue(released);

        const { url } = await post({ intent: 'run_search' });
        const error = url.searchParams.get('error') ?? '';

        expect(error.startsWith(MONDAY_TASK_FAILURES[reason])).toBe(true);
        expect(mockSaveSession).not.toHaveBeenCalled();
        if (reason === 'unconfirmed') {
          // A run may exist: the launch stays taken.
          expect(mockRelease).not.toHaveBeenCalled();
          expect(error).toBe(MONDAY_TASK_FAILURES.unconfirmed);
          return;
        }
        expect(mockRelease).toHaveBeenCalledTimes(1);
        expect(mockRelease.mock.calls[0][1]).toBe(mockTake.mock.calls[0][1]);
        expect(error.includes('reste bloqué 15 minutes')).toBe(!released);
      }),
      {
        // The bug of ae5e3049: the release failed and HQ said nothing.
        examples: [['refused', false]],
      },
    );
  });
});

describe('run_reminder says what failed (3c3d142d)', () => {
  const otherError = fc.oneof(
    fc.string().map((message) => new Error(message)),
    fc.string().map((message) => new TypeError(message)),
    fc.record({ code: fc.string(), message: fc.string() }),
  );

  it('3c3d142d: only a refusal from Slack blames the Slack webhook; any other failure gets the generic answer', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.oneof(
          fc.string().map((message) => new SlackRefusedError(message)),
          otherError,
        ),
        async (thrown) => {
          reset();
          mockReminder.mockRejectedValue(thrown);
          const { url } = await post({ intent: 'run_reminder' });
          const error = url.searchParams.get('error') ?? '';
          if (thrown instanceof SlackRefusedError) {
            expect(error).toContain('HQ_SLACK_WEBHOOK_URL');
          } else {
            expect(error).toBe('Action impossible, réessaie.');
            expect(error).not.toMatch(/slack/i);
          }
          expect(url.searchParams.has('notice')).toBe(false);
        },
      ),
      {
        examples: [
          // The bug: the database failed while counting, Slack was blamed.
          [{ code: '57014', message: 'canceling statement due to timeout' }],
        ],
        numRuns: 60,
      },
    );
  });
});
