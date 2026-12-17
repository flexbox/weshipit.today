/** @jest-environment node */
import {
  fireMondayTask,
  MONDAY_TASK_FAILURES,
  runningSince,
  sessionUrlFrom,
} from './monday-task';

const env = {
  HQ_MONDAY_TASK_ID: 'trig_01ABCdef',
  HQ_MONDAY_TASK_TOKEN: 'secret-token',
};

const answering = (status: number, body: unknown = {}) =>
  jest.fn<Promise<Response>, Parameters<typeof fetch>>(async () =>
    Response.json(body, { status }),
  );

describe('fireMondayTask', () => {
  let logged: jest.SpyInstance;
  beforeEach(() => {
    logged = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });
  afterEach(() => logged.mockRestore());

  it('posts to the task with its token and returns the session page', async () => {
    const fetchImpl = answering(200, {
      claude_code_session_id: 'session_1',
      claude_code_session_url: 'https://claude.ai/code/session_1',
      type: 'routine_fire',
    });

    const result = await fireMondayTask({ env, fetchImpl });

    expect(result).toEqual({
      ok: true,
      sessionUrl: 'https://claude.ai/code/session_1',
    });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe(
      'https://api.anthropic.com/v1/claude_code/routines/trig_01ABCdef/fire',
    );
    expect(init?.method).toBe('POST');
    expect(init?.headers).toMatchObject({
      'anthropic-version': '2023-06-01',
      authorization: 'Bearer secret-token',
    });
  });

  it('calls a stand-in address outside production only', async () => {
    const standIn = { ...env, HQ_MONDAY_TASK_API_URL: 'http://localhost:9' };
    const local = answering(200);
    await fireMondayTask({ env: standIn, fetchImpl: local });
    expect(local.mock.calls[0][0]).toBe(
      'http://localhost:9/trig_01ABCdef/fire',
    );

    const live = answering(200);
    await fireMondayTask({
      env: { ...standIn, NODE_ENV: 'production' },
      fetchImpl: live,
    });
    expect(live.mock.calls[0][0]).toBe(
      'https://api.anthropic.com/v1/claude_code/routines/trig_01ABCdef/fire',
    );
  });

  it('starts without a session page when the answer has none', async () => {
    const result = await fireMondayTask({ env, fetchImpl: answering(200) });
    expect(result).toEqual({ ok: true, sessionUrl: null });
  });

  it.each([
    [{ HQ_MONDAY_TASK_ID: '', HQ_MONDAY_TASK_TOKEN: 'secret-token' }],
    [{ HQ_MONDAY_TASK_ID: 'trig_01ABCdef', HQ_MONDAY_TASK_TOKEN: ' ' }],
    [{}],
    // Not the shape of a task id: it would change the address called.
    [{ HQ_MONDAY_TASK_ID: '../messages', HQ_MONDAY_TASK_TOKEN: 'secret' }],
    [{ HQ_MONDAY_TASK_ID: 'trig_01/fire?x=', HQ_MONDAY_TASK_TOKEN: 'secret' }],
  ])('calls nothing when it is not configured: %j', async (badEnv) => {
    const fetchImpl = answering(200);
    const result = await fireMondayTask({ env: badEnv, fetchImpl });
    expect(result).toEqual({ ok: false, reason: 'not_configured' });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it.each([
    [400, 'refused'],
    [401, 'unauthorized'],
    [403, 'unauthorized'],
    [404, 'not_found'],
    [429, 'rate_limited'],
    [500, 'unreachable'],
    [503, 'unreachable'],
  ] as const)('reads status %i as %s', async (status, reason) => {
    const result = await fireMondayTask({ env, fetchImpl: answering(status) });
    expect(result).toEqual({ ok: false, reason });
  });

  it('answers "unreachable" when the request fails', async () => {
    const fetchImpl = jest.fn(async () => {
      throw new TypeError('fetch failed');
    });
    const result = await fireMondayTask({ env, fetchImpl });
    expect(result).toEqual({ ok: false, reason: 'unreachable' });
  });

  it('never logs the token', async () => {
    await fireMondayTask({ env, fetchImpl: answering(401) });
    await fireMondayTask({
      env,
      fetchImpl: jest.fn(async () => {
        throw new Error('Bearer secret-token refused');
      }),
    });
    expect(logged).toHaveBeenCalledTimes(2);
    expect(JSON.stringify(logged.mock.calls)).not.toContain('secret-token');
  });

  it('has a sentence for every failure', () => {
    for (const sentence of Object.values(MONDAY_TASK_FAILURES)) {
      expect(sentence.length).toBeGreaterThan(20);
    }
  });
});

describe('sessionUrlFrom', () => {
  it('keeps a claude.ai page', () => {
    expect(sessionUrlFrom('https://claude.ai/code/session_1')).toBe(
      'https://claude.ai/code/session_1',
    );
  });

  it.each([
    'http://claude.ai/code/session_1',
    'https://claude.ai.example.org/code/session_1',
    'https://example.org/?next=https://claude.ai/',
    'javascript:alert(1)',
    'not a url',
    '',
    undefined,
    42,
  ])('drops %p', (value) => {
    expect(sessionUrlFrom(value)).toBeNull();
  });
});

describe('runningSince', () => {
  const now = new Date('2026-12-17T10:00:00Z');
  const minutesAgo = (minutes: number) =>
    new Date(now.getTime() - minutes * 60_000);

  it('is null when the task never wrote', () => {
    expect(runningSince(null, now)).toBeNull();
  });

  it('gives the minutes since a recent write', () => {
    expect(runningSince(minutesAgo(0), now)).toBe(0);
    expect(runningSince(minutesAgo(3), now)).toBe(3);
    expect(runningSince(minutesAgo(9.9), now)).toBe(9);
  });

  it('is null once the write is 10 minutes old, or in the future', () => {
    expect(runningSince(minutesAgo(10), now)).toBeNull();
    expect(runningSince(minutesAgo(60 * 24 * 3), now)).toBeNull();
    expect(runningSince(minutesAgo(-5), now)).toBeNull();
  });
});
