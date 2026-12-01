import { ArrowUpRightIcon } from '@heroicons/react/16/solid';
import { Faq } from '@weshipit/ui/faq/faq';
import { Prose } from '@weshipit/ui/prose/prose';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { JsonLd } from '../../../../components/json-ld';
import { LinkedInOgImage } from '../../../../components/linkedin-og-image';
import { PageShell } from '../../../../components/page-shell';
import {
  CaseStudy,
  getCaseStudy,
  getCaseStudySlugs,
} from '../../../../utils/case-studies';
import {
  buildMetadata,
  PageSeo,
  SITE_URL,
} from '../../../../utils/seo/metadata';

interface CaseStudyPageProps {
  params: Promise<{ slug: string }>;
}

// Case studies are files in the repo: any other slug is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getCaseStudySlugs().map((slug) => ({ slug }));
}

const seoFor = (study: CaseStudy): PageSeo => ({
  ogImageKicker: 'Customer story',
  ogImageTitle: study.title,
  path: `/customers/${study.slug}`,
  seoDescription: study.seoDescription,
  seoTitle: study.seoTitle,
});

export async function generateMetadata({
  params,
}: CaseStudyPageProps): Promise<Metadata> {
  const study = getCaseStudy((await params).slug);
  return study ? buildMetadata(seoFor(study)) : {};
}

export default async function CaseStudyPage({ params }: CaseStudyPageProps) {
  const study = getCaseStudy((await params).slug);
  if (!study) notFound();

  const url = `${SITE_URL}/customers/${study.slug}`;

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    author: {
      '@type': 'Person',
      name: 'David Leuliette',
      url: `${SITE_URL}/about`,
    },
    datePublished: study.date,
    description: study.seoDescription,
    headline: study.title,
    mainEntityOfPage: { '@id': url, '@type': 'WebPage' },
    publisher: {
      '@type': 'Organization',
      name: 'weshipit.today',
      url: SITE_URL,
    },
    url,
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: study.faq.map(({ answer, question }) => ({
      '@type': 'Question',
      acceptedAnswer: { '@type': 'Answer', text: answer },
      name: question,
    })),
  };

  return (
    <PageShell
      withHeader
      withFooter
      callToActionButton={{ href: '/', name: 'Work with us' }}
    >
      <LinkedInOgImage seo={seoFor(study)} />
      <JsonLd data={articleSchema} />
      {study.faq.length > 0 && <JsonLd data={faqSchema} />}

      <article className="mx-auto max-w-3xl px-6 py-16">
        <Prose className="prose-headings:text-balance prose-p:text-pretty">
          <p>
            <Link href="/customers">Customer stories</Link>
          </p>
          <h1>{study.title}</h1>
          {(study.company || study.facts.length > 0) && (
            <dl className="not-prose my-10 grid grid-cols-2 gap-x-8 gap-y-6 border-y border-slate-900/10 py-6 text-sm sm:flex sm:justify-between dark:border-white/10">
              {study.company && (
                <div>
                  <dt className="font-medium text-slate-900 dark:text-white">
                    {study.company}
                  </dt>
                  {study.website && (
                    <dd className="mt-1">
                      <a
                        href={study.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-slate-600 transition-colors duration-150 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                      >
                        {new URL(study.website).hostname.replace(/^www\./, '')}
                        <ArrowUpRightIcon className="size-3.5" aria-hidden />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    </dd>
                  )}
                </div>
              )}
              {study.facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="font-medium text-slate-900 dark:text-white">
                    {fact.label}
                  </dt>
                  <dd className="mt-1 text-slate-600 dark:text-slate-400">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              a: ({ children, href = '' }) =>
                href.startsWith('/') ? (
                  <Link href={href}>{children}</Link>
                ) : (
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    {children}
                  </a>
                ),
              // A pull quote: out of the prose styles, set in the display
              // face, with the opening mark hanging above it.
              blockquote: ({ children }) => (
                <blockquote className="not-prose my-14 font-display text-2xl leading-snug font-bold tracking-tight text-balance text-slate-900 sm:text-3xl sm:leading-snug dark:text-white">
                  <span
                    aria-hidden
                    className="block h-10 text-7xl leading-none text-blue-600 dark:text-blue-400"
                  >
                    “
                  </span>
                  {children}
                </blockquote>
              ),
            }}
          >
            {study.content}
          </ReactMarkdown>
        </Prose>

        {/* The questions line up with the text: the negative margin makes
            room for the padding of their hover background. */}
        {study.faq.length > 0 && (
          <div className="-mx-4 max-w-[calc(65ch+2rem)]">
            <Faq
              faqs={study.faq.map((item, index) => ({
                ...item,
                id: `faq-${index + 1}`,
              }))}
              title={study.faqTitle}
            />
          </div>
        )}
      </article>
    </PageShell>
  );
}
