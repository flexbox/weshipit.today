import { isLinkedinUrl, jobPostingsIn, visibleText } from './freshness';
import type { PostingSource } from './model';
import { normalizeDomain } from './schemas';

/**
 * Which postings of a business are worth recording, read from what its
 * website, its job board and Welcome to the Jungle publish. Deterministic,
 * no AI: the runner fetches, this file reads the answers. Pure.
 *
 * A job board is only read through the feed it publishes for that purpose
 * (JSON, RSS, sitemap). LinkedIn is never read.
 */

/* ------------------------------------------------------------------ */
/* Which postings count                                                 */
/* ------------------------------------------------------------------ */

/**
 * Why a posting is kept, best first: its title says React Native, its
 * title is a mobile engineering role, or the text of a developer posting
 * mentions React Native.
 */
export const RELEVANCES = ['react_native', 'mobile', 'description'] as const;
export type Relevance = (typeof RELEVANCES)[number];

/** Lower case, no accents, one space between words. */
const plain = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

const REACT_NATIVE = /\breact[\s._-]?native\b/;
const MOBILE = /\b(mobiles?|ios|android)\b/;
/** Someone who builds the app, or leads those who do. */
const BUILDER =
  /\b(engineer|ingenieur|developpeu|developer|dev\b|software|architect|programm|tech lead|lead\b|head\b|manager|responsable|cto\b|staff\b|principal\b)/;
/** The narrower list, for a posting whose title doesn't say "mobile". */
const DEVELOPER =
  /\b(engineer|ingenieur|developpeu|developer|dev\b|software|front|full[\s-]?stack|architect|programm|tech lead|cto\b)/;
/** "Mobile marketing manager" has the words, not the job. */
const NOT_BUILDING =
  /\b(sales|commercial|marketing|growth|account|business|product (manager|owner)|chef de (produit|projet)|project manager|design|recruit|recrut|talent|customer|support|success|seo|crm|acquisition|content|community|jurist|legal|financ|comptab)/;

/** Null when the posting is not one to record. */
export function relevanceOf(
  title: string,
  description?: string | null,
): Relevance | null {
  const name = plain(title);
  if (REACT_NATIVE.test(name)) return 'react_native';
  if (NOT_BUILDING.test(name)) return null;
  if (MOBILE.test(name) && BUILDER.test(name)) return 'mobile';
  if (
    description &&
    DEVELOPER.test(name) &&
    REACT_NATIVE.test(plain(visibleText(description)))
  ) {
    return 'description';
  }
  return null;
}

/** A developer posting: its text is worth reading for "React Native". */
export const isDeveloperTitle = (title: string) => {
  const name = plain(title);
  return DEVELOPER.test(name) && !NOT_BUILDING.test(name);
};

/** One title in one spelling, to see the same job under two addresses. */
export function titleKey(title: string): string {
  return plain(title)
    .replace(/\(?\b[hfmxd]\s*[/.\s]\s*[hfmxd](\s*[/.\s]\s*[hfmxd])?\b\)?/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** A posting as a source gives it, before deciding whether it counts. */
export interface SeenPosting {
  title: string;
  url: string;
  description: string | null;
  /** ISO date the posting went online, when the source says so. */
  publishedAt: string | null;
}

/** A posting to record. */
export interface FoundPosting {
  title: string;
  url: string;
  source: PostingSource;
  relevance: Relevance;
  publishedAt: string | null;
}

const isHttpUrl = (value: string) => {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
};

/** The postings that count among those a source gave. */
export function relevantPostings(
  seen: readonly SeenPosting[],
  source: PostingSource,
): FoundPosting[] {
  const found: FoundPosting[] = [];
  for (const posting of seen) {
    const title = posting.title.replace(/\s+/g, ' ').trim().slice(0, 300);
    const relevance = title ? relevanceOf(title, posting.description) : null;
    if (!relevance || !isHttpUrl(posting.url) || isLinkedinUrl(posting.url)) {
      continue;
    }
    found.push({
      publishedAt: posting.publishedAt,
      relevance,
      source,
      title,
      url: posting.url,
    });
  }
  return found;
}

/**
 * Best first: React Native in the title, then a mobile role, then a mention
 * in the text; the most recent first within each. One line per address and
 * per title: the first source that gave a job keeps it.
 */
export function rankPostings(found: readonly FoundPosting[]): FoundPosting[] {
  const urls = new Set<string>();
  const titles = new Set<string>();
  const unique: FoundPosting[] = [];
  for (const posting of found) {
    const key = titleKey(posting.title);
    if (urls.has(posting.url) || titles.has(key)) continue;
    urls.add(posting.url);
    titles.add(key);
    unique.push(posting);
  }
  return unique.sort(
    (a, b) =>
      RELEVANCES.indexOf(a.relevance) - RELEVANCES.indexOf(b.relevance) ||
      (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''),
  );
}

/* ------------------------------------------------------------------ */
/* The business's own website                                           */
/* ------------------------------------------------------------------ */

const decodeEntities = (value: string) =>
  value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&(apos|#39|#x27);/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&');

/** A URL written in a script is often escaped: `https:\/\/jobs.lever.co`. */
const unescapeSlashes = (html: string) =>
  html.replace(/\\u002f/gi, '/').replace(/\\\//g, '/');

/** Two hosts of one company: the same domain, or one under the other. */
export function sameSite(a: string, b: string): boolean {
  return a === b || a.endsWith(`.${b}`) || b.endsWith(`.${a}`);
}

const ANCHOR =
  /<a\b[^>]*?\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>([\s\S]*?)<\/a>/gi;

const CAREERS_WORDS =
  /\b(careers?|carrieres?|jobs?|recrutement|recrute|recrutons|rejoindre|rejoignez|join us|join the team|hiring|emplois?|work with us)\b/;

/**
 * The pages of a website that may list its postings, the surest first:
 * the links whose text or address says careers, jobs, « on recrute ». Only
 * pages of the business's own site.
 */
export function careersLinks(
  html: string,
  pageUrl: string,
  domain: string,
): string[] {
  let page: URL;
  try {
    page = new URL(pageUrl);
  } catch {
    return [];
  }
  const sites = [domain, page.hostname.replace(/^www\./, '')];
  const scores = new Map<string, number>();
  for (const match of html.matchAll(ANCHOR)) {
    let url: URL;
    try {
      url = new URL(decodeEntities(match[1] ?? match[2] ?? ''), page);
    } catch {
      continue;
    }
    if (url.protocol !== 'http:' && url.protocol !== 'https:') continue;
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    if (!sites.some((site) => sameSite(host, site))) continue;
    if (/\.(pdf|png|jpe?g|svg|webp|zip)$/i.test(url.pathname)) continue;
    url.hash = '';
    // The page being read is not a new page to read.
    if (url.href === page.href) continue;
    const inText = CAREERS_WORDS.test(plain(visibleText(match[3])));
    const inAddress = CAREERS_WORDS.test(
      plain(`${host} ${decodeURIComponentSafe(url.pathname)}`).replace(
        /[^a-z0-9]+/g,
        ' ',
      ),
    );
    const score = Number(inText) + Number(inAddress);
    if (score === 0) continue;
    scores.set(url.href, Math.max(scores.get(url.href) ?? 0, score));
  }
  return [...scores.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].length - b[0].length)
    .map(([url]) => url);
}

function decodeURIComponentSafe(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

const text = (value: unknown) =>
  typeof value === 'string' && value.trim() ? value.trim() : null;

const isoDate = (value: unknown): string | null => {
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
};

/** What the JSON-LD of a page says about the posting it describes. */
export interface PostingPage {
  title: string;
  description: string | null;
  publishedAt: string | null;
  /** The posting's own address, when the page gives one. */
  url: string | null;
  /** The website of the company that hires, as a bare domain. */
  organizationDomain: string | null;
}

/** The postings a page describes in JSON-LD (schema.org JobPosting). */
export function postingPages(html: string): PostingPage[] {
  const pages: PostingPage[] = [];
  for (const record of jobPostingsIn(html)) {
    const title = text(record.title);
    if (!title) continue;
    const organization = record.hiringOrganization as
      { sameAs?: unknown; url?: unknown } | null | undefined;
    const site = text(organization?.sameAs) ?? text(organization?.url);
    pages.push({
      description: text(record.description),
      organizationDomain: site ? normalizeDomain(site) : null,
      publishedAt: isoDate(record.datePosted),
      title: decodeEntities(title),
      url: text(record.url),
    });
  }
  return pages;
}

/**
 * The postings a careers page describes itself. A posting without its own
 * address takes the page's, when the page describes only that one.
 */
export function pagePostings(html: string, pageUrl: string): SeenPosting[] {
  const pages = postingPages(html);
  const seen: SeenPosting[] = [];
  for (const page of pages) {
    let url: string | null = null;
    try {
      url = page.url
        ? new URL(page.url, pageUrl).href
        : pages.length === 1
          ? pageUrl
          : null;
    } catch {
      // An address that can't be read: the posting is left out.
    }
    if (!url) continue;
    seen.push({
      description: page.description,
      publishedAt: page.publishedAt,
      title: page.title,
      url,
    });
  }
  return seen;
}

/* ------------------------------------------------------------------ */
/* Job boards                                                           */
/* ------------------------------------------------------------------ */

export const BOARD_KINDS = [
  'teamtailor',
  'lever',
  'ashby',
  'greenhouse',
  'workable',
  'smartrecruiters',
] as const;
export type BoardKind = (typeof BOARD_KINDS)[number];

/** A job board of the business, and the public feed that lists its postings. */
export interface Board {
  kind: BoardKind;
  feedUrl: string;
  /** How the board is named in the answer: its host, or the product. */
  label: string;
}

const encode = encodeURIComponent;

const BOARD_FINDERS: {
  pattern: RegExp;
  board(match: RegExpMatchArray): Board | null;
}[] = [
  {
    // A careers site run by Teamtailor publishes its postings at /jobs.rss.
    board: ([, host]) => ({
      feedUrl: `https://${host.toLowerCase()}/jobs.rss`,
      kind: 'teamtailor',
      label: host.toLowerCase().replace(/^www\./, ''),
    }),
    pattern: /https?:\/\/([a-z0-9.-]+\.[a-z]{2,})\/jobs\.rss\b/gi,
  },
  {
    board: ([, host]) =>
      /^(app|www|cdn|assets|career|api)\./i.test(host)
        ? null
        : {
            feedUrl: `https://${host.toLowerCase()}/jobs.rss`,
            kind: 'teamtailor',
            label: host.toLowerCase(),
          },
    pattern: /https?:\/\/([a-z0-9-]+\.teamtailor\.com)\b/gi,
  },
  {
    board: ([, eu, slug]) => ({
      feedUrl: `https://api.${eu ? 'eu.' : ''}lever.co/v0/postings/${encode(slug)}?mode=json`,
      kind: 'lever',
      label: 'Lever',
    }),
    pattern: /\bjobs\.(eu\.)?lever\.co\/([a-z0-9_-]+)/gi,
  },
  {
    board: ([, slug]) => ({
      feedUrl: `https://api.ashbyhq.com/posting-api/job-board/${encode(slug.replace(/\.+$/, ''))}`,
      kind: 'ashby',
      label: 'Ashby',
    }),
    pattern: /\bjobs\.ashbyhq\.com\/([a-z0-9_.-]+)/gi,
  },
  {
    board: ([, eu, slug]) =>
      ['embed', 'js'].includes(slug.toLowerCase())
        ? null
        : {
            feedUrl: `https://boards-api.${eu ? 'eu.' : ''}greenhouse.io/v1/boards/${encode(slug)}/jobs?content=true`,
            kind: 'greenhouse',
            label: 'Greenhouse',
          },
    pattern:
      /\b(?:job-)?boards\.(eu\.)?greenhouse\.io\/(?:embed\/job_board(?:\/js)?\?for=)?([a-z0-9_]+)/gi,
  },
  {
    board: ([, slug]) =>
      ['j', 'api'].includes(slug.toLowerCase())
        ? null
        : {
            feedUrl: `https://apply.workable.com/api/v1/widget/accounts/${encode(slug)}?details=true`,
            kind: 'workable',
            label: 'Workable',
          },
    pattern: /\bapply\.workable\.com\/([a-z0-9_-]+)/gi,
  },
  {
    board: ([, slug]) => ({
      feedUrl: `https://api.smartrecruiters.com/v1/companies/${encode(slug)}/postings?limit=100`,
      kind: 'smartrecruiters',
      label: 'SmartRecruiters',
    }),
    pattern: /\b(?:jobs|careers)\.smartrecruiters\.com\/([a-z0-9_-]+)/gi,
  },
];

/** The job boards a page links to or embeds, one per feed. */
export function boardsIn(html: string): Board[] {
  const source = unescapeSlashes(html);
  const boards = new Map<string, Board>();
  for (const finder of BOARD_FINDERS) {
    for (const match of source.matchAll(finder.pattern)) {
      const board = finder.board(match);
      if (board && !boards.has(board.feedUrl)) {
        boards.set(board.feedUrl, board);
      }
    }
  }
  return [...boards.values()];
}

type Json = Record<string, unknown>;

const list = (value: unknown): Json[] =>
  Array.isArray(value)
    ? value.filter(
        (item): item is Json => Boolean(item) && typeof item === 'object',
      )
    : [];

const joined = (...parts: unknown[]) =>
  parts
    .map((part) => text(part))
    .filter(Boolean)
    .join('\n') || null;

const tag = (xml: string, name: string) => {
  const match = new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)</${name}>`, 'i').exec(
    xml,
  );
  return match ? decodeEntities(match[1]).trim() : null;
};

function rssPostings(xml: string): SeenPosting[] | null {
  if (!/<rss\b|<channel\b/i.test(xml)) return null;
  const seen: SeenPosting[] = [];
  for (const match of xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)) {
    const title = tag(match[1], 'title');
    const url = tag(match[1], 'link');
    if (!title || !url) continue;
    seen.push({
      description: tag(match[1], 'description'),
      publishedAt: isoDate(tag(match[1], 'pubDate') ?? undefined),
      title,
      url,
    });
  }
  return seen;
}

const READERS: Record<
  Exclude<BoardKind, 'teamtailor'>,
  (data: unknown) => SeenPosting[] | null
> = {
  ashby(data) {
    const jobs = (data as Json | null)?.jobs;
    if (!Array.isArray(jobs)) return null;
    return list(jobs)
      .filter((job) => job.isListed !== false)
      .map((job) => ({
        description: text(job.descriptionPlain) ?? text(job.descriptionHtml),
        publishedAt: isoDate(job.publishedAt),
        title: text(job.title) ?? '',
        url: text(job.jobUrl) ?? '',
      }));
  },
  greenhouse(data) {
    const jobs = (data as Json | null)?.jobs;
    if (!Array.isArray(jobs)) return null;
    return list(jobs).map((job) => ({
      // The text comes with its tags escaped: decoded, then read as HTML.
      description: text(job.content) && decodeEntities(String(job.content)),
      publishedAt: isoDate(job.first_published ?? job.updated_at),
      title: text(job.title) ?? '',
      url: text(job.absolute_url) ?? '',
    }));
  },
  lever(data) {
    if (!Array.isArray(data)) return null;
    return list(data).map((job) => ({
      description: joined(
        job.descriptionPlain,
        ...list(job.lists).flatMap((item) => [item.text, item.content]),
        job.additionalPlain,
      ),
      publishedAt: isoDate(job.createdAt),
      title: text(job.text) ?? '',
      url: text(job.hostedUrl) ?? '',
    }));
  },
  smartrecruiters(data) {
    const jobs = (data as Json | null)?.content;
    if (!Array.isArray(jobs)) return null;
    return list(jobs).map((job) => {
      const company = text((job.company as Json | null)?.identifier);
      const id = text(job.id);
      return {
        description: null,
        publishedAt: isoDate(job.releasedDate),
        title: text(job.name) ?? '',
        url:
          company && id
            ? `https://jobs.smartrecruiters.com/${encode(company)}/${encode(id)}`
            : '',
      };
    });
  },
  workable(data) {
    const jobs = (data as Json | null)?.jobs;
    if (!Array.isArray(jobs)) return null;
    return list(jobs).map((job) => ({
      description: text(job.description),
      publishedAt: isoDate(job.published_on ?? job.created_at),
      title: text(job.title) ?? '',
      url: text(job.url) ?? text(job.shortlink) ?? '',
    }));
  },
};

/**
 * Every posting a board's feed lists, or null when the answer is not the
 * feed expected (an error page, another format).
 */
export function readBoardFeed(
  kind: BoardKind,
  body: string,
): SeenPosting[] | null {
  if (kind === 'teamtailor') return rssPostings(body);
  let data: unknown;
  try {
    data = JSON.parse(body);
  } catch {
    return null;
  }
  const seen = READERS[kind](data);
  return seen && seen.filter((posting) => posting.title && posting.url);
}

/* ------------------------------------------------------------------ */
/* Welcome to the Jungle                                                */
/* ------------------------------------------------------------------ */

/**
 * Welcome to the Jungle lists every posting online in the sitemaps its
 * robots.txt names: that list is what HQ reads. A posting's page gives its
 * exact title and the website of the company, when the site lets HQ read it.
 */
export const WTTJ_SITEMAP_INDEX =
  'https://www.welcometothejungle.com/sitemaps/index.xml.gz';
const WTTJ_ORIGIN = 'https://www.welcometothejungle.com/';
export const WTTJ_LABEL = 'Welcome to the Jungle';

/** The company pages of Welcome to the Jungle a page links to. */
export function wttjSlugsIn(html: string): string[] {
  const slugs = new Set<string>();
  for (const match of unescapeSlashes(html).matchAll(
    /\bwelcometothejungle\.com\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?companies(?:-v1)?\/([a-z0-9][a-z0-9-]*)/gi,
  )) {
    slugs.add(match[1].toLowerCase());
  }
  return [...slugs];
}

/**
 * The names a business may go by on Welcome to the Jungle when its website
 * doesn't link there: its name and its domain. A guess: the postings found
 * under it only count once a page confirms the company's website.
 */
export function guessWttjSlugs(name: string, domain: string): string[] {
  const slug = (value: string) =>
    plain(value)
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  return [...new Set([slug(name), slug(domain.split('.')[0] ?? '')])].filter(
    (value) => value.length >= 2,
  );
}

/** The sitemaps that list postings, from the index. */
export function wttjJobSitemaps(indexXml: string): string[] {
  return [...indexXml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)]
    .map((match) => decodeEntities(match[1]))
    .filter(
      (url) =>
        url.startsWith(WTTJ_ORIGIN) && /\/job-listings\.[^/]*$/.test(url),
    );
}

export interface WttjJob {
  url: string;
  companySlug: string;
  jobSlug: string;
  /** "fr", "en"… the language of the page. */
  locale: string;
  /** Read from the address; null when the address is only an identifier. */
  title: string | null;
}

/**
 * A title from the address of a posting:
 * "developpeur-react-native-h-f_paris_ACME_x1" → "Developpeur React Native (H/F)".
 */
export function titleFromWttjSlug(jobSlug: string): string | null {
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(jobSlug)) return null;
  const words = (jobSlug.split('_')[0] ?? '')
    .split('-')
    .filter(Boolean)
    .join(' ');
  if (!/[a-z]{2}/i.test(words)) return null;
  const title = words
    .replace(/ (h f|f h)( x)?$/, ' (H/F)')
    .replace(/\breact native\b/g, 'React Native')
    .replace(/\bios\b/g, 'iOS')
    .replace(/\bandroid\b/g, 'Android');
  return title.charAt(0).toUpperCase() + title.slice(1);
}

const WTTJ_JOB =
  /^https:\/\/www\.welcometothejungle\.com\/([a-z]{2}(?:-[a-z]{2})?)\/companies\/([a-z0-9][a-z0-9-]*)\/jobs\/([^/?#]+)$/i;

/** A posting from its address on Welcome to the Jungle, null for any other page. */
export function wttjJobOf(url: string): WttjJob | null {
  const match = WTTJ_JOB.exec(url);
  return match
    ? {
        companySlug: match[2].toLowerCase(),
        jobSlug: match[3],
        locale: match[1].toLowerCase(),
        title: titleFromWttjSlug(match[3]),
        url,
      }
    : null;
}

/** The address of every posting one sitemap lists. */
export function wttjJobUrls(xml: string): string[] {
  const urls: string[] = [];
  for (const match of xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)) {
    const url = decodeEntities(match[1]);
    if (WTTJ_JOB.test(url)) urls.push(url);
  }
  return urls;
}

/** One line per posting: the French page when there is one. */
export function uniqueWttjJobs(jobs: readonly WttjJob[]): WttjJob[] {
  const unique = new Map<string, WttjJob>();
  for (const job of jobs) {
    const key = `${job.companySlug}/${job.jobSlug}`;
    const kept = unique.get(key);
    if (!kept || (kept.locale !== 'fr' && job.locale === 'fr')) {
      unique.set(key, job);
    }
  }
  return [...unique.values()];
}

/**
 * The postings whose page is worth opening, the likeliest first: a title
 * that already counts, then the other developer postings (their text may
 * mention React Native), then those whose address says nothing.
 */
export function wttjCandidates(jobs: readonly WttjJob[]): WttjJob[] {
  const rank = (job: WttjJob) => {
    if (!job.title) return 2;
    if (relevanceOf(job.title)) return 0;
    return isDeveloperTitle(job.title) ? 1 : null;
  };
  return jobs
    .map((job) => ({ job, rank: rank(job) }))
    .filter(
      (entry): entry is { job: WttjJob; rank: number } => entry.rank !== null,
    )
    .sort((a, b) => a.rank - b.rank)
    .map((entry) => entry.job);
}

/* ------------------------------------------------------------------ */
/* What the search says                                                 */
/* ------------------------------------------------------------------ */

/** A place where postings were read, and how many it lists. */
export interface SearchSource {
  label: string;
  count: number;
}

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
};

/** One or two sentences for the person who asked. Pure. */
export function searchNotice(input: {
  domain: string;
  added: readonly { title: string; url: string }[];
  /** Postings already recorded that the search saw online again. */
  refreshed: number;
  sources: readonly SearchSource[];
  /** What could not be read: a site, a board. */
  unreadable: readonly string[];
}): string {
  const { added, refreshed, sources } = input;
  const unreadable = input.unreadable.length
    ? ` Illisible : ${[...new Set(input.unreadable)].join(', ')}.`
    : '';
  const again =
    refreshed === 0
      ? ''
      : refreshed === 1
        ? 'Une offre déjà enregistrée est toujours en ligne.'
        : `${refreshed} offres déjà enregistrées sont toujours en ligne.`;

  if (added.length > 0) {
    return `${
      added.length === 1
        ? 'Une offre trouvée'
        : `${added.length} offres trouvées`
    } : ${added
      .map((posting) => `${posting.title} (${hostOf(posting.url)})`)
      .join(', ')}.${again ? ` ${again}` : ''}${unreadable}`;
  }
  if (again) return `Aucune nouvelle offre. ${again}${unreadable}`;

  const labels = [...new Set(sources.map((source) => source.label))].join(', ');
  const total = sources.reduce((sum, source) => sum + source.count, 0);
  if (total > 0) {
    return `Aucune offre React Native ou mobile parmi ${
      total === 1 ? 'la seule offre lue' : `les ${total} offres lues`
    } (${labels}).${unreadable}`;
  }
  if (sources.length > 0) {
    return `Aucune offre en ligne sur ${labels}.${unreadable}`;
  }
  return `Aucune page d’offres trouvée pour ${input.domain} : ajouter l’offre à la main.${unreadable}`;
}
