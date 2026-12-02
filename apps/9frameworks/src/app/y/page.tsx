import type { Metadata } from 'next';
import Link from 'next/link';

import { YearGrid } from '../../components/year-grid';
import {
  countPicked,
  fromYearsParams,
  toYearsParams,
  yearsHeading,
} from '../../lib/year-state';
import { YEARS_SHARE_TEXT } from '../../lib/site';

interface SharedYearsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({
  searchParams,
}: SharedYearsPageProps): Promise<Metadata> {
  const state = fromYearsParams(await searchParams);
  const heading = yearsHeading(state);
  return {
    description: YEARS_SHARE_TEXT,
    openGraph: {
      description: YEARS_SHARE_TEXT,
      images: [`/api/og/years?${toYearsParams(state)}`],
      title: heading,
    },
    // Query-string variants of one page: keep them out of the index.
    robots: { follow: true, index: false },
    title: heading,
  };
}

export default async function SharedYearsPage({
  searchParams,
}: SharedYearsPageProps) {
  const state = fromYearsParams(await searchParams);
  const query = toYearsParams(state);

  return (
    <section className="mx-auto flex max-w-5xl flex-col items-center px-5 pt-8 pb-16 text-center">
      <p className="font-mono text-sm text-accent">
        $ git log --since={state.start}
      </p>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-balance text-zinc-50 sm:text-4xl">
        {yearsHeading(state)}
      </h1>
      <p className="mt-2 text-zinc-500">one framework for every year of code</p>

      <div className="mt-8 w-full">
        {countPicked(state.picks) > 0 ? (
          <YearGrid state={state} />
        ) : (
          <p className="text-zinc-500">This grid is empty.</p>
        )}
      </div>

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link
          className="rounded-full bg-accent px-6 py-3 font-semibold text-page transition-transform hover:-translate-y-0.5"
          href="/years"
        >
          Build your own →
        </Link>
        <Link
          className="rounded-full border border-white/10 px-6 py-3 font-medium text-zinc-200 transition-colors hover:border-white/30"
          href={`/years?${query}`}
        >
          Remix this grid
        </Link>
      </div>
    </section>
  );
}
