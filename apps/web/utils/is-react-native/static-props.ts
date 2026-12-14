import type { GetStaticProps } from 'next';
import {
  EXAMPLES,
  INITIAL_INSPECTIONS,
  POPULAR_APPS,
} from '../../fixtures/is-react-native.fixture';
import {
  inspectAndroidApp,
  type AndroidAppInspection,
} from './inspect-android-app';

export interface IsReactNativeProps {
  results: AndroidAppInspection[];
}

export const getStaticProps: GetStaticProps<IsReactNativeProps> = async ({
  revalidateReason,
}) => {
  if (revalidateReason === 'build') {
    // Serve verified examples immediately, then refresh in the background on
    // the first visit. Deployments never wait for APK mirrors.
    return { props: { results: INITIAL_INSPECTIONS }, revalidate: 1 };
  }
  const ids = new Set([
    ...POPULAR_APPS.map((app) => app.id),
    ...EXAMPLES.map((example) => example.id),
  ]);
  // Let refresh errors reach Next.js so ISR retains the last successful page.
  const results = await Promise.all([...ids].map(inspectAndroidApp));

  return {
    props: { results },
    revalidate: 86400,
  };
};
