import type { ExpiredReason } from './model';

/**
 * Is a job posting still online? Deterministic, no AI: the daily check
 * fetches the page and this file reads the answer. Pure.
 *
 * Known limit: a page built in the browser answers 200 with an empty shell,
 * so a closed posting on such a site reads as live until its URL breaks.
 */

export type FreshnessVerdict =
  | { verdict: 'live'; validThrough: string | null }
  | { verdict: 'expired'; reason: ExpiredReason; validThrough: string | null }
  /** The site refuses automated visits: nothing can be said. */
  | { verdict: 'blocked' }
  /** Network error or server error: try again, twice in a row means gone. */
  | { verdict: 'failed' };

export interface FetchedPage {
  requestedUrl: string;
  /** URL after redirects. */
  finalUrl: string;
  status: number;
  html: string;
  now: Date;
}

/** Shown to the sites visited, so they know who is asking and why. */
export const FRESHNESS_USER_AGENT =
  'weshipit-hq/1.0 (+https://weshipit.today; job posting freshness check)';

/** Two failed checks in a row close the posting as unreachable. */
export const MAX_CHECK_FAILURES = 2;

function hostOf(url: string): string | null {
  try {
    // "linkedin.com." (with the root dot) is the same site as "linkedin.com".
    return new URL(url).hostname.toLowerCase().replace(/\.+$/, '');
  } catch {
    return null;
  }
}

/** LinkedIn is never fetched: its terms forbid it and it blocks anyway. */
export function isLinkedinUrl(url: string): boolean {
  const host = hostOf(url);
  return (
    host !== null && (host === 'linkedin.com' || host.endsWith('.linkedin.com'))
  );
}

const BLOCKED_STATUSES = new Set([401, 403, 407, 429, 451, 999]);
const LOGIN_PATH =
  /\/(login|signin|sign-in|authwall|checkpoint|challenge)(\/|$)/i;

const trimPath = (path: string) => path.replace(/\/+$/, '');

/**
 * A closed posting often redirects to the home page or to the list it was
 * in. Any other redirect (a new slug, a locale prefix) says nothing.
 */
export function redirectedToList(requestedUrl: string, finalUrl: string) {
  let requested: URL;
  let final: URL;
  try {
    requested = new URL(requestedUrl);
    final = new URL(finalUrl);
  } catch {
    return false;
  }
  const from = trimPath(requested.pathname);
  const to = trimPath(final.pathname);
  if (from === to) return false;
  if (to === '') return true;
  return from.startsWith(`${to}/`);
}

const JSON_LD =
  /<script[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;

function collectJobPostings(node: unknown, found: Record<string, unknown>[]) {
  if (Array.isArray(node)) {
    for (const item of node) collectJobPostings(item, found);
    return;
  }
  if (!node || typeof node !== 'object') return;
  const record = node as Record<string, unknown>;
  const type = record['@type'];
  if (
    type === 'JobPosting' ||
    (Array.isArray(type) && type.includes('JobPosting'))
  ) {
    found.push(record);
  }
  if (record['@graph']) collectJobPostings(record['@graph'], found);
}

/** Every JobPosting described in the JSON-LD of a page. */
export function jobPostingsIn(html: string): Record<string, unknown>[] {
  const postings: Record<string, unknown>[] = [];
  for (const match of html.matchAll(JSON_LD)) {
    try {
      collectJobPostings(JSON.parse(match[1].trim()), postings);
    } catch {
      // A broken block says nothing; the other signals still apply.
    }
  }
  return postings;
}

/**
 * The `validThrough` date of the JobPosting described in the page's JSON-LD,
 * as an ISO string, or null. With several postings, the latest date wins.
 */
export function readValidThrough(html: string): string | null {
  const dates = jobPostingsIn(html)
    .map((posting) => posting.validThrough)
    .filter((value): value is string => typeof value === 'string')
    .map((value) => new Date(value))
    .filter((date) => !Number.isNaN(date.getTime()));
  if (dates.length === 0) return null;
  return new Date(
    Math.max(...dates.map((date) => date.getTime())),
  ).toISOString();
}

/** What a visitor reads: no scripts, styles or tags, one space between words. */
export function visibleText(html: string): string {
  return html
    .replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&(rsquo|lsquo|apos|#39|#x27|#8217);/gi, "'")
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/**
 * Sentences sites show in place of a posting that was taken down. Each one
 * names the posting, so "this API is no longer available" in a job
 * description doesn't close it.
 */
const FILLED_PATTERNS = [
  /(offre|annonce) (a |est |été |déjà )*pourvue/,
  /poste (a |est |été |déjà )*pourvu/,
  /(offre|annonce|poste)[^.!?]{0,60}(n'est plus|n'existe plus)/,
  /(offre|annonce) (est |a )?(expirée?|clôturée?|archivée?)/,
  /(job|position|role|posting|opening|vacancy)[^.!?]{0,60}no longer (available|open|active|exists?)/,
  /no longer accepting applications/,
  /(job|position|role|posting|opening|vacancy) (has been|was|is) (filled|closed)/,
  /(job|position|role|posting|opening|vacancy) (has|is) expired/,
];

export function saysFilled(html: string): boolean {
  const text = visibleText(html);
  return FILLED_PATTERNS.some((pattern) => pattern.test(text));
}

/** Reads one fetched page. */
export function classifyPage(page: FetchedPage): FreshnessVerdict {
  const { status } = page;
  if (status === 404 || status === 410) {
    return { reason: 'not_found', validThrough: null, verdict: 'expired' };
  }
  if (BLOCKED_STATUSES.has(status)) return { verdict: 'blocked' };
  if (status < 200 || status >= 300) return { verdict: 'failed' };

  let finalPath = '';
  try {
    finalPath = new URL(page.finalUrl).pathname;
  } catch {
    // Keep the empty path: the checks below still apply.
  }
  if (isLinkedinUrl(page.finalUrl) || LOGIN_PATH.test(finalPath)) {
    return { verdict: 'blocked' };
  }
  if (redirectedToList(page.requestedUrl, page.finalUrl)) {
    return { reason: 'redirected', validThrough: null, verdict: 'expired' };
  }

  const validThrough = readValidThrough(page.html);
  if (validThrough && new Date(validThrough).getTime() < page.now.getTime()) {
    return { reason: 'valid_through', validThrough, verdict: 'expired' };
  }
  if (saysFilled(page.html)) {
    return { reason: 'filled', validThrough, verdict: 'expired' };
  }
  return { validThrough, verdict: 'live' };
}

export interface PostingCheckState {
  status: 'live' | 'unverifiable';
  check_failures: number;
}

export interface PostingCheckUpdate {
  status: 'live' | 'unverifiable' | 'expired';
  expired_reason: ExpiredReason | null;
  check_failures: number;
  /** Undefined: leave the stored date alone. */
  valid_through?: string | null;
}

/** What to store for a posting after a check. Pure. */
export function applyVerdict(
  posting: PostingCheckState,
  verdict: FreshnessVerdict,
): PostingCheckUpdate {
  switch (verdict.verdict) {
    case 'live':
      return {
        check_failures: 0,
        expired_reason: null,
        status: 'live',
        valid_through: verdict.validThrough,
      };
    case 'expired':
      return {
        check_failures: 0,
        expired_reason: verdict.reason,
        status: 'expired',
        ...(verdict.validThrough
          ? { valid_through: verdict.validThrough }
          : {}),
      };
    case 'blocked':
      return {
        check_failures: 0,
        expired_reason: null,
        status: 'unverifiable',
      };
    case 'failed': {
      const failures = posting.check_failures + 1;
      return failures >= MAX_CHECK_FAILURES
        ? {
            check_failures: failures,
            expired_reason: 'unreachable',
            status: 'expired',
          }
        : {
            check_failures: failures,
            expired_reason: null,
            status: posting.status,
          };
    }
  }
}
