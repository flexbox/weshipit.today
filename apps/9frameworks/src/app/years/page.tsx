import type { Metadata } from 'next';

import { YearBuilder } from '../../components/year-builder';
import { fromYearsParams, resize } from '../../lib/year-state';

const DESCRIPTION =
  'Pick the year you started coding, then your framework of the year for every year since. Share the grid.';

export const metadata: Metadata = {
  alternates: { canonical: '/years' },
  description: DESCRIPTION,
  openGraph: {
    description: DESCRIPTION,
    images: ['/api/og/years?variant=home'],
  },
  title: 'Framework of the year',
};

interface YearsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function YearsPage({ searchParams }: YearsPageProps) {
  const params = await searchParams;
  const state = fromYearsParams(params);
  return (
    <YearBuilder
      fromUrl={Boolean(params.s)}
      // A grid remixed from an older year grows to reach this year.
      initialState={resize(state, state.start)}
    />
  );
}
