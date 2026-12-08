import { AppBadge, Button, Hero, Prose, Surface, Text } from '@weshipit/ui';
import { Layout } from '../components/layout';
import { InferGetStaticPropsType } from 'next/types';
import Image from 'next/image';
import Link from 'next/link';
import { formatAppsByCategory } from '../components/french-react-native-apps/format-apps-by-category';
import { linksApi } from '../utils/links';
import kebabCase from 'lodash/kebabCase';
import { useMemo, useState } from 'react';

import {
  filteredApp,
  frenchApp,
  frenchAppsFixture,
} from '../fixtures/french-apps.fixture';

type ViewMode =
  'category' | 'alphabetical' | 'ios' | 'android' | 'web' | 'podcast';

export async function getStaticProps() {
  const records: frenchApp[] = frenchAppsFixture.records.map((record) => ({
    android_url: record.android_url,
    category: record.category,
    ios_url: record.ios_url,
    logo_url: record.logo_url,
    name: record.name,
    podcast_url: record.podcast_url,
    website_url: record.website_url,
  }));

  const categorizedApps = formatAppsByCategory(records);

  categorizedApps.sort((a, b) => a.category.localeCompare(b.category));

  return {
    props: {
      categorizedApps,
    },
  };
}

function AppGrid({ apps }: { apps: filteredApp[] }) {
  if (apps.length === 0) {
    return (
      <Text tone="muted" className="my-12 text-center">
        No applications found for this view.
      </Text>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {apps.map((app) => (
        <Surface key={app.name} radius="2xl" className="overflow-hidden">
          <Image
            src={app.logo_url}
            width={96}
            height={96}
            alt={app.name}
            className="rounded-xl bg-slate-300 dark:bg-slate-700"
          />
          <Text variant="s2" as="h3" className="my-4 ml-1 font-bold">
            {app.name}
          </Text>
          <div className="flex gap-4 flex-wrap">
            {app.website_url && (
              <AppBadge link={app.website_url} platform="web" />
            )}
            {app.ios_url && <AppBadge link={app.ios_url} platform="iOS" />}
            {app.android_url && (
              <AppBadge link={app.android_url} platform="android" />
            )}
            {app.podcast_url && (
              <AppBadge link={app.podcast_url}>🎙️ Podcast</AppBadge>
            )}
          </div>
        </Surface>
      ))}
    </div>
  );
}

export default function FrenchReactNativePage({
  categorizedApps,
}: InferGetStaticPropsType<typeof getStaticProps>) {
  const currentYear = new Date().getFullYear();
  const heroTitle = `French companies using React Native in ${currentYear}`;
  const [viewMode, setViewMode] = useState<ViewMode>('category');

  const allApps = useMemo(() => {
    return categorizedApps.flatMap(
      (category) => category.apps as filteredApp[],
    );
  }, [categorizedApps]);

  const sortedApps = useMemo(() => {
    return [...allApps].sort((a, b) => a.name.localeCompare(b.name));
  }, [allApps]);

  const iosApps = useMemo(
    () => sortedApps.filter((app) => !!app.ios_url),
    [sortedApps],
  );
  const androidApps = useMemo(
    () => sortedApps.filter((app) => !!app.android_url),
    [sortedApps],
  );
  const webApps = useMemo(
    () => sortedApps.filter((app) => !!app.website_url),
    [sortedApps],
  );
  const podcastApps = useMemo(
    () => sortedApps.filter((app) => !!app.podcast_url),
    [sortedApps],
  );

  const viewOptions: { id: ViewMode; label: string }[] = [
    { id: 'category', label: 'Category' },
    { id: 'alphabetical', label: 'Alphabetical' },
    { id: 'ios', label: 'iOS' },
    { id: 'android', label: 'Android' },
    { id: 'web', label: 'Web' },
    { id: 'podcast', label: 'Podcast' },
  ];

  return (
    <Layout
      withFooter
      withContainer
      withHeader
      callToActionLink={{ href: '/', name: 'Work with us' }}
      callToActionButton={{
        href: linksApi.airtable.FRENCH_REACT_NATIVE_APPS_FORM,
        isExternalLink: true,
        name: 'Add your app',
      }}
      seoTitle="React Native Usage Among French Companies"
      ogImageTitle="React Native usage among French companies"
      ogImageKicker="React Native in France"
      ogImageSubline="BlaBlaCar, Doctolib, Ledger, Shine and more"
      seoDescription="Discover how French companies like BlaBlaCar, Doctolib, Ledger, and Shine are harnessing the power of React Native to create robust mobile applications."
    >
      <Hero title={heroTitle} />
      <Prose size="xl" className="my-8">
        <p>
          We are building a list of french iOS and Android apps that are using
          React Native in {currentYear}. If you&apos;re working in a french
          company that uses React Native,{' '}
          <a href={linksApi.airtable.FRENCH_REACT_NATIVE_APPS_FORM}>
            add your app
          </a>{' '}
          to the list.
        </p>
        <p>
          Not sure an app qualifies?{' '}
          <Link href="/is-react-native">
            Check if an app is built with React Native
          </Link>{' '}
          from its Google Play link.
        </p>
      </Prose>

      <div className="my-8 flex justify-start flex-wrap gap-2">
        {viewOptions.map((option) => (
          <Button
            key={option.id}
            onClick={() => setViewMode(option.id)}
            variant={viewMode === option.id ? 'primary' : 'outline'}
            size="md"
          >
            {option.label}
          </Button>
        ))}
      </div>

      <div className="mb-24">
        {viewMode === 'category' && (
          <div className="flex flex-col gap-8">
            {categorizedApps.length > 0 ? (
              categorizedApps.map((category) => (
                <section
                  key={category.category}
                  id={kebabCase(category.category)}
                >
                  <Text
                    variant={'h4'}
                    as={'h2'}
                    className="mb-6 mt-8 capitalize"
                  >
                    {category.category}
                  </Text>
                  <AppGrid apps={category.apps} />
                </section>
              ))
            ) : (
              <Text tone="muted" className="my-12 text-center">
                No applications found.
              </Text>
            )}
          </div>
        )}

        {viewMode === 'alphabetical' && <AppGrid apps={sortedApps} />}
        {viewMode === 'ios' && <AppGrid apps={iosApps} />}
        {viewMode === 'android' && <AppGrid apps={androidApps} />}
        {viewMode === 'web' && <AppGrid apps={webApps} />}
        {viewMode === 'podcast' && <AppGrid apps={podcastApps} />}
      </div>

      <div className="m-auto max-w-4xl py-24">
        <Surface
          className="overflow-hidden my-24 flex flex-col items-center justify-center gap-8 text-center"
          padding="lg"
          radius="2xl"
          variant="primary"
          gradient
        >
          <Text
            variant="h4"
            as="h2"
            className="bg-gradient-to-b from-white to-white/75 bg-clip-text font-bold text-transparent drop-shadow"
          >
            Join the elite network of <br />
            french companies using React Native
          </Text>
          <Text
            variant="p1"
            as="p"
            className="bg-gradient-to-b from-white to-white/75 bg-clip-text tracking-tight text-transparent drop-shadow"
          >
            Showcase your innovation alongside France's most forward-thinking
            tech companies.
          </Text>
          <Button
            href={linksApi.airtable.FRENCH_REACT_NATIVE_APPS_FORM}
            size="xxl"
            variant="outline"
            as="a"
            isExternalLink
          >
            Add your app
          </Button>
        </Surface>
      </div>
    </Layout>
  );
}
