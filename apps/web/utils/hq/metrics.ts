import { getShipmail } from './shipmail';

/**
 * Audience numbers for /hq/metrics. Nothing runs on a schedule: the
 * "Rafraîchir" button calls `fetchAll()` and stores what came back as
 * snapshots. Each source is fetched on its own and never throws, so one
 * broken source doesn't block the others.
 */
export const CHANNELS = [
  'newsletter',
  'leads',
  'youtube',
  'bluesky',
  'x',
  'linkedin',
] as const;
export type Channel = (typeof CHANNELS)[number];

export const PROFILES = {
  bluesky: 'flexbox.bsky.social',
  linkedin: 'david-leuliette',
  x: 'flexbox_',
  youtube: 'UCO0X5b0mQ4eIHitXHXSFUyw',
} as const;

export type FetchResult =
  { ok: true; value: number; exact: boolean } | { ok: false; reason: string };

const BROWSER_HEADERS = {
  'Accept-Language': 'en-US,en;q=0.9',
  'User-Agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
};

/** "1.13K" → 1130, "20K" → 20000, "3,454" → 3454, "1.2M" → 1200000. */
export function parseCompactCount(text: string): number | null {
  // Starts with a digit, so a lone "." or "," is never a count.
  const match = text.trim().match(/^(\d[\d.,]*)\s*([KkMm])?$/);
  if (!match) return null;
  const [, digits, suffix] = match;
  const multiplier = suffix ? (suffix.toLowerCase() === 'k' ? 1e3 : 1e6) : 1;
  // With a suffix the separator is a decimal point; without, a thousands one.
  const number = suffix
    ? Number(digits.replace(',', '.'))
    : Number(digits.replace(/[.,]/g, ''));
  return Number.isFinite(number) ? Math.round(number * multiplier) : null;
}

/** A count with an optional K/M suffix, as platforms print it. */
const COUNT = String.raw`(\d[\d.,]*\s*[KkMm]?)`;
/** Plain, non-breaking or narrow non-breaking space. */
const SPACE = String.raw`[\s  ]+`;

/**
 * Where each page prints the profile's own count, so a number in a bio or
 * in a "people also viewed" card can't be picked up instead.
 */
export const COUNT_PATTERNS = {
  // The "20K followers" line in the public profile's top card.
  linkedin: new RegExp(
    String.raw`not-first-middot">\s*<span>\s*${COUNT}${SPACE}followers`,
  ),
  // The channel header's metadata row in ytInitialData.
  youtube: new RegExp(`"content":"${COUNT}${SPACE}subscribers"`),
};

/** The count captured by `pattern` (one group), e.g. "1.13K" → 1130. */
export function findCount(html: string, pattern: RegExp): FetchResult {
  const raw = html.match(pattern)?.[1];
  const value = raw ? parseCompactCount(raw) : null;
  if (raw === undefined || value === null) {
    return { ok: false, reason: 'Compteur introuvable dans la page' };
  }
  return { exact: !/[KkMm]/.test(raw), ok: true, value };
}

/**
 * A number typed in by hand: digits, optionally grouped by three with a
 * space, dot or comma ("20 412", "20.412", "20,412"). Anything else, such
 * as "1,5", "1.5K" or blanks, is refused rather than guessed.
 */
export function parseManualCount(text: string): number | null {
  const trimmed = text.trim();
  if (!/^(\d+|\d{1,3}([\s  .,]\d{3})+)$/.test(trimmed)) return null;
  const value = Number(trimmed.replace(/\D/g, ''));
  return Number.isSafeInteger(value) && value <= 2_147_483_647 ? value : null;
}

async function safely(run: () => Promise<FetchResult>): Promise<FetchResult> {
  try {
    return await run();
  } catch (error) {
    console.error('[hq/metrics]', error);
    return {
      ok: false,
      reason: error instanceof Error ? error.message : 'Erreur inconnue',
    };
  }
}

async function get(url: string, label: string) {
  const res = await fetch(url, {
    cache: 'no-store',
    headers: BROWSER_HEADERS,
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`${label} a répondu ${res.status}`);
  return res;
}

/** Subscribed contacts in a Shipmail audience (needs `audiences:read`). */
function shipmailAudience(envName: string): Promise<FetchResult> {
  return safely(async () => {
    const shipmail = getShipmail();
    const id = process.env[envName];
    if (!shipmail || !id) {
      return { ok: false, reason: `SHIPMAIL_API_KEY ou ${envName} manquant` };
    }
    const audience = await shipmail.audiences.get(id);
    return { exact: true, ok: true, value: audience.subscribed_count };
  });
}

/** Public AppView, no key needed. */
function bluesky(): Promise<FetchResult> {
  return safely(async () => {
    const res = await get(
      `https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile?actor=${PROFILES.bluesky}`,
      'Bluesky',
    );
    const profile = (await res.json()) as { followersCount?: number };
    if (typeof profile.followersCount !== 'number') {
      return { ok: false, reason: 'Réponse Bluesky inattendue' };
    }
    return { exact: true, ok: true, value: profile.followersCount };
  });
}

/** The channel page; YouTube only ever shows a rounded count. */
function youtube(): Promise<FetchResult> {
  return safely(async () => {
    const res = await get(
      `https://www.youtube.com/channel/${PROFILES.youtube}`,
      'YouTube',
    );
    return findCount(await res.text(), COUNT_PATTERNS.youtube);
  });
}

/**
 * x.com shows nothing without a login, so this goes through FxTwitter, a
 * free unofficial mirror. It may break; type the number in by hand then.
 */
function x(): Promise<FetchResult> {
  return safely(async () => {
    // FxTwitter answers "User not found" now and then: try a few times.
    let reason = '';
    for (let attempt = 0; attempt < 3; attempt++) {
      const res = await fetch(`https://api.fxtwitter.com/${PROFILES.x}`, {
        cache: 'no-store',
        headers: BROWSER_HEADERS,
        signal: AbortSignal.timeout(10_000),
      });
      const data = (await res.json().catch(() => ({}))) as {
        message?: string;
        user?: { followers?: number };
      };
      if (typeof data.user?.followers === 'number') {
        return { exact: true, ok: true, value: data.user.followers };
      }
      reason = `FxTwitter : ${data.message ?? res.status}`;
    }
    return { ok: false, reason };
  });
}

/**
 * The public profile page shows a rounded count ("20K followers"). LinkedIn
 * often blocks server IPs: the exact number is in LinkedIn analytics, typed
 * in by hand.
 */
function linkedin(): Promise<FetchResult> {
  return safely(async () => {
    const res = await get(
      `https://www.linkedin.com/in/${PROFILES.linkedin}/`,
      'LinkedIn',
    );
    return findCount(await res.text(), COUNT_PATTERNS.linkedin);
  });
}

export async function fetchAll(): Promise<Record<Channel, FetchResult>> {
  const [newsletter, leads, yt, bsky, xResult, li] = await Promise.all([
    shipmailAudience('SHIPMAIL_NEWSLETTER_AUDIENCE_ID'),
    shipmailAudience('SHIPMAIL_LEADS_AUDIENCE_ID'),
    youtube(),
    bluesky(),
    x(),
    linkedin(),
  ]);
  return {
    bluesky: bsky,
    leads,
    linkedin: li,
    newsletter,
    x: xResult,
    youtube: yt,
  };
}
