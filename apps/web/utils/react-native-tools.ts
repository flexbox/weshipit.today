import take from 'lodash/take';
import type { Tool } from '../fixtures/tools.fixture';

/**
 * Pure logic of the React Native tools directory (pages/react-native-tools),
 * kept out of the pages so it can be tested: Next treats every file under
 * pages/ as a route.
 */

export const TOOLS_PATH = '/react-native-tools';
const TOOLS_URL = `https://weshipit.today${TOOLS_PATH}`;

/** Plain text for meta descriptions and schema: no markdown syntax left. */
export function stripMarkdown(md: string): string {
  return md
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // [text](url) -> text
    .replace(/(\*\*|__|\*|_|`)/g, '') // emphasis + code markers
    .replace(/^\s*\d+\.\s+/gm, '') // numbered-list markers
    .replace(/^\s*[-*+]\s+/gm, '') // bullet markers
    .replace(/\s+/g, ' ') // newlines/multi-space -> single space
    .trim();
}

/**
 * Cuts at the last space before `max` and adds an ellipsis. Never longer
 * than `max`: text with no space to cut at loses one more character to
 * make room for the ellipsis.
 */
export function truncateAtWord(text: string, max: number): string {
  if (text.length <= max) {
    return text;
  }
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > 0 ? lastSpace : max - 1)}…`;
}

/** "React Native MMKV for React Native" reads like a typo. */
export function toolHeading(name: string): string {
  return /react native/i.test(name) ? name : `${name} for React Native`;
}

/** The tool's meta description: its override, or ~155 characters of prose. */
export function toolSeoDescription(
  record: Pick<
    Tool,
    'description' | 'description_success' | 'name' | 'seo_description'
  >,
): string {
  const plainDesc = stripMarkdown(
    record.description || record.description_success || '',
  );
  const prefix = toolHeading(record.name);
  return (
    record.seo_description ||
    (plainDesc
      ? `${prefix} — ${truncateAtWord(plainDesc, 155 - prefix.length - 3)}`
      : `${prefix}.`)
  );
}

/**
 * Tools linked from a tool page. Same-category tools first: they are the
 * real alternatives, and linking siblings to each other is what gives these
 * pages internal links.
 */
export function recommendTools(allTools: Tool[], record: Tool) {
  const { slug } = record;
  const sameType = allTools.filter(
    (r) => r.slug !== slug && r.type.some((t) => record.type.includes(t)),
  );
  const others = allTools.filter(
    (r) => r.slug !== slug && !r.type.some((t) => record.type.includes(t)),
  );
  const alternatives = take(sameType, 6);
  const recommendedRecords =
    alternatives.length >= 3
      ? alternatives
      : take([...alternatives, ...others], 3);
  return { alternatives, recommendedRecords };
}

/** getStaticPaths: unknown slugs render on demand so they can redirect. */
export function toolStaticPaths(allTools: Tool[]) {
  const paths = allTools
    .filter((r) => r.slug)
    .map((r) => ({ params: { slug: r.slug } }));
  return { fallback: 'blocking' as const, paths };
}

/**
 * getStaticProps of a tool page. A tool we removed from the directory sends
 * visitors and link equity to the directory rather than a dead end.
 */
export function toolPageResult(slug: string, allTools: Tool[]) {
  const record = allTools.find((r) => r.slug === slug);

  if (!record) {
    return {
      redirect: { destination: TOOLS_PATH, permanent: true },
    } as const;
  }

  const { description, description_success, name, platform, website_url } =
    record;

  const plainDesc = stripMarkdown(description || description_success || '');
  const seoDescription = toolSeoDescription(record);
  const seoTitle = record.seo_title || toolHeading(name);
  const { alternatives, recommendedRecords } = recommendTools(allTools, record);

  const toolUrl = `${TOOLS_URL}/${slug}`;

  const softwareAppSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    applicationCategory: 'DeveloperApplication',
    description: plainDesc ? truncateAtWord(plainDesc, 300) : null,
    name,
    operatingSystem: platform?.join(', ') || null,
    url: website_url || null,
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        item: TOOLS_URL,
        name: 'React Native Tools',
        position: 1,
      },
      {
        '@type': 'ListItem',
        item: toolUrl,
        name,
        position: 2,
      },
    ],
  };

  return {
    props: {
      breadcrumbSchema,
      hasAlternatives: alternatives.length > 0,
      recommendedRecords,
      record,
      seoDescription,
      seoTitle,
      softwareAppSchema,
    },
    revalidate: 86400,
  };
}

type ToolFilter = { searchTerm?: string; toolType?: string };
type Filterable = Pick<Tool, 'type'> & { description?: string };

/** The directory's type filter (`?type=`) and search box. */
export function filterTools(records: Tool[], filter: ToolFilter): Tool[];
export function filterTools<T extends Filterable>(
  records: T[],
  filter: ToolFilter,
): T[];
export function filterTools<T extends Filterable>(
  records: T[],
  { searchTerm, toolType }: ToolFilter,
): T[] {
  return records.filter((record) => {
    const matchesType = toolType
      ? record.type.some((t) => t.toLowerCase() === toolType.toLowerCase())
      : true;
    const matchesSearch = searchTerm
      ? record.description?.toLowerCase().includes(searchTerm.toLowerCase())
      : true;
    return matchesType && matchesSearch;
  });
}
