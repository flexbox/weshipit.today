import type { MetadataRoute } from 'next';

// Pure builders behind sitemap.ts and robots.ts, parameterised by the site URL
// so they can be tested against any host.

// /g and /y are left out on purpose: every shared grid is a query-string variant of
// the same page, so listing them would only feed crawlers duplicate content.
export function buildSitemap(siteUrl: string): MetadataRoute.Sitemap {
  return [
    { changeFrequency: 'monthly', priority: 1, url: siteUrl },
    { changeFrequency: 'monthly', priority: 0.8, url: `${siteUrl}/create` },
    { changeFrequency: 'monthly', priority: 0.8, url: `${siteUrl}/years` },
  ];
}

// /api/og stays crawlable: social card scrapers honour robots.txt and need it
// to render share previews.
export function buildRobots(siteUrl: string): MetadataRoute.Robots {
  return {
    host: siteUrl,
    rules: { allow: '/', userAgent: '*' },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
