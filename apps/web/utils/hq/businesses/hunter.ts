/**
 * Hunter.io client: the three calls HQ makes, nothing else. The API key stays
 * on the server and travels in a header, never in a URL. No Domain Search.
 * https://hunter.io/api-documentation/v2
 */

const API = 'https://api.hunter.io/v2';
const TIMEOUT_MS = 25_000;

/** Nominal costs, used when the response doesn't say what it charged. */
export const FINDER_CREDITS = 1;
export const VERIFIER_CREDITS = 0.5;

export type HunterErrorKind =
  'auth' | 'quota' | 'rate_limit' | 'invalid' | 'unavailable';

export class HunterError extends Error {
  constructor(
    readonly kind: HunterErrorKind,
    message: string,
  ) {
    super(message);
    this.name = 'HunterError';
  }
}

export type FinderResult =
  | {
      found: true;
      email: string;
      score: number;
      /** Hunter's own check, when the finder ran one. */
      verification: 'valid' | 'accept_all' | 'unknown' | null;
      credits: number;
    }
  /** `claimed`: the person asked Hunter to stop processing their data. */
  | { found: false; claimed: boolean; credits: number };

export type VerifierStatus =
  'valid' | 'invalid' | 'accept_all' | 'webmail' | 'disposable' | 'unknown';

export type VerifierResult =
  | { done: true; status: VerifierStatus; score: number; credits: number }
  /** Hunter is still checking; asking again later is free. */
  | { done: false; credits: number };

export interface HunterAccount {
  /** Searches (finder calls) left on the Hunter plan. */
  searchesRemaining: number | null;
  verificationsRemaining: number | null;
  resetDate: string | null;
}

export interface HunterClient {
  findEmail(input: {
    domain: string;
    firstName: string;
    lastName: string;
  }): Promise<FinderResult>;
  verifyEmail(email: string): Promise<VerifierResult>;
  account(): Promise<HunterAccount>;
}

type Fetch = typeof fetch;

interface HunterBody {
  data?: Record<string, unknown>;
  errors?: { id?: string; code?: number; details?: string }[];
}

function errorFor(status: number, body: HunterBody): HunterError {
  const first = body.errors?.[0];
  const detail = first?.details ?? first?.id ?? `HTTP ${status}`;
  if (status === 401) return new HunterError('auth', detail);
  // Hunter's docs give both codes for both cases: the error id settles it.
  if (status === 429 || status === 403) {
    return new HunterError(
      first?.id === 'too_many_requests' ? 'rate_limit' : 'quota',
      detail,
    );
  }
  if (status === 400 || status === 422)
    return new HunterError('invalid', detail);
  return new HunterError('unavailable', detail);
}

const numberOrNull = (value: unknown) =>
  typeof value === 'number' && Number.isFinite(value) ? value : null;

/** What the call was charged, from the response, else the nominal cost. */
function creditsUsed(response: Response, nominal: number): number {
  const header = response.headers.get('X-Credits-Used');
  const value = header === null ? Number.NaN : Number(header);
  return Number.isFinite(value) && value >= 0 ? value : nominal;
}

export function createHunterClient(
  apiKey: string,
  fetchImpl: Fetch = fetch,
): HunterClient {
  async function call(path: string, params: Record<string, string> = {}) {
    const url = new URL(`${API}${path}`);
    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, value);
    }
    let response: Response;
    try {
      response = await fetchImpl(url, {
        headers: { Accept: 'application/json', 'X-API-KEY': apiKey },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (error) {
      throw new HunterError(
        'unavailable',
        error instanceof Error ? error.message : 'network error',
      );
    }
    let body: HunterBody = {};
    try {
      body = (await response.json()) as HunterBody;
    } catch {
      // An empty or non-JSON body: the status code decides.
    }
    return { body, response };
  }

  return {
    async account() {
      const { body, response } = await call('/account');
      if (!response.ok) throw errorFor(response.status, body);
      const requests = (body.data?.requests ?? {}) as Record<
        string,
        { remaining?: unknown; available?: unknown; used?: unknown } | undefined
      >;
      const remaining = (key: string) => {
        const pool = requests[key];
        if (!pool) return null;
        const direct = numberOrNull(pool.remaining);
        if (direct !== null) return direct;
        const available = numberOrNull(pool.available);
        const used = numberOrNull(pool.used);
        return available !== null && used !== null ? available - used : null;
      };
      // Plans with one pool of credits report it under `credits`.
      const credits = remaining('credits');
      return {
        resetDate:
          typeof body.data?.reset_date === 'string'
            ? body.data.reset_date
            : null,
        searchesRemaining: credits ?? remaining('searches'),
        verificationsRemaining:
          credits !== null
            ? credits / VERIFIER_CREDITS
            : remaining('verifications'),
      };
    },

    async findEmail({ domain, firstName, lastName }) {
      const { body, response } = await call('/email-finder', {
        domain,
        first_name: firstName,
        last_name: lastName,
      });
      if (response.status === 451) {
        return { claimed: true, credits: 0, found: false };
      }
      if (response.status === 404) {
        return { claimed: false, credits: 0, found: false };
      }
      if (!response.ok) throw errorFor(response.status, body);
      const email = body.data?.email;
      if (typeof email !== 'string' || !email.includes('@')) {
        // Hunter doesn't charge a search that finds nothing.
        return {
          claimed: false,
          credits: creditsUsed(response, 0),
          found: false,
        };
      }
      const status = (body.data?.verification as { status?: unknown } | null)
        ?.status;
      return {
        credits: creditsUsed(response, FINDER_CREDITS),
        email: email.toLowerCase(),
        found: true,
        score: numberOrNull(body.data?.score) ?? 0,
        verification:
          status === 'valid' || status === 'accept_all' || status === 'unknown'
            ? status
            : null,
      };
    },

    async verifyEmail(email) {
      const { body, response } = await call('/email-verifier', { email });
      // 202: still running. 222: the mail server answered oddly, retry later.
      if (response.status === 202 || response.status === 222) {
        return { credits: creditsUsed(response, 0), done: false };
      }
      if (!response.ok) throw errorFor(response.status, body);
      const status = body.data?.status;
      return {
        credits: creditsUsed(response, VERIFIER_CREDITS),
        done: true,
        score: numberOrNull(body.data?.score) ?? 0,
        status: (
          [
            'valid',
            'invalid',
            'accept_all',
            'webmail',
            'disposable',
            'unknown',
          ] as const
        ).includes(status as VerifierStatus)
          ? (status as VerifierStatus)
          : 'unknown',
      };
    },
  };
}

/** The shared client, or null when HUNTER_API_KEY isn't set. */
export function getHunter(): HunterClient | null {
  const apiKey = process.env.HUNTER_API_KEY;
  return apiKey ? createHunterClient(apiKey) : null;
}
