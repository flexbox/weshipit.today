import { Icon } from '@weshipit/ui';
import { Layout } from '../../components/layout';
import Link from 'next/link';
import Head from 'next/head';
import { useState } from 'react';
import { GetStaticPaths, GetStaticProps } from 'next';
import { CheckIcon, LinkIcon } from '@heroicons/react/24/outline';
import { GlossaryMarkdown } from '../../components/glossary-markdown';
import { GlossaryFigure } from '../../components/glossary-figures';
import {
  getAllGlossaryTerms,
  glossaryPageTitle,
  resolveTermSlug,
  type GlossaryTerm,
} from '../../utils/glossary';
import { AUTHOR_SCHEMA, PUBLISHER_SCHEMA } from '../../utils/schema';
import { ServiceLink, serviceForTerm } from '../../utils/glossary-services';
import { tools } from '../../fixtures/tools.fixture';

const SITE_URL = 'https://weshipit.today';
const GLOSSARY_PATH = '/react-native-glossary';

interface TermLink {
  slug: string;
  title: string;
}

interface GlossaryTermPageProps {
  slug: string;
  title: string;
  summary: string;
  content: string;
  termUrl: string;
  aliases: string[];
  articleSchema: object;
  seoDescription: string;
  seoTitle: string;
  mentionedIn: TermLink[];
  relatedTerms: TermLink[];
  relatedTools: { name: string; slug: string }[];
  service: ServiceLink;
  updatedAt: string | null;
  breadcrumbSchema: object;
  nextTerm: TermLink | null;
  definedTermSchema: object;
  previousTerm: TermLink | null;
}

const toTermLink = (term: GlossaryTerm): TermLink => ({
  slug: term.slug,
  title: term.title,
});

export const getStaticPaths: GetStaticPaths = async () => {
  const terms = getAllGlossaryTerms();

  return {
    fallback: false,
    paths: terms.map((term) => ({ params: { uid: term.slug } })),
  };
};

export const getStaticProps: GetStaticProps = async ({ params }) => {
  const slug = params?.uid as string;
  if (!slug) {
    return { notFound: true };
  }

  const terms = getAllGlossaryTerms();
  const index = terms.findIndex((term) => term.slug === slug);

  if (index === -1) {
    return { notFound: true };
  }

  const term = terms[index];
  const previousTerm = index > 0 ? toTermLink(terms[index - 1]) : null;
  const nextTerm =
    index < terms.length - 1 ? toTermLink(terms[index + 1]) : null;

  const relatedTerms: TermLink[] = term.related.map((label) => ({
    slug: resolveTermSlug(label, terms),
    title: label,
  }));

  // Terms rarely link each other explicitly, so derive the reverse index:
  // other definitions that name this one.
  const titlePattern = new RegExp(
    `\\b${term.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`,
    'i',
  );
  const mentionedIn: TermLink[] = terms
    .filter(
      (other) => other.slug !== term.slug && titlePattern.test(other.plainText),
    )
    .map(toTermLink);

  // Tools whose name or description names this term, so a definition leads
  // somewhere you can act on it.
  const relatedTools = tools
    .filter(
      (tool) =>
        tool.slug === term.slug ||
        titlePattern.test(tool.name) ||
        titlePattern.test(tool.description ?? ''),
    )
    .slice(0, 6)
    .map(({ name, slug }) => ({ name, slug }));

  // The hand-written summary beats a truncated body: it is a complete
  // sentence, so it survives being quoted in a SERP or an AI answer.
  const seoDescription =
    term.seoDescription ||
    term.summary ||
    `Learn about ${term.title} in React Native development.`;

  const termUrl = `${SITE_URL}${GLOSSARY_PATH}/${term.slug}`;

  const definedTermSchema = {
    '@context': 'https://schema.org',
    '@id': termUrl,
    '@type': 'DefinedTerm',
    alternateName: term.aliases.length ? term.aliases : undefined,
    author: AUTHOR_SCHEMA,
    dateModified: term.updated ?? undefined,
    description: term.summary || undefined,
    inDefinedTermSet: {
      '@type': 'DefinedTermSet',
      name: 'React Native Glossary',
      url: `${SITE_URL}${GLOSSARY_PATH}`,
    },
    inLanguage: 'en',
    name: term.title,
    publisher: PUBLISHER_SCHEMA,
    url: termUrl,
  };

  // DefinedTerm alone carries no article body. Pairing it with TechArticle
  // gives crawlers the full definition text, the author and the update date.
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    about: { '@id': termUrl },
    articleBody: term.plainText || undefined,
    author: AUTHOR_SCHEMA,
    dateModified: term.updated ?? undefined,
    datePublished: term.updated ?? undefined,
    description: term.summary || undefined,
    headline: `What is ${term.title} in React Native?`,
    inLanguage: 'en',
    isPartOf: {
      '@type': 'CollectionPage',
      name: 'React Native Glossary',
      url: `${SITE_URL}${GLOSSARY_PATH}`,
    },
    mainEntityOfPage: { '@id': termUrl, '@type': 'WebPage' },
    publisher: PUBLISHER_SCHEMA,
    url: termUrl,
    wordCount: term.wordCount,
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        item: `${SITE_URL}${GLOSSARY_PATH}`,
        name: 'React Native Glossary',
        position: 1,
      },
      {
        '@type': 'ListItem',
        item: termUrl,
        name: term.title,
        position: 2,
      },
    ],
  };

  return {
    props: {
      aliases: term.aliases,
      articleSchema,
      breadcrumbSchema,
      content: term.content,
      definedTermSchema,
      mentionedIn,
      nextTerm,
      previousTerm,
      relatedTerms,
      relatedTools,
      seoDescription,
      seoTitle: glossaryPageTitle(term),
      service: serviceForTerm(term.slug),
      slug: term.slug,
      summary: term.summary,
      termUrl,
      title: term.title,
      updatedAt: term.updated,
    },
  };
};

function CopyLinkButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard is unavailable (insecure context, denied permission) — the
      // URL is in the address bar anyway, so fail quietly.
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-live="polite"
      className="mx-auto flex size-10 items-center justify-center rounded-full border border-neutral-300 text-neutral-600 transition hover:border-neutral-400 hover:text-neutral-900 dark:border-neutral-700 dark:text-neutral-400 dark:hover:border-neutral-500 dark:hover:text-neutral-100"
    >
      {copied ? (
        <Icon icon={CheckIcon} />
      ) : (
        <LinkIcon aria-hidden="true" className="size-5" />
      )}
      <span className="sr-only">
        {copied ? 'Link copied' : 'Copy link to this term'}
      </span>
    </button>
  );
}

function MetaRow({
  children,
  label,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[7rem_minmax(0,1fr)] items-baseline gap-4 sm:block">
      <dt className="text-sm text-neutral-400 dark:text-neutral-500">
        {label}
      </dt>
      <dd className="text-sm font-medium text-neutral-900 sm:mt-1 dark:text-neutral-200">
        {children}
      </dd>
    </div>
  );
}

function TermChips({ terms }: { terms: TermLink[] }) {
  return (
    <span className="flex flex-wrap gap-x-2 gap-y-1">
      {terms.map((related) => (
        <Link
          key={related.slug}
          href={`${GLOSSARY_PATH}/${related.slug}`}
          className="underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-900 dark:decoration-neutral-600 dark:hover:decoration-neutral-100"
        >
          {related.title}
        </Link>
      ))}
    </span>
  );
}

export default function GlossaryTermPage({
  aliases,
  articleSchema,
  breadcrumbSchema,
  content,
  definedTermSchema,
  mentionedIn,
  nextTerm,
  previousTerm,
  relatedTerms,
  relatedTools,
  seoDescription,
  seoTitle,
  service,
  slug,
  summary,
  termUrl,
  title,
  updatedAt,
}: GlossaryTermPageProps) {
  const formattedDate = updatedAt
    ? new Intl.DateTimeFormat('en-US', {
        day: 'numeric',
        month: 'long',
        timeZone: 'UTC',
        year: 'numeric',
      }).format(new Date(updatedAt))
    : null;

  return (
    <Layout
      seoTitle={seoTitle}
      seoDescription={seoDescription}
      ogImageTitle={title}
      ogImageKicker="React Native glossary"
      withHeader
      withFooter
    >
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(definedTermSchema),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(articleSchema),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(breadcrumbSchema),
          }}
        />
      </Head>

      <article className="mx-auto max-w-[100rem] px-4 pb-24 sm:px-6">
        {/* Hero: breadcrumb, oversized title, copy link, then the term's facts. */}
        <header className="mt-6 rounded-[2rem] bg-white px-6 py-10 sm:px-12 sm:py-12 dark:bg-neutral-900">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center justify-center gap-2 text-sm"
          >
            <Link
              href={GLOSSARY_PATH}
              className="text-neutral-400 hover:text-neutral-900 dark:text-neutral-500 dark:hover:text-neutral-100"
            >
              Glossary
            </Link>
            <span aria-hidden="true" className="text-neutral-300">
              /
            </span>
            <span className="font-medium text-neutral-900 dark:text-neutral-100">
              {title}
            </span>
          </nav>

          <h1 className="mt-10 text-center font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] text-balance text-neutral-950 sm:mt-12 sm:text-5xl lg:text-6xl dark:text-neutral-100">
            {title}
          </h1>

          {aliases.length > 0 && (
            <p className="mt-3 text-center text-neutral-400 dark:text-neutral-500">
              Also called {aliases.join(', ')}
            </p>
          )}

          <div className="mt-6">
            <CopyLinkButton url={termUrl} />
          </div>

          <dl className="mt-10 grid gap-x-8 gap-y-5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-4">
            <MetaRow label="Part of">
              <Link
                href={GLOSSARY_PATH}
                className="underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-900 dark:decoration-neutral-600 dark:hover:decoration-neutral-100"
              >
                React Native Glossary
              </Link>
            </MetaRow>

            {relatedTerms.length > 0 && (
              <MetaRow label="Related">
                <TermChips terms={relatedTerms} />
              </MetaRow>
            )}

            {mentionedIn.length > 0 && (
              <MetaRow label="Mentioned in">
                <TermChips terms={mentionedIn} />
              </MetaRow>
            )}

            {formattedDate && (
              <MetaRow label="Updated">
                <time dateTime={updatedAt ?? undefined}>{formattedDate}</time>
              </MetaRow>
            )}
          </dl>
        </header>

        {/* Definition */}
        <div className="mx-auto mt-20 max-w-2xl">
          <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-balance text-neutral-950 sm:text-4xl dark:text-neutral-100">
            What is {title} in React Native?
          </h2>

          {/* The lede repeats the summary so the answer is complete within the
              first 40 words — the window an AI answer usually quotes. */}
          <p className="mt-6 text-xl leading-relaxed font-medium text-balance text-neutral-900 sm:text-2xl dark:text-neutral-100">
            {summary}
          </p>

          {/* Interactive figure, for the terms that have one. */}
          <GlossaryFigure slug={slug} className="mt-12 sm:-mx-12 lg:-mx-24" />

          <div className="mt-6 text-lg leading-relaxed text-neutral-700 sm:text-xl [&_a:hover]:text-blue-600 [&_a]:underline [&_a]:underline-offset-2 [&>*+*]:mt-5 dark:text-neutral-300 dark:[&_a:hover]:text-blue-400">
            <GlossaryMarkdown>{content}</GlossaryMarkdown>
          </div>

          <aside className="mt-16 rounded-2xl bg-neutral-100 p-8 dark:bg-neutral-900">
            {relatedTools.length > 0 && (
              <>
                <h2 className="font-display text-xl font-bold text-neutral-950 dark:text-neutral-100">
                  React Native tools for {title}
                </h2>
                <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
                  {relatedTools.map((tool) => (
                    <li key={tool.slug}>
                      <Link
                        href={`/react-native-tools/${tool.slug}`}
                        className="underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-900 dark:decoration-neutral-600 dark:hover:decoration-neutral-100"
                      >
                        {tool.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <h2
              className={`font-display text-xl font-bold text-neutral-950 dark:text-neutral-100${relatedTools.length > 0 ? ' mt-8' : ''}`}
            >
              Need help with {title}?
            </h2>
            <p className="mt-3 text-neutral-700 dark:text-neutral-300">
              {service.pitch}{' '}
              <Link
                href={service.href}
                className="font-semibold underline underline-offset-4"
              >
                See our {service.label}
              </Link>
            </p>
          </aside>

          {/* Prev / next, alphabetically through the glossary. */}
          <nav
            aria-label="Glossary navigation"
            className="mt-20 grid grid-cols-2 gap-8 border-t border-neutral-200 pt-12 dark:border-neutral-800"
          >
            <div>
              {previousTerm && (
                <Link
                  href={`${GLOSSARY_PATH}/${previousTerm.slug}`}
                  className="group block font-display text-2xl font-bold tracking-[-0.03em] text-neutral-400 sm:text-3xl dark:text-neutral-500"
                >
                  <span className="block">Prev:</span>
                  <span className="underline decoration-neutral-300 underline-offset-4 group-hover:text-neutral-900 group-hover:decoration-neutral-900 dark:decoration-neutral-600 dark:group-hover:text-neutral-100 dark:group-hover:decoration-neutral-100">
                    {previousTerm.title}
                  </span>
                </Link>
              )}
            </div>
            <div className="text-right">
              {nextTerm && (
                <Link
                  href={`${GLOSSARY_PATH}/${nextTerm.slug}`}
                  className="group block font-display text-2xl font-bold tracking-[-0.03em] text-neutral-400 sm:text-3xl dark:text-neutral-500"
                >
                  <span className="block">Next:</span>
                  <span className="underline decoration-neutral-300 underline-offset-4 group-hover:text-neutral-900 group-hover:decoration-neutral-900 dark:decoration-neutral-600 dark:group-hover:text-neutral-100 dark:group-hover:decoration-neutral-100">
                    {nextTerm.title}
                  </span>
                </Link>
              )}
            </div>
          </nav>
        </div>
      </article>
    </Layout>
  );
}
