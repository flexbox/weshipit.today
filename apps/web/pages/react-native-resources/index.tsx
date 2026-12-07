import { Layout } from '../../components/layout';
import { resources } from '../../fixtures/resources.fixture';

import { Surface, Text } from '@weshipit/ui';
import {
  DirectoryHero,
  DirectoryHeroHighlight,
  RoadmapSponsorship,
} from '../../components/directory-hero';
import round from 'lodash/round';

/**
 * @deprecated we should use codegen
 */
interface ResourceRecord {
  id: string;
  fields: {
    name: string;
    description?: string;
    type: string[];
    website_url?: string;
    slack_url?: string;
    youtube_url?: string;
    discord_url?: string;
    conference_country?: string;
  };
}

/**
 * @deprecated we should use codegen
 */
type ResourceRecords = ResourceRecord[];

function ResourceList({ records }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {records.map((record: ResourceRecord) => {
        const {
          conference_country,
          description,
          discord_url,
          name,
          slack_url,
          website_url,
          youtube_url,
        } = record.fields;

        return (
          <Surface
            key={record.id}
            className="overflow-hidden rounded-lg shadow-md p-6 hover:shadow-xl transition-shadow duration-300 flex flex-col justify-between"
            radius="3xl"
          >
            <div>
              {conference_country && (
                <Text tone="muted" as="p" variant="p2" className="mb-2">
                  {conference_country}
                </Text>
              )}
              <Text
                as="h3"
                variant="h4"
                className="mb-2 font-semibold text-gray-800"
              >
                {name}
              </Text>

              {description && (
                <Text as="p" variant="p1" className="mb-4 text-gray-600">
                  {description}
                </Text>
              )}
            </div>

            <div className="mt-auto pt-4 flex flex-wrap gap-2">
              {website_url && (
                <a
                  href={website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 text-md font-medium px-4 py-2 rounded-full border border-blue-300 dark:border-blue-700 hover:bg-blue-200 dark:hover:bg-blue-800 hover:border-blue-400 dark:hover:border-blue-600 transition-colors"
                >
                  <span>Website</span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="w-3 h-3 ml-1"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
                    />
                  </svg>
                </a>
              )}
              {youtube_url && (
                <a
                  href={youtube_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300 text-md font-medium px-4 py-2 rounded-full border border-red-300 dark:border-red-700 hover:bg-red-200 dark:hover:bg-red-800 hover:border-red-400 dark:hover:border-red-600 transition-colors"
                >
                  <span>Youtube</span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="w-3 h-3 ml-1"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
                    />
                  </svg>
                </a>
              )}
              {slack_url && (
                <a
                  href={slack_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300 text-md font-medium px-4 py-2 rounded-full border border-purple-300 dark:border-purple-700 hover:bg-purple-200 dark:hover:bg-purple-800 hover:border-purple-400 dark:hover:border-purple-600 transition-colors"
                >
                  <span>Slack</span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="w-3 h-3 ml-1"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
                    />
                  </svg>
                </a>
              )}
              {discord_url && (
                <a
                  href={discord_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300 text-md font-medium px-4 py-2 rounded-full border border-indigo-300 dark:border-indigo-700 hover:bg-indigo-200 dark:hover:bg-indigo-800 hover:border-indigo-400 dark:hover:border-indigo-600 transition-colors"
                >
                  <span>Discord</span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="w-3 h-3 ml-1"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
                    />
                  </svg>
                </a>
              )}
            </div>
          </Surface>
        );
      })}
    </div>
  );
}

export default function ReactNativeResourcesPage({
  records,
}: {
  records: ResourceRecords;
}) {
  const numberOfRecords = round(records.length, -1);

  const guides = records.filter((record) =>
    record.fields.type.includes('Guide'),
  );
  const newsletters = records.filter((record) =>
    record.fields.type.includes('Newsletter'),
  );
  const podcasts = records.filter((record) =>
    record.fields.type.includes('Podcast'),
  );
  const conferences = records.filter((record) =>
    record.fields.type.includes('Conference'),
  );

  return (
    <Layout
      seoTitle={`Learn React Native: ${numberOfRecords}+ Best Resources`}
      seoDescription={`The ${numberOfRecords}+ best resources to learn React Native in 2026: official docs, courses, tutorials, newsletters and podcasts, picked by a React Native agency.`}
      ogImageTitle="React Native Resources"
      ogImageKicker="Free directory"
      withHeader
      withFooter
      navigation={[
        { href: '#guides', name: 'Guides' },
        { href: '#newsletters', name: 'Newsletters' },
        { href: '#podcasts', name: 'Podcasts' },
        { href: '#conferences', name: 'Conferences' },
      ]}
      callToActionButton={{
        href: 'https://github.com/flexbox/weshipit.today/blob/main/apps/web/fixtures/resources.fixture.ts',
        isExternalLink: true,
        name: 'Add resource',
      }}
    >
      <DirectoryHero
        kicker={`Free directory · ${records.length} resources`}
        title={
          <>
            Start mobile app development with{' '}
            <DirectoryHeroHighlight>React Native</DirectoryHeroHighlight>
          </>
        }
        description={
          <>
            The guides, newsletters, podcasts and conferences we recommend to
            every developer starting a React Native app. <RoadmapSponsorship />
          </>
        }
        sections={[
          { href: '#guides', label: 'Guides', count: guides.length },
          {
            href: '#newsletters',
            label: 'Newsletters',
            count: newsletters.length,
          },
          { href: '#podcasts', label: 'Podcasts', count: podcasts.length },
          {
            href: '#conferences',
            label: 'Conferences',
            count: conferences.length,
          },
        ]}
      />

      <div className="mx-auto max-w-screen-xl px-4 pb-12 sm:px-6 grid gap-16 md:gap-24">
        <section id="guides">
          <Text
            as="h2"
            variant="s2"
            className="my-6 pb-2 font-semibold text-gray-800 border-b border-gray-200"
          >
            React Native online resources
          </Text>
          <ResourceList records={guides} />
        </section>

        <section id="newsletters">
          <Text
            as="h2"
            variant="s2"
            className="my-6 pb-2 font-semibold text-gray-800 border-b border-gray-200"
          >
            React Native newsletters
          </Text>
          <ResourceList records={newsletters} />
        </section>

        <section id="podcasts">
          <Text
            as="h2"
            variant="s2"
            className="my-6 pb-2 font-semibold text-gray-800 border-b border-gray-200"
          >
            React Native podcasts
          </Text>
          <ResourceList records={podcasts} />
        </section>

        <section id="conferences">
          <Text
            as="h2"
            variant="s2"
            className="my-6 pb-2 font-semibold text-gray-800 border-b border-gray-200"
          >
            React Native conferences
          </Text>
          <ResourceList records={conferences} />
        </section>
      </div>
    </Layout>
  );
}

export async function getStaticProps() {
  const records = resources.records;

  return {
    props: {
      records,
    },
  };
}
