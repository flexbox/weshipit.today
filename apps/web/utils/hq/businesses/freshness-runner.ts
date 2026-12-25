import {
  applyVerdict,
  classifyPage,
  FRESHNESS_USER_AGENT,
  type FreshnessVerdict,
  isLinkedinUrl,
} from './freshness';
import { type Db, logActivity, syncAll } from './repository';

/**
 * The daily check: visits each posting that is not expired yet and records
 * what `freshness.ts` reads. No AI, and polite: it says who it is, waits
 * between two pages of the same site, and never opens LinkedIn.
 */

const REQUEST_TIMEOUT_MS = 10_000;
/** Pause between two pages of the same site. */
const SAME_HOST_DELAY_MS = 1_500;
/** Sites visited at the same time. */
const HOST_CONCURRENCY = 4;
const MAX_REDIRECTS = 5;
const MAX_HTML_LENGTH = 2_000_000;
/**
 * The function has 60 seconds on Vercel (pages/api/cron/job-freshness.ts).
 * No new page is opened after TIME_BUDGET_MS, and a page still loading is
 * dropped GRACE_MS later: the rest waits for tomorrow, and the time left
 * goes to the actions to update.
 */
const TIME_BUDGET_MS = 35_000;
const GRACE_MS = 8_000;
const MAX_POSTINGS = 400;

export interface FreshnessOptions {
  now?: Date;
  fetchImpl?: typeof fetch;
  timeBudgetMs?: number;
  /** Time given to a page still loading when the budget ends. */
  graceMs?: number;
  sameHostDelayMs?: number;
  /** Tests only: lets the check visit a server on this machine. */
  allowPrivateHosts?: boolean;
}

export interface FreshnessSummary {
  checked: number;
  live: number;
  expired: number;
  unverifiable: number;
  failed: number;
  /** Postings left for the next run because time ran out. */
  postponed: number;
  /** Postings read, whose result the database did not save. */
  notSaved: number;
  /** Businesses whose open action changed afterwards. */
  synced: number;
}

const count = (value: number, one: string, many: string) =>
  `${value} ${value > 1 ? many : one}`;

/** One sentence for HQ after a check started by hand. Pure. */
export function freshnessNotice(summary: FreshnessSummary): string {
  const notSaved =
    summary.notSaved > 0
      ? ` ${count(summary.notSaved, 'résultat non enregistré', 'résultats non enregistrés')} : la base a refusé l’écriture.`
      : '';
  if (summary.checked === 0 && summary.postponed === 0) {
    return summary.notSaved > 0
      ? `Contrôle terminé, mais rien n’est enregistré.${notSaved}`
      : 'Contrôle terminé : aucune offre à vérifier.';
  }
  const parts = [
    `${summary.live} en ligne`,
    count(summary.expired, 'expirée', 'expirées'),
    count(summary.unverifiable, 'illisible', 'illisibles'),
    count(summary.failed, 'injoignable', 'injoignables'),
  ];
  const postponed =
    summary.postponed > 0
      ? ` ${count(summary.postponed, 'offre remise', 'offres remises')} à demain, faute de temps.`
      : '';
  return `Contrôle terminé : ${count(summary.checked, 'offre vérifiée', 'offres vérifiées')} (${parts.join(', ')}).${postponed}${notSaved}`;
}

/**
 * Only public web pages are visited: a posting URL comes from outside, and
 * must not be a way to reach a private address.
 */
export function isPublicHttpUrl(value: string): boolean {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
  // "localhost." (with the root dot) is the same machine as "localhost".
  const host = url.hostname.toLowerCase().replace(/\.+$/, '');
  if (
    !host.includes('.') ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    return false;
  }
  // An IP address, v4 or v6, is never a job board.
  return !/^[\d.]+$/.test(host) && !host.includes(':') && !host.startsWith('[');
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Fetches one page, following redirects by hand to check each hop.
 * Returns null when `stop` fires first: the run is out of time, which says
 * nothing about the page.
 */
export async function fetchPosting(
  url: string,
  now: Date,
  {
    allowPrivateHosts = false,
    fetchImpl = fetch,
    stop,
  }: Pick<FreshnessOptions, 'allowPrivateHosts' | 'fetchImpl'> & {
    stop?: AbortSignal;
  } = {},
): Promise<FreshnessVerdict | null> {
  let current = url;
  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
      if (stop?.aborted) return null;
      if (isLinkedinUrl(current)) return { verdict: 'blocked' };
      if (!allowPrivateHosts && !isPublicHttpUrl(current)) {
        return { verdict: 'failed' };
      }
      const response = await fetchImpl(current, {
        headers: {
          Accept: 'text/html,application/xhtml+xml',
          'Accept-Language': 'fr,en;q=0.8',
          'User-Agent': FRESHNESS_USER_AGENT,
        },
        redirect: 'manual',
        signal: stop
          ? AbortSignal.any([AbortSignal.timeout(REQUEST_TIMEOUT_MS), stop])
          : AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      const location = response.headers.get('location');
      if (response.status >= 300 && response.status < 400 && location) {
        current = new URL(location, current).href;
        continue;
      }
      const isHtml = /html|text\/plain/i.test(
        response.headers.get('content-type') ?? 'text/html',
      );
      const html =
        response.ok && isHtml
          ? (await response.text()).slice(0, MAX_HTML_LENGTH)
          : '';
      return classifyPage({
        finalUrl: current,
        html,
        now,
        requestedUrl: url,
        status: response.status,
      });
    }
    // A redirect loop: the page can't be read.
    return { verdict: 'failed' };
  } catch {
    return stop?.aborted ? null : { verdict: 'failed' };
  }
}

const hostKey = (url: string) => {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return url;
  }
};

export async function runFreshnessCheck(
  db: Db,
  options: FreshnessOptions = {},
): Promise<FreshnessSummary> {
  const now = options.now ?? new Date();
  const budget = options.timeBudgetMs ?? TIME_BUDGET_MS;
  const deadline = Date.now() + budget;
  const stop = AbortSignal.timeout(budget + (options.graceMs ?? GRACE_MS));
  const delay = options.sameHostDelayMs ?? SAME_HOST_DELAY_MS;
  const summary: FreshnessSummary = {
    checked: 0,
    expired: 0,
    failed: 0,
    live: 0,
    notSaved: 0,
    postponed: 0,
    synced: 0,
    unverifiable: 0,
  };

  // The postings never checked first, then the ones checked longest ago.
  // A business that is set aside or closed has nothing left to check.
  const { data, error } = await db
    .from('business_job_postings')
    .select(
      'id, business_id, url, status, check_failures, businesses!inner(status)',
    )
    .in('status', ['live', 'unverifiable'])
    .in('businesses.status', ['prospect', 'contacted', 'in_discussion'])
    .order('last_checked_at', { ascending: true, nullsFirst: true })
    .limit(MAX_POSTINGS);
  if (error) throw error;

  type Row = (typeof data)[number];
  const byHost = new Map<string, Row[]>();
  for (const posting of data) {
    const key = hostKey(posting.url);
    byHost.set(key, [...(byHost.get(key) ?? []), posting]);
  }

  async function checkHost(postings: Row[]) {
    for (const [index, posting] of postings.entries()) {
      if (Date.now() >= deadline) {
        summary.postponed += postings.length - index;
        return;
      }
      const linkedin = isLinkedinUrl(posting.url);
      if (index > 0 && !linkedin) await sleep(delay);
      const verdict = linkedin
        ? ({ verdict: 'blocked' } satisfies FreshnessVerdict)
        : await fetchPosting(posting.url, now, { ...options, stop });
      if (!verdict) {
        summary.postponed += postings.length - index;
        return;
      }
      const update = applyVerdict(
        {
          check_failures: posting.check_failures,
          status: posting.status as 'live' | 'unverifiable',
        },
        verdict,
      );
      const { error: updateError } = await db
        .from('business_job_postings')
        .update({ ...update, last_checked_at: now.toISOString() })
        .eq('id', posting.id);
      if (updateError) {
        console.error('[hq] freshness: posting not saved', updateError);
        summary.notSaved += 1;
        continue;
      }
      summary.checked += 1;
      if (update.status === 'expired') {
        summary.expired += 1;
        await logActivity(
          db,
          posting.business_id,
          'posting_expired',
          'system',
          {
            reason: update.expired_reason,
            url: posting.url,
          },
        );
      } else if (verdict.verdict === 'failed') summary.failed += 1;
      else if (update.status === 'unverifiable') summary.unverifiable += 1;
      else summary.live += 1;
    }
  }

  const queue = [...byHost.values()];
  await Promise.all(
    Array.from(
      { length: Math.min(HOST_CONCURRENCY, queue.length) },
      async () => {
        for (let next = queue.shift(); next; next = queue.shift()) {
          await checkHost(next);
        }
      },
    ),
  );

  // An expired posting changes the pitch of a follow-up; silence after two
  // follow-ups closes a business. Both are settled here, once a day.
  summary.synced = await syncAll(db, now);
  return summary;
}
