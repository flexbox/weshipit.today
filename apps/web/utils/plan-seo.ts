import type { GlossaryTerm } from './glossary';

/** "React Native weekly action plan: A, B, and C." → ["A", "B", "C"]. */
export function planTopics(description: string): string[] {
  const list = description.includes(':')
    ? description.slice(description.indexOf(':') + 1)
    : description;
  return list
    .replace(/\.\s*$/, '')
    .split(/,\s*(?:and\s+)?/)
    .map((topic) => topic.trim())
    .filter(Boolean);
}

/** "2026-W07" + "React Native 0.84 & Hermes V1" → title without site suffix (≤ 43). */
export function planSeoTitle(slug: string, seoTitle?: string): string {
  const week = slug.replace(/^\d{4}-/, '').toUpperCase();
  return seoTitle ? `${seoTitle} · Plan ${week}` : `React Native Plan ${slug}`;
}

/** H1: keeps the "React Native Roadmap" series name, adds what the week is about. */
export function planHeading(slug: string, seoTitle?: string): string {
  return seoTitle
    ? `React Native Roadmap ${slug}: ${seoTitle}`
    : `React Native Roadmap ${slug}`;
}

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/**
 * First day of the plan's week, e.g. "Feb 9, 2026". Read from the plan's
 * own "Week of …" line (some files don't follow ISO numbering); falls back
 * to the Monday of the ISO week in the slug.
 */
export function weekStartLabel(slug: string, weekLine = ''): string {
  const stated = weekLine.match(/([A-Z][a-z]+)\s+(\d{1,2})\D[^]*?(\d{4})/);
  const month = stated && MONTHS.find((m) => stated[1].startsWith(m));
  if (stated && month) return `${month} ${Number(stated[2])}, ${stated[3]}`;

  const match = slug.match(/^(\d{4})-W(\d{1,2})$/i);
  if (!match) return '';
  const jan4 = new Date(Date.UTC(Number(match[1]), 0, 4));
  const monday = new Date(jan4);
  monday.setUTCDate(
    jan4.getUTCDate() -
      (jan4.getUTCDay() || 7) +
      1 +
      (Number(match[2]) - 1) * 7,
  );
  return monday.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
    year: 'numeric',
  });
}

/**
 * Meta description from the week and its topics, keeping whole topics only
 * and staying within 155 characters.
 */
export function planSeoDescription(
  slug: string,
  topics: string[],
  weekLine = '',
): string {
  const start = weekStartLabel(slug, weekLine);
  const prefix = start
    ? `React Native plan, week of ${start}: `
    : 'React Native weekly action plan: ';
  for (let count = topics.length; count > 0; count--) {
    const text = `${prefix}${topics.slice(0, count).join(', ')}.`;
    if (text.length <= 155) return text;
  }
  return `${prefix}${topics[0] ?? ''}`.slice(0, 154) + '…';
}

/**
 * Glossary terms named in the plan, so each week links into the reference
 * pages. Case-sensitive on the term as written ("Hermes", "EAS") to skip
 * everyday words like "context" or "keys".
 */
export function glossaryTermsIn(
  text: string,
  terms: Pick<GlossaryTerm, 'aliases' | 'slug' | 'title'>[],
  max = 10,
): { slug: string; title: string }[] {
  const wordOrHyphen = /[\w-]/;
  const candidates = new Map<string, { name: string; termIndex: number }[]>();
  const firstIndices = terms.map(() => -1);
  terms.forEach((term, termIndex) => {
    for (const name of [term.title, ...(term.aliases ?? [])]) {
      if (name.length < 3) continue;
      const prefix = name.match(/^[\w-]+|^[^\w-]/)![0];
      const names = candidates.get(prefix) ?? [];
      names.push({ name, termIndex });
      candidates.set(prefix, names);
    }
  });

  const punctuation = [...candidates.keys()]
    .filter((prefix) => !wordOrHyphen.test(prefix))
    .map((prefix) => prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('');
  // Scan once using ASCII word/hyphen boundaries. Only visit punctuation that
  // can begin a name (e.g. "." for ".NET"), rather than every space in the plan.
  const tokens = new RegExp(
    punctuation ? `[\\w-]+|[${punctuation}]` : '[\\w-]+',
    'g',
  );
  let matched = 0;
  for (const token of text.matchAll(tokens)) {
    const names = candidates.get(token[0]);
    if (!names) continue;
    const index = token.index;
    if (wordOrHyphen.test(text.charAt(index - 1))) continue;
    for (const { name, termIndex } of names) {
      if (
        firstIndices[termIndex] < 0 &&
        text.startsWith(name, index) &&
        !wordOrHyphen.test(text.charAt(index + name.length))
      ) {
        firstIndices[termIndex] = index;
        matched++;
      }
    }
    // Finish this position's ties before stopping; later matches cannot rank
    // ahead of these. Negative limits need all matches for slice's end offset.
    if (max > 0 && matched >= max) break;
  }

  return terms
    .map((term, termIndex) => ({ index: firstIndices[termIndex], term }))
    .filter(({ index }) => index >= 0)
    .sort((a, b) => a.index - b.index)
    .slice(0, max)
    .map(({ term }) => ({ slug: term.slug, title: term.title }));
}
