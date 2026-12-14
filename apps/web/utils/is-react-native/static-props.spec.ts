/** @jest-environment node */

import {
  EXAMPLES,
  INITIAL_INSPECTIONS,
  POPULAR_APPS,
} from '../../fixtures/is-react-native.fixture';
import { inspectAndroidApp } from './inspect-android-app';
import { getStaticProps } from './static-props';

jest.mock('./inspect-android-app');

const inspect = jest.mocked(inspectAndroidApp);

beforeEach(() => {
  inspect.mockReset();
  inspect.mockImplementation(async (packageId) => {
    const seed = INITIAL_INSPECTIONS.find(
      (result) => result.packageId === packageId,
    );
    if (!seed) throw new Error(`Missing seed for ${packageId}`);
    return { ...seed, name: `${seed.name} (live)` };
  });
});

it('builds the complete example page without contacting APK mirrors', async () => {
  const result = await getStaticProps({ revalidateReason: 'build' });
  expect(inspect).not.toHaveBeenCalled();
  expect(result).toEqual({
    props: { results: INITIAL_INSPECTIONS },
    revalidate: 1,
  });
  const ids = new Set([...POPULAR_APPS, ...EXAMPLES].map(({ id }) => id));
  expect(
    new Set(INITIAL_INSPECTIONS.map(({ packageId }) => packageId)),
  ).toEqual(ids);
});

it.each(['stale', 'on-demand', undefined] as const)(
  'refreshes live examples once per app outside builds (%s)',
  async (revalidateReason) => {
    const result = await getStaticProps({ revalidateReason });
    expect(inspect.mock.calls.map(([id]) => id)).toEqual([
      'com.discord',
      'xyz.blueskyweb.app',
      'com.coinbase.android',
      'com.teslamotors.tesla',
      'com.microsoft.office.outlook',
      'com.microsoft.teams',
      'com.planet.centerparcs',
      'com.spotify.music',
    ]);
    expect(result).toMatchObject({
      props: {
        results: INITIAL_INSPECTIONS.map((seed) => ({
          ...seed,
          name: `${seed.name} (live)`,
        })),
      },
      revalidate: 86400,
    });
  },
);

it('rejects failed refreshes so ISR can keep the last successful page', async () => {
  const error = new Error('APK mirror unavailable');
  inspect.mockRejectedValueOnce(error);
  await expect(getStaticProps({ revalidateReason: 'stale' })).rejects.toThrow(
    error,
  );
});
