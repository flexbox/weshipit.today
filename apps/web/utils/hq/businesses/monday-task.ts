/**
 * Starts the Monday Task now, without waiting for Monday. The task is a
 * scheduled Claude task with an API trigger: one POST creates a session that
 * runs its saved prompt, with the HQ connector. HQ only starts it; what the
 * task finds comes back through the MCP server, as on a Monday.
 *
 * https://platform.claude.com/docs/en/api/claude-code/routines-fire, read on
 * 2026-12-17. The feature is a research preview: the endpoint may change.
 */

const FIRE_URL = 'https://api.anthropic.com/v1/claude_code/routines';
const TIMEOUT_MS = 15_000;

export type MondayTaskFailure =
  /** HQ_MONDAY_TASK_ID or HQ_MONDAY_TASK_TOKEN is missing or malformed. */
  | 'not_configured'
  /** The token is not the one of this task. */
  | 'unauthorized'
  /** No task has this id. */
  | 'not_found'
  /** The task is paused, or the request was refused as invalid. */
  | 'refused'
  /** Too many runs this hour. */
  | 'rate_limited'
  /**
   * No answer, or a server error: Claude may have created the run before the
   * answer was lost, so this is not a "no".
   */
  | 'unconfirmed';

export type MondayTaskResult =
  | { ok: true; sessionUrl: string | null }
  | { ok: false; reason: MondayTaskFailure };

const FAILURE_BY_STATUS: Record<number, MondayTaskFailure> = {
  400: 'refused',
  401: 'unauthorized',
  403: 'unauthorized',
  404: 'not_found',
  429: 'rate_limited',
};

/** The page where the run can be followed, when it is on claude.ai. */
export function sessionUrlFrom(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'claude.ai'
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

/** The id of the task and its token, or null when HQ doesn't have both. */
function configOf(env: Record<string, string | undefined>) {
  const taskId = env.HQ_MONDAY_TASK_ID?.trim();
  const token = env.HQ_MONDAY_TASK_TOKEN?.trim();
  // The id goes into the URL: only the shape Claude gives it is let through.
  return taskId && token && /^trig_[A-Za-z0-9]+$/.test(taskId)
    ? { taskId, token }
    : null;
}

/** True when the button has what it needs to start the task. */
export const mondayTaskConfigured = (
  env: Record<string, string | undefined> = process.env,
) => configOf(env) !== null;

export async function fireMondayTask({
  env = process.env,
  fetchImpl = fetch,
}: {
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
} = {}): Promise<MondayTaskResult> {
  const config = configOf(env);
  if (!config) return { ok: false, reason: 'not_configured' };
  const { taskId, token } = config;

  // Outside production the address can point at a stand-in, to try the
  // button without starting a real run.
  const base =
    (env.NODE_ENV !== 'production' && env.HQ_MONDAY_TASK_API_URL?.trim()) ||
    FIRE_URL;

  let response: Response;
  try {
    response = await fetchImpl(`${base}/${taskId}/fire`, {
      body: '{}',
      headers: {
        // Optional for now, says the API reference. Sent all the same: it
        // names the version of the preview this code was written against.
        'anthropic-beta': 'experimental-cc-routine-2026-04-01',
        'anthropic-version': '2023-06-01',
        authorization: `Bearer ${token}`,
        'content-type': 'application/json',
      },
      method: 'POST',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    // The name only: the error of a failed request can carry its headers.
    console.error(
      '[hq] businesses: Monday task launch not confirmed',
      error instanceof Error ? error.name : 'unknown error',
    );
    return { ok: false, reason: 'unconfirmed' };
  }

  if (!response.ok) {
    console.error(
      `[hq] businesses: Monday task not started, status ${response.status}`,
    );
    return {
      ok: false,
      reason: FAILURE_BY_STATUS[response.status] ?? 'unconfirmed',
    };
  }
  const answer: unknown = await response.json().catch(() => null);
  return {
    ok: true,
    sessionUrl: sessionUrlFrom(
      (answer as { claude_code_session_url?: unknown } | null)
        ?.claude_code_session_url,
    ),
  };
}

/** What HQ says when the task did not start, or may not have. */
export const MONDAY_TASK_FAILURES: Record<MondayTaskFailure, string> = {
  not_configured:
    'La veille n’est pas branchée sur ce bouton. Ajoute HQ_MONDAY_TASK_ID et HQ_MONDAY_TASK_TOKEN sur Vercel (docs/hq/mcp.md).',
  not_found:
    'Claude ne connaît pas cette tâche. Vérifie HQ_MONDAY_TASK_ID sur Vercel.',
  rate_limited:
    'Trop de lancements cette heure-ci, Claude a refusé. Réessaie plus tard.',
  refused:
    'Claude a refusé de lancer la veille. Vérifie que la tâche n’est pas en pause.',
  unauthorized:
    'Claude a refusé le jeton. Génère-en un nouveau dans la tâche, puis mets-le dans HQ_MONDAY_TASK_TOKEN sur Vercel.',
  unconfirmed:
    'Claude n’a pas confirmé le lancement : la veille tourne peut-être. Vérifie la tâche sur claude.ai avant de relancer. HQ bloque un nouveau lancement pendant 15 minutes.',
};
