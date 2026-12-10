import {
  BadgeList,
  Button,
  CompanyLogo,
  NotFound,
  Prose,
  Surface,
  Text,
  ToolList,
  ToolTypeBadge,
} from '@weshipit/ui';
import { Layout } from '../../components/layout';
import { tools } from '../../fixtures/tools.fixture';
import {
  toolPageResult,
  toolStaticPaths,
} from '../../utils/react-native-tools';

import ReactMarkdown from 'react-markdown';
import Link from 'next/link';
import Head from 'next/head';
import isNil from 'lodash/isNil';
import ChevronLeftIcon from '@heroicons/react/20/solid/ChevronLeftIcon';
import { GetStaticPaths, GetStaticProps } from 'next';

export const getStaticPaths: GetStaticPaths = async () =>
  toolStaticPaths(tools);

export const getStaticProps: GetStaticProps = async ({ params }) =>
  toolPageResult(params?.slug as string, tools);

/** ["a", "b", "c"] → "a, b and c". */
function listToSentence(items: string[]): string {
  return items.length > 1
    ? `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
    : (items[0] ?? '');
}

const lowercase = (items: string[]) => items.map((item) => item.toLowerCase());
const platformLabel = (item: string) => (item === 'Web' ? 'the web' : item);

export function ReactNativeSlugPage({
  breadcrumbSchema,
  hasAlternatives,
  recommendedRecords,
  record,
  seoDescription,
  seoTitle,
  softwareAppSchema,
}) {
  if (record === undefined) {
    return (
      <Layout
        seoTitle="Not found"
        seoDescription="This React Native tool page could not be found."
        noindex
        withHeader
        withContainer
      >
        <NotFound />
      </Layout>
    );
  }

  const {
    description,
    description_success,
    features,
    github_url,
    name,
    platform,
    pricing,
    twitter_url,
    type,
    website_url,
  } = record;

  return (
    <Layout
      seoTitle={seoTitle}
      seoDescription={seoDescription}
      ogImageTitle={seoTitle}
      ogImageKicker="React Native tools"
      withHeader
      withFooter
      callToActionLink={{
        href: 'https://flexbox.gumroad.com/l/expo-checklist',
        isExternalLink: true,
        name: 'Expo Launch Checklist',
      }}
      callToActionButton={{ href: '/', name: 'Work with us' }}
      withContainer
    >
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(softwareAppSchema),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(breadcrumbSchema),
          }}
        />
      </Head>
      <div className="mt-4 flex">
        <Link
          href="/react-native-tools"
          className="flex py-4 text-slate-400 hover:text-slate-500 dark:text-slate-500 dark:hover:text-slate-400"
        >
          <div className="flex items-center">
            <ChevronLeftIcon className="mr-2 size-6" />
            Go back
          </div>
        </Link>
      </div>

      <section className="mx-auto my-4 max-w-6xl">
        <div className="grid grid-cols-1 gap-24 pt-6 md:grid-cols-12">
          <div className="col-span-1 md:col-span-8">
            <CompanyLogo name={name} websiteUrl={website_url} size={64} />
            <Text as="h1" variant="h2" className="my-6">
              {/react native/i.test(name) ? name : `${name} for React Native`}
            </Text>

            <div className="mb-4 flex flex-wrap gap-2">
              {type.map((t) => (
                <ToolTypeBadge key={t} type={t} size="sm" />
              ))}
            </div>
            <Prose size="lg" className="mb-12">
              {/* Facts from the record, so every page opens with a summary
                  that is specific to this tool. */}
              <p className="lead">
                {name} works in React Native apps
                {platform && platform.length > 0
                  ? ` on ${listToSentence(platform.map(platformLabel))}`
                  : ''}
                . Category: {listToSentence(type)}.
                {pricing && pricing.length > 0
                  ? ` Pricing: ${listToSentence(lowercase(pricing))}.`
                  : ''}
              </p>
              <ReactMarkdown>{description}</ReactMarkdown>

              {!isNil(description_success) && (
                <>
                  <Text as="h2" variant="s1" className="my-6">
                    When to use {name} in a React Native app
                  </Text>
                  <ReactMarkdown>{description_success}</ReactMarkdown>
                </>
              )}
            </Prose>

            <Surface radius="2xl" className="overflow-hidden">
              {platform && platform.length > 0 && (
                <div className="mb-6">
                  <Text as="h3" variant="p2" className="mb-4">
                    Platforms
                  </Text>
                  <BadgeList tags={platform} />
                </div>
              )}
              {features && features.length > 0 && (
                <div className="mb-6">
                  <Text as="h3" variant="p2" className="mb-4">
                    Features
                  </Text>
                  <BadgeList tags={features} />
                </div>
              )}
              {pricing && pricing.length > 0 && (
                <div>
                  <Text as="h3" variant="p2" className="mb-4">
                    Pricing
                  </Text>
                  <BadgeList tags={pricing} />
                </div>
              )}
            </Surface>
          </div>

          <div className="col-span-1 md:col-span-4">
            <div className="flex flex-col gap-4">
              <Button
                href={website_url}
                variant="outline"
                as="a"
                isExternalLink={true}
                size="xl"
              >
                Visit website
              </Button>
              {github_url && (
                <Button
                  href={github_url}
                  variant="outline"
                  as="a"
                  isExternalLink={true}
                  size="xl"
                >
                  Visit Github
                </Button>
              )}
              {twitter_url && (
                <Button
                  href={twitter_url}
                  variant="outline"
                  as="a"
                  isExternalLink={true}
                  size="xl"
                >
                  Visit Twitter
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {recommendedRecords.length > 0 && (
        <section className="py-12 max-w-6xl mx-auto">
          <Text as="h2" variant="h3" className="my-4">
            {hasAlternatives
              ? `Alternatives to ${name} for React Native`
              : 'Other React Native tools'}
          </Text>

          <ToolList records={recommendedRecords} />
        </section>
      )}
    </Layout>
  );
}

export default ReactNativeSlugPage;
