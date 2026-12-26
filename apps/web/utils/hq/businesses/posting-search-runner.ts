import { gunzipSync } from 'node:zlib';
import { z } from 'zod';
import { isLinkedinUrl } from './freshness';
import { isPublicHttpUrl } from './freshness-runner';
import type { ActivityActor, JobPosting } from './model';
import {
  type Board,
  boardsIn,
  careersLinks,
  type FoundPosting,
  guessWttjSlugs,
  pagePostings,
  postingPages,
  rankPostings,
  readBoardFeed,
  relevantPostings,
  sameSite,
  searchNotice,
  type SearchSource,
  type SeenPosting,
  titleKey,
  uniqueWttjJobs,
  WTTJ_LABEL,
  WTTJ_SITEMAP_INDEX,
  wttjCandidates,
  type WttjJob,
  wttjJobOf,
  wttjJobSitemaps,
  wttjJobUrls,
  wttjSlugsIn,
} from './posting-search';
import {
  BusinessError,
  type Db,
  loadBundle,
  logActivity,
  upsertJobPosting,
} from './repository';
import { jobPostingInput } from './schemas';

/**
 * "Trouver les offres": reads what a business publishes about its open
 * roles (its website, its careers page, its job board, Welcome to the
 * Jungle) and records the React Native and mobile postings. No AI, and
 * polite: it says who it is, reads a job board through the feed the board
 * publishes, stops when a site asks it to, and never opens LinkedIn.
 */

/**
 * The usual form for a crawler's name: some sites refuse anything else
 * before reading who is asking.
 */
export const SEARCH_USER_AGENT =
  'Mozilla/5.0 (compatible; weshipit-hq/1.0; +https://weshipit.today)';

const REQUEST_TIMEOUT_MS = 10_000;
/** The button's request has 60 seconds on Vercel; the search stops well before. */
const TIME_BUDGET_MS = 35_000;
const MAX_REDIRECTS = 5;
/** A sitemap of Welcome to the Jungle is about 4 MB once unpacked. */
const MAX_BODY_LENGTH = 12_000_000;
const MAX_CAREERS_PAGES = 3;
const MAX_BOARDS = 4;
/** Posting pages opened on Welcome to the Jungle, for all its companies. */
const MAX_WTTJ_PAGES = 6;
const SITEMAP_CONCURRENCY = 3;
/** Pause between two pages of the same site. */
const SAME_HOST_DELAY_MS = 300;
/** Tried when the home page links to no careers page and no job board. */
const USUAL_CAREERS_PATHS = ['/careers', '/jobs'];

/** New postings recorded by one search, the best first. */
export const MAX_POSTINGS_PER_SEARCH = 5;

export interface PostingSearchOptions {
  fetchImpl?: typeof fetch;
  timeBudgetMs?: number;
  sameHostDelayMs?: number;
  /** Tests only: lets the search visit a server on this machine. */
  allowPrivateHosts?: boolean;
}

export interface PostingSearch {
  /** The postings to record, best first, one per address and per title. */
  postings: FoundPosting[];
  /** Where postings were read, with how many each place lists. */
  sources: SearchSource[];
  /** What could not be read. */
  unreadable: string[];
}

interface Page {
  status: number;
  /** URL after redirects. */
  url: string;
  body: string;
  /** The site answered that it wants no automated visit. */
  refused: boolean;
}

interface Context {
  fetchImpl: typeof fetch;
  stop: AbortSignal;
  delayMs: number;
  allowPrivateHosts: boolean;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const REFUSED_STATUSES = new Set([401, 403, 407, 429, 451, 999]);

/** Unpacks a `.gz` file the server sent as it is stored. */
function textOf(bytes: Buffer): string {
  const packed = bytes.length > 2 && bytes[0] === 0x1f && bytes[1] === 0x8b;
  return (packed ? gunzipSync(bytes) : bytes)
    .toString('utf8')
    .slice(0, MAX_BODY_LENGTH);
}

/**
 * Fetches one public page or feed, following redirects by hand to check
 * each hop. Null when nothing came back: a network error, a private
 * address, or the search out of time.
 */
async function fetchPage(
  url: string,
  context: Context,
  accept = 'text/html,application/xhtml+xml',
): Promise<Page | null> {
  let current = url;
  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
      if (context.stop.aborted || isLinkedinUrl(current)) return null;
      if (!context.allowPrivateHosts && !isPublicHttpUrl(current)) return null;
      const response = await context.fetchImpl(current, {
        headers: {
          Accept: accept,
          'Accept-Language': 'fr,en;q=0.8',
          'User-Agent': SEARCH_USER_AGENT,
        },
        redirect: 'manual',
        signal: AbortSignal.any([
          AbortSignal.timeout(REQUEST_TIMEOUT_MS),
          context.stop,
        ]),
      });
      const location = response.headers.get('location');
      if (response.status >= 300 && response.status < 400 && location) {
        current = new URL(location, current).href;
        continue;
      }
      // A firewall's "prove you are a browser" page comes as a 202.
      const refused =
        REFUSED_STATUSES.has(response.status) ||
        response.headers.has('x-amzn-waf-action');
      return {
        body:
          response.ok && !refused
            ? textOf(Buffer.from(await response.arrayBuffer()))
            : '',
        refused,
        status: response.status,
        url: current,
      };
    }
    return null;
  } catch {
    return null;
  }
}

const readable = (page: Page | null): page is Page =>
  page !== null && page.status === 200 && !page.refused;

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return url;
  }
};

/** Runs `work` on every item, a few at a time. */
async function pool<T>(
  items: readonly T[],
  size: number,
  work: (item: T) => Promise<void>,
): Promise<void> {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: Math.min(size, queue.length) }, async () => {
      for (let next = queue.shift(); next; next = queue.shift()) {
        await work(next);
      }
    }),
  );
}

/** What the search has gathered so far. */
interface Findings {
  found: FoundPosting[];
  sources: SearchSource[];
  unreadable: string[];
  /**
   * Postings that would count, under a Welcome to the Jungle name nothing
   * confirmed as this business: not recorded.
   */
  unconfirmed: FoundPosting[];
}

const noFindings = (): Findings => ({
  found: [],
  sources: [],
  unconfirmed: [],
  unreadable: [],
});

/**
 * The business's website: its home page, then the pages that may list its
 * postings. Gives back the job boards and the Welcome to the Jungle pages
 * they point to.
 */
async function readSite(
  domain: string,
  context: Context,
  findings: Findings,
): Promise<{ boards: Board[]; wttjSlugs: string[] }> {
  const home = await fetchPage(`https://${domain}/`, context);
  if (!home || home.status !== 200 || home.refused) {
    findings.unreadable.push(home ? `${domain} (${home.status})` : domain);
    return { boards: [], wttjSlugs: [] };
  }

  const pages = [home];
  let links = careersLinks(home.body, home.url, domain);
  if (
    links.length === 0 &&
    boardsIn(home.body).length === 0 &&
    wttjSlugsIn(home.body).length === 0
  ) {
    links = USUAL_CAREERS_PATHS.map((path) => new URL(path, home.url).href);
  }
  for (const link of links.slice(0, MAX_CAREERS_PAGES)) {
    await sleep(context.delayMs);
    const page = await fetchPage(link, context);
    if (readable(page)) pages.push(page);
  }

  const boards = new Map<string, Board>();
  const wttjSlugs = new Set<string>();
  for (const page of pages) {
    for (const board of boardsIn(page.body)) boards.set(board.feedUrl, board);
    for (const slug of wttjSlugsIn(page.body)) wttjSlugs.add(slug);
    const seen = pagePostings(page.body, page.url);
    if (seen.length > 0) {
      findings.sources.push({ count: seen.length, label: hostOf(page.url) });
      findings.found.push(...relevantPostings(seen, 'other'));
    }
  }
  return { boards: [...boards.values()], wttjSlugs: [...wttjSlugs] };
}

/** The feed of each job board the website points to. */
async function readBoards(
  boards: readonly Board[],
  context: Context,
  findings: Findings,
): Promise<void> {
  for (const board of boards.slice(0, MAX_BOARDS)) {
    const feed = await fetchPage(
      board.feedUrl,
      context,
      'application/json,application/rss+xml,application/xml;q=0.9',
    );
    const seen = readable(feed) ? readBoardFeed(board.kind, feed.body) : null;
    if (!seen) {
      findings.unreadable.push(board.label);
      continue;
    }
    findings.sources.push({ count: seen.length, label: board.label });
    findings.found.push(...relevantPostings(seen, 'other'));
  }
}

/** How long the list of Welcome to the Jungle's postings is kept. */
const WTTJ_LIST_TTL_MS = 60 * 60 * 1000;

/**
 * The address of every posting online on Welcome to the Jungle, by company,
 * kept an hour: the sitemaps change once a day, and a search on the next
 * business would otherwise download the same ten files again. One list per
 * `fetch`, so a test never reads the list of another.
 */
const wttjLists = new WeakMap<
  typeof fetch,
  { readAt: number; byCompany: Map<string, string[]> }
>();

/** Null when the sitemaps can't be read. */
async function wttjPostings(
  context: Context,
): Promise<Map<string, string[]> | null> {
  const kept = wttjLists.get(context.fetchImpl);
  if (kept && Date.now() - kept.readAt < WTTJ_LIST_TTL_MS) {
    return kept.byCompany;
  }
  const index = await fetchPage(WTTJ_SITEMAP_INDEX, context, 'application/xml');
  const sitemaps = readable(index) ? wttjJobSitemaps(index.body) : [];
  const byCompany = new Map<string, string[]>();
  let read = 0;
  await pool(sitemaps, SITEMAP_CONCURRENCY, async (sitemap) => {
    const page = await fetchPage(sitemap, context, 'application/xml');
    if (!readable(page)) return;
    read += 1;
    for (const url of wttjJobUrls(page.body)) {
      const slug = wttjJobOf(url)?.companySlug;
      if (!slug) continue;
      const urls = byCompany.get(slug);
      if (urls) urls.push(url);
      else byCompany.set(slug, [url]);
    }
  });
  if (read === 0) return null;
  // A list with a file missing is used once, not kept.
  if (read === sitemaps.length) {
    wttjLists.set(context.fetchImpl, { byCompany, readAt: Date.now() });
  }
  return byCompany;
}

/**
 * Welcome to the Jungle: the sitemaps say which postings are online; a
 * posting's page gives its exact title and the company's website. A company
 * page the business's own site links to is trusted. A name guessed from the
 * business's name only counts once a posting page names its website.
 */
async function readWttj(
  business: { domain: string; name: string },
  linked: readonly string[],
  context: Context,
  findings: Findings,
): Promise<void> {
  const guessed = guessWttjSlugs(business.name, business.domain).filter(
    (slug) => !linked.includes(slug),
  );
  const slugs = [...linked, ...guessed];
  if (slugs.length === 0) return;

  const byCompany = await wttjPostings(context);
  if (!byCompany) {
    // A guess that can't be checked is not worth a warning.
    if (linked.length > 0) findings.unreadable.push(WTTJ_LABEL);
    return;
  }
  const listed = slugs.flatMap((slug) =>
    (byCompany.get(slug) ?? [])
      .map(wttjJobOf)
      .filter((job): job is WttjJob => job !== null),
  );

  const jobs = uniqueWttjJobs(listed);
  let pagesLeft = MAX_WTTJ_PAGES;
  let pagesReadable = true;
  let opened = false;

  /**
   * What the page of a posting says. Null when it can't be read; `gone`
   * when the site no longer has it, whatever the sitemap still lists.
   */
  async function open(job: WttjJob) {
    if (!pagesReadable || pagesLeft <= 0) return null;
    pagesLeft -= 1;
    if (opened) await sleep(context.delayMs);
    opened = true;
    const page = await fetchPage(job.url, context);
    if (page?.status === 404 || page?.status === 410) return 'gone' as const;
    // Refused once: the site said no, the other pages are left alone.
    if (!page || page.refused) pagesReadable = false;
    return readable(page) ? (postingPages(page.body)[0] ?? null) : null;
  }

  for (const slug of slugs) {
    const ofCompany = jobs.filter((job) => job.companySlug === slug);
    if (ofCompany.length === 0) continue;
    let trusted = linked.includes(slug);
    let another = false;
    const seen: SeenPosting[] = [];
    const candidates = wttjCandidates(ofCompany);

    // Nothing to keep under a guessed name: one page still says whose it is.
    for (const job of candidates.length > 0 || trusted
      ? candidates
      : ofCompany.slice(0, 1)) {
      const page = await open(job);
      if (page === 'gone') continue;
      if (page?.organizationDomain && !trusted) {
        if (sameSite(page.organizationDomain, business.domain)) trusted = true;
        else {
          another = true;
          break;
        }
      }
      const title = page?.title ?? job.title;
      if (!title) continue;
      seen.push({
        description: page?.description ?? null,
        publishedAt: page?.publishedAt ?? null,
        title,
        url: job.url,
      });
    }
    // Another company of the same name.
    if (another) continue;
    if (!trusted) {
      findings.unconfirmed.push(...relevantPostings(seen, 'wttj'));
      continue;
    }
    findings.sources.push({ count: ofCompany.length, label: WTTJ_LABEL });
    findings.found.push(...relevantPostings(seen, 'wttj'));
  }
}

/**
 * Reads the web for the open roles of one business. Never throws for what
 * a site answers: what could not be read is in `unreadable`.
 */
export async function searchPostings(
  business: { domain: string; name: string },
  options: PostingSearchOptions = {},
): Promise<PostingSearch> {
  const context: Context = {
    allowPrivateHosts: options.allowPrivateHosts ?? false,
    delayMs: options.sameHostDelayMs ?? SAME_HOST_DELAY_MS,
    fetchImpl: options.fetchImpl ?? fetch,
    stop: AbortSignal.timeout(options.timeBudgetMs ?? TIME_BUDGET_MS),
  };
  const findings = noFindings();

  const site = await readSite(business.domain, context, findings);
  // The business's own board first: at the same title, its address is kept.
  const fromBoards = noFindings();
  const fromWttj = noFindings();
  await Promise.all([
    readBoards(site.boards, context, fromBoards),
    readWttj(business, site.wttjSlugs, context, fromWttj),
  ]);
  for (const part of [fromBoards, fromWttj]) {
    findings.found.push(...part.found);
    findings.sources.push(...part.sources);
    findings.unreadable.push(...part.unreadable);
  }
  // Worth saying only when it hides a posting found nowhere else.
  const titles = new Set(findings.found.map((found) => titleKey(found.title)));
  if (
    fromWttj.unconfirmed.some((found) => !titles.has(titleKey(found.title)))
  ) {
    findings.unreadable.push(WTTJ_LABEL);
  }

  return {
    postings: rankPostings(findings.found),
    sources: findings.sources,
    unreadable: findings.unreadable,
  };
}

export interface FindJobPostingsResult {
  /** The postings recorded, best first; empty when refused or none found. */
  added: JobPosting[];
  /** Postings already recorded that the search saw online again. */
  refreshed: number;
  refused: 'disqualified' | null;
  /** One or two sentences for the person who asked. */
  message: string;
}

/**
 * Searches the web for a business's React Native and mobile postings and
 * records up to five new ones. A posting already recorded is marked as seen
 * online again. A search that changes nothing leaves a line in the history.
 */
export async function findJobPostings(
  db: Db,
  businessId: string,
  actor: ActivityActor,
  {
    now = new Date(),
    search = searchPostings,
  }: {
    now?: Date;
    search?: (business: {
      domain: string;
      name: string;
    }) => Promise<PostingSearch>;
  } = {},
): Promise<FindJobPostingsResult> {
  const bundle = await loadBundle(db, businessId);
  if (!bundle) throw new BusinessError('Entreprise introuvable.');
  const { business } = bundle;
  if (business.status === 'disqualified') {
    return {
      added: [],
      message: 'Entreprise écartée : aucune recherche.',
      refreshed: 0,
      refused: 'disqualified',
    };
  }

  const result = await search({ domain: business.domain, name: business.name });

  const known = new Map(
    bundle.postings.map((posting) => [posting.url, posting]),
  );
  // The same job under another address is not a second posting.
  const titles = new Set(
    bundle.postings
      .filter((posting) => posting.status !== 'expired')
      .map((posting) => titleKey(posting.title)),
  );
  const added: JobPosting[] = [];
  let refreshed = 0;
  for (const found of result.postings) {
    const existing = known.get(found.url);
    if (
      !existing &&
      (added.length >= MAX_POSTINGS_PER_SEARCH ||
        titles.has(titleKey(found.title)))
    ) {
      continue;
    }
    try {
      const { created, posting } = await upsertJobPosting(
        db,
        jobPostingInput.parse({
          business_id: businessId,
          source: found.source,
          // A title already recorded stays: it may be the surer of the two.
          title: existing?.title ?? found.title,
          url: found.url,
        }),
        actor,
        now,
      );
      if (created) {
        added.push(posting);
        titles.add(titleKey(posting.title));
      } else refreshed += 1;
    } catch (error) {
      // One posting refused (already on another business, an address too
      // long) doesn't stop the others.
      if (!(error instanceof BusinessError) && !(error instanceof z.ZodError)) {
        throw error;
      }
    }
  }

  const message = searchNotice({
    added,
    domain: business.domain,
    refreshed,
    sources: result.sources,
    unreadable: result.unreadable,
  });
  if (added.length === 0 && refreshed === 0) {
    await logActivity(db, businessId, 'note', actor, {
      text: `Recherche d’offres. ${message}`,
    });
  }
  return { added, message, refreshed, refused: null };
}
