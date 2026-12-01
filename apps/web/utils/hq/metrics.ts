import { CHANNELS, type Channel, PROFILES } from './channels';
import { getShipmail } from './shipmail';

/**
 * Audience numbers for /hq/metrics. Nothing runs on a schedule: the
 * "Rafraîchir" button calls `fetchAll()` and stores what came back as
 * snapshots. Each source is fetched on its own and never throws, so one
 * broken source doesn't block the others.
 */
export { CHANNELS, PROFILES, type Channel } from './channels';

export type FetchResult =
  { ok: true; value: number; exact: boolean } | { ok: false; reason: string };

const BROWSER_HEADERS = {
  'Accept-Language': 'en-US,en;q=0.9',
  'User-Agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
};

/** "1.13K" → 1130, "20K" → 20000, "3,454" → 3454, "1.2M" → 1200000. */
export function parseCompactCount(text: string): number | null {
  const match = text.trim().match(/^([\d.,]+)\s*([KkMm])?$/);
  if (!match) return null;
  const [, digits, suffix] = match;
  const multiplier = suffix ? (suffix.toLowerCase() === 'k' ? 1e3 : 1e6) : 1;
  // With a suffix the separator is a decimal point; without, a thousands one.
  const number = suffix
    ? Number(digits.replace(',', '.'))
    : Number(digits.replace(/[.,]/g, ''));
  return Number.isFinite(number) ? Math.round(number * multiplier) : null;
}

/** First "<count> <word>" in a page, e.g. "1.13K subscribers". */
export function findCount(html: string, word: string): FetchResult {
  const match = html.match(new RegExp(`([\\d.,]+\\s*[KkMm]?) ${word}`));
  const value = match ? parseCompactCount(match[1]) : null;
  if (value === null) {
    return { ok: false, reason: `Compteur introuvable dans la page` };
  }
  return { exact: !/[KkMm]/.test(match![1]), ok: true, value };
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

async function get(url: string, label: string, headers = BROWSER_HEADERS) {
  const res = await fetch(url, {
    cache: 'no-store',
    headers,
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
    return findCount(await res.text(), 'subscribers');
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
    return findCount(await res.text(), 'followers');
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
