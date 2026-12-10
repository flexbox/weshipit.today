/**
 * Pure helpers of scripts/generate-sitemap.mts: dates and XML. Kept in a .ts
 * file so jest can test them (the generator itself is a Node ESM script).
 */

export const SITE_URL = 'https://weshipit.today';

export interface SitemapEntry {
  loc: string;
  /** YYYY-MM-DD content date. Omitted when we have no real date. */
  lastmod?: string;
}

export function toIsoDate(value: unknown): string | undefined {
  if (value instanceof Date && !Number.isNaN(value.getTime()))
    return value.toISOString().slice(0, 10);
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value))
    return value.slice(0, 10);
  return undefined;
}

/** Sunday of an ISO week (`2026-W21`): the plan is complete by then. */
export function isoWeekEnd(slug: string): string | undefined {
  const match = slug.match(/^(\d{4})-W(\d{1,2})$/i);
  if (!match) return undefined;
  const jan4 = new Date(Date.UTC(Number(match[1]), 0, 4));
  const monday = new Date(jan4);
  monday.setUTCDate(
    jan4.getUTCDate() -
      (jan4.getUTCDay() || 7) +
      1 +
      (Number(match[2]) - 1) * 7,
  );
  monday.setUTCDate(monday.getUTCDate() + 6);
  return monday.toISOString().slice(0, 10);
}

export const escapeXml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function renderSitemap(entries: SitemapEntry[]): string {
  const urls = entries.map(({ lastmod, loc }) => {
    const url = escapeXml(`${SITE_URL}${loc === '/' ? '' : loc}`);
    return `  <url><loc>${url}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}
