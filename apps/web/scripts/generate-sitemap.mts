#!/usr/bin/env node
/**
 * Writes apps/web/public/sitemap.xml before `next build`.
 *
 * Why not next-sitemap: it runs *after* the build and writes into public/,
 * but Vercel has already collected public/ by then, so production kept
 * serving a stale, hand-committed sitemap (and its index listed itself).
 * Generating first means the file ships like any other static asset.
 *
 * Every route comes from the same sources the pages read in
 * getStaticPaths, so a new tool, glossary term or episode lands in the
 * sitemap automatically. New top-level pages are picked up from pages/
 * (Pages Router) and app/ (App Router) while the site is being migrated;
 * add them to EXCLUDED_PAGES if they must stay out of the index.
 *
 * Run with: node apps/web/scripts/generate-sitemap.mts
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import { podcastEpisodes } from '../fixtures/podcast-episodes.fixture.ts';
import { tools } from '../fixtures/tools.fixture.ts';
import {
  isoWeekEnd,
  renderSitemap,
  type SitemapEntry,
  toIsoDate,
} from './sitemap-format.ts';

export { renderSitemap };

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pagesDir = path.join(appDir, 'pages');
const appRouterDir = path.join(appDir, 'app');
const planDir = path.join(appDir, 'content/plan');

/**
 * Pages that exist but must not be indexed. Each of them also renders
 * `noindex`, so keep both in sync (the unit test checks it).
 */
export const EXCLUDED_PAGES = [
  '/404',
  '/brand',
  // HQ: unsubscribe confirmation and the private dashboard.
  '/desabonnement',
  '/hq',
  '/og-preview',
  '/onboarding',
  '/qr',
];

/**
 * Public static pages more than one segment deep. Route discovery skips
 * nested pages (the HQ screens are private), so list them here.
 */
export const NESTED_PUBLIC_PAGES = [
  '/app-mobile-crm/agents-commerciaux',
  '/app-mobile-crm/agriculture',
  '/app-mobile-crm/btp',
  '/app-mobile-crm/courtage',
  '/app-mobile-crm/immobilier',
  '/app-mobile-crm/maintenance',
  '/app-mobile-crm/renovation-energetique',
];

/** Pages Router: pages/foo.tsx → /foo, pages/foo/index.tsx → /foo. */
function pagesRouterRoutes(): string[] {
  if (!fs.existsSync(pagesDir)) return [];
  const routes: string[] = [];
  for (const entry of fs.readdirSync(pagesDir, { withFileTypes: true })) {
    if (entry.isFile() && /\.tsx$/.test(entry.name)) {
      const name = entry.name.replace(/\.tsx$/, '');
      if (name.startsWith('_') || name.startsWith('[')) continue;
      routes.push(name === 'index' ? '/' : `/${name}`);
    } else if (
      entry.isDirectory() &&
      entry.name !== 'api' &&
      fs.existsSync(path.join(pagesDir, entry.name, 'index.tsx'))
    ) {
      routes.push(`/${entry.name}`);
    }
  }
  return routes;
}

/**
 * App Router: app/(en)/page.tsx → /, app/(fr)/bonjour/page.tsx → /bonjour.
 * Route groups `(name)` are not part of the URL. Like the Pages Router
 * list above, only the home page and one-segment routes are returned:
 * dynamic routes come from their data source, and nested static pages
 * (the HQ screens) are private.
 */
function appRouterRoutes(
  dir = appRouterDir,
  segments: string[] = [],
): string[] {
  if (!fs.existsSync(dir)) return [];
  const routes: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isFile() && /^page\.(tsx|jsx|ts|js)$/.test(entry.name)) {
      if (segments.length <= 1) routes.push(`/${segments.join('/')}`);
    } else if (entry.isDirectory()) {
      const { name } = entry;
      // Dynamic segments, private folders, parallel and intercepted routes.
      if (/^[[_@]/.test(name) || name === 'api') continue;
      const isGroup = /^\(.+\)$/.test(name);
      if (isGroup && name.startsWith('(.')) continue;
      routes.push(
        ...appRouterRoutes(
          path.join(dir, name),
          isGroup ? segments : [...segments, name],
        ),
      );
    }
  }
  return routes;
}

/** Static routes of both routers, minus the pages kept out of the index. */
export function staticPageRoutes(): string[] {
  return [
    ...new Set([
      ...pagesRouterRoutes(),
      ...appRouterRoutes(),
      ...NESTED_PUBLIC_PAGES,
    ]),
  ].filter((route) => !EXCLUDED_PAGES.includes(route));
}

function glossaryEntries(): SitemapEntry[] {
  const dir = path.join(appDir, 'content/glossary');
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith('.md'))
    .map((file) => {
      const { data } = matter(fs.readFileSync(path.join(dir, file), 'utf8'));
      return {
        lastmod: toIsoDate(data.updated),
        loc: `/react-native-glossary/${file.replace(/\.md$/, '')}`,
      };
    });
}

function podcastEntries(): SitemapEntry[] {
  // Transcripts render inside the episode page (no separate URL).
  return podcastEpisodes.map((episode) => ({
    lastmod: toIsoDate(episode.published_at),
    loc: `/podcast/${episode.slug}`,
  }));
}

function planEntries(): SitemapEntry[] {
  return fs
    .readdirSync(planDir)
    .filter((file) => file.endsWith('.md'))
    .map((file) => {
      const slug = file.replace(/\.md$/, '');
      return { lastmod: isoWeekEnd(slug), loc: `/plan/${slug}` };
    });
}

function caseStudyEntries(): SitemapEntry[] {
  const dir = path.join(appDir, 'content/customers');
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith('.md'))
    .map((file) => {
      const { data } = matter(fs.readFileSync(path.join(dir, file), 'utf8'));
      return {
        lastmod: toIsoDate(data.date),
        loc: `/customers/${file.replace(/\.md$/, '')}`,
      };
    });
}

export function sitemapEntries(): SitemapEntry[] {
  const entries: SitemapEntry[] = [
    ...staticPageRoutes().map((loc) => ({ loc })),
    ...tools.map((tool) => ({ loc: `/react-native-tools/${tool.slug}` })),
    ...glossaryEntries(),
    ...podcastEntries(),
    ...planEntries(),
    ...caseStudyEntries(),
  ];
  const seen = new Set<string>();
  return entries
    .filter((entry) => !seen.has(entry.loc) && seen.add(entry.loc))
    .sort((a, b) => a.loc.localeCompare(b.loc));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const entries = sitemapEntries();
  const out = path.join(appDir, 'public/sitemap.xml');
  fs.writeFileSync(out, renderSitemap(entries));
  console.log(
    `sitemap: ${entries.length} URLs → ${path.relative(process.cwd(), out)}`,
  );
}
