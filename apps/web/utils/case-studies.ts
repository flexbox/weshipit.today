import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

/**
 * Customer case studies: one markdown file per customer in
 * `content/customers`, named after the customer's slug in
 * `content/customers.ts`. Server only (it reads the file system).
 */
export interface CaseStudy {
  slug: string;
  /** The H1 of the page. */
  title: string;
  /** Without the site suffix, so keep it under 43 characters. */
  seoTitle: string;
  seoDescription: string;
  /** `YYYY-MM-DD`. */
  date: string;
  /** The customer's name and site, for the strip of facts under the title. */
  company?: string;
  website?: string;
  /** Free list of facts about the customer or the work: "Founded", "2021". */
  facts: { label: string; value: string }[];
  faqTitle: string;
  faq: { question: string; answer: string }[];
  /** Markdown body, without the frontmatter. */
  content: string;
}

const dir = () => path.join(process.cwd(), 'content/customers');

export function getCaseStudySlugs(): string[] {
  return fs
    .readdirSync(dir())
    .filter((file) => file.endsWith('.md'))
    .map((file) => file.replace(/\.md$/, ''));
}

/** One case study, or `null` when no file matches the slug. */
export function getCaseStudy(slug: string): CaseStudy | null {
  // Only ever open a file that the folder listing returned.
  if (!getCaseStudySlugs().includes(slug)) return null;

  const { content, data } = matter(
    fs.readFileSync(path.join(dir(), `${slug}.md`), 'utf8'),
  );

  return {
    company: data.company,
    content,
    date: data.date,
    // YAML reads a bare `2021` as a number.
    facts: (data.facts ?? []).map(
      (fact: { label: string; value: unknown }) => ({
        label: fact.label,
        value: String(fact.value),
      }),
    ),
    faq: data.faq ?? [],
    faqTitle: data.faq_title ?? 'Frequently asked questions',
    seoDescription: data.seo_description,
    seoTitle: data.seo_title ?? data.title,
    slug,
    title: data.title,
    website: data.website,
  };
}
