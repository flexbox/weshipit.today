import { LinkButton } from '@weshipit/ui/button/link-button';
import { Surface } from '@weshipit/ui/surface/surface';
import { Prose } from '@weshipit/ui/prose/prose';
import { Text } from '@weshipit/ui/text/text';
import type { Metadata } from 'next';
import Link from 'next/link';
import { IphoneDuoReadiness } from '../../../components/iphone-duo-readiness';
import { JsonLd } from '../../../components/json-ld';
import { LinkedInOgImage } from '../../../components/linkedin-og-image';
import { PageShell } from '../../../components/page-shell';
import {
  IPHONE_DUO_PATH,
  IPHONE_DUO_READINESS,
} from '../../../utils/audits/iphone-duo';
import { buildMetadata, PageSeo } from '../../../utils/seo/metadata';

const SEO: PageSeo = {
  ogImageKicker: 'Free tool',
  ogImageSubline: 'Readiness score in 3 minutes',
  ogImageTitle: 'Ready for the iPhone Duo?',
  path: IPHONE_DUO_PATH,
  seoDescription:
    '12 questions to find out if your React Native app is ready for the iPhone Duo: vertical rail, resizing window, fold and foundation. Your score instantly, then the effort estimate in dev days and an ordered plan by email.',
  seoTitle: 'iPhone Duo readiness check for React Native apps',
};

export const metadata: Metadata = buildMetadata(SEO);

const FAQ_ITEMS = [
  {
    answer:
      'Three things. iOS 27 moves the status bar, tab bar and toolbar into a vertical rail on one edge of the open screen, which needs an 84 pt inset on the left or the right. The window size becomes variable: it changes when the device folds, and drops to 469 pt wide for the left window in Split View. And the fold is a reserved region, separate from the safe areas, where nothing important should be read or tapped.',
    question: 'What does the iPhone Duo change for a React Native app?',
  },
  {
    answer:
      'Not for the app to run, but to adapt it properly. React Native 0.88 adds SceneDelegate support, required by the UIScene lifecycle of the iOS 27 SDK. Expo SDK 58 brings the dedicated APIs: expo-hinge for the hinge angle, useVerticalBarEdgeIOS() in expo-status-bar for the rail state, and ArrangementView in @expo/ui/swift-ui for two-pane layouts. Without Expo, you write each of these APIs natively.',
    question: 'Do I need React Native 0.88 and Expo SDK 58?',
  },
  {
    answer:
      'Xcode 27.1 ships with the iOS 27.1 simulator runtime and the iPhone Duo simulator. In Xcode 27, Device Hub replaces Simulator.app. Know the simulator limits: StandBy is not available, and neither are most app extensions. Test hinge poses with useHinge(), which returns closed, partiallyOpen, fullyOpen or unknown.',
    question: 'How do I test my app on the iPhone Duo without the device?',
  },
  {
    answer:
      'The app still launches: nothing breaks at build time. What degrades is visible on the open screen: a stretched phone design, content under the rail, a floating button out of reach, a form across the fold. And on iOS 27 an orientation lock is only a preference: lockAsync can be refused and requireFullScreen no longer opts you out of resizing.',
    question: 'What happens if we do nothing?',
  },
];

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ_ITEMS.map(({ answer, question }) => ({
    '@type': 'Question',
    acceptedAnswer: { '@type': 'Answer', text: answer },
    name: question,
  })),
};

export default function IphoneDuoReadinessPage() {
  return (
    <PageShell withHeader withFooter withContainer>
      <LinkedInOgImage seo={SEO} />
      <JsonLd data={faqSchema} />

      <div className="mt-12">
        <IphoneDuoReadiness headingAs="h1" />
      </div>

      <div className="mt-24 grid gap-8 lg:grid-cols-2">
        <Prose>
          <h2>Why now</h2>
          <p>
            Apple released the iPhone Duo, its first foldable iPhone, on October
            23, 2026. Four days earlier, React Native 0.88 added the{' '}
            <code>SceneDelegate</code> support that the <code>UIScene</code>{' '}
            lifecycle of the iOS 27 SDK requires, and Expo SDK 58 shipped with
            the hinge, rail and reserved region APIs of iOS 27.1.
          </p>
          <p>
            The ecosystem caught up within days: react-native-screens 4.30 and
            Radon 1.20 added support for the device and its simulator, and React
            Navigation 8 added the iOS 27 “prominent” tab. The tools are ready.
            What is left to decide is the schedule: how many screens to adapt,
            and in which sprint.
          </p>
          <p>
            Your build keeps passing on a foldable. What shows is every screen
            designed for a single phone width, starting with the first
            screenshot a user posts.
          </p>
        </Prose>
        <Prose>
          <h2>How the score works</h2>
          <p>
            You start at 100 points and each answer takes some away. The four
            risk areas add up to exactly 100 points:
          </p>
          <ul>
            <li>
              <strong>Vertical rail, 30 points</strong>: horizontal safe areas,
              absolutely positioned elements, the kind of tab bar
            </li>
            <li>
              <strong>Resizing window, 28 points</strong>: how you read the
              width, fixed widths, testing in a narrow window
            </li>
            <li>
              <strong>The fold, 22 points</strong>: centered content, carousels,
              two-pane layout
            </li>
            <li>
              <strong>Foundation, 20 points</strong>: React Native version, Expo
              SDK, orientation lock
            </li>
          </ul>
          <p>
            Effort is calculated separately. Each answer has its own cost: a
            fixed cost for one-off work (tab bar, upgrade, testing), or a cost
            per screen for layout passes, for example 0.12 dev days per screen
            if your horizontal margins are hard-coded. We add 15% for testing,
            then divide by your number of developers at 3.5 productive dev days
            a week.
          </p>
          <p>
            Moving to a two-pane layout is priced separately, as an optional
            investment.
          </p>
          <p>
            For other free checks, take our{' '}
            <Link href="/react-native-security-audit">
              React Native security audit
            </Link>{' '}
            or the{' '}
            <Link href="/react-native-swift-package-manager-migration">
              Swift Package Manager readiness check
            </Link>
            .
          </p>
        </Prose>
      </div>

      <div className="mt-24 mb-12">
        <Prose>
          <h2>Frequently asked questions</h2>
        </Prose>
        <dl className="mt-6 space-y-8">
          {FAQ_ITEMS.map(({ answer, question }) => (
            <div key={question}>
              <dt className="text-balance text-base font-semibold text-gray-900 dark:text-gray-100">
                {question}
              </dt>
              <dd className="mt-2 text-pretty text-base text-gray-600 dark:text-gray-400">
                {answer}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mx-auto mb-24 max-w-4xl">
        <Surface
          className="overflow-hidden flex flex-col items-center justify-center gap-6 text-center"
          padding="xl"
          radius="2xl"
          variant="primary"
          gradient
        >
          <Text as="h2" variant="h4" className="text-white">
            Want your whole codebase checked?
          </Text>
          <Text as="p" variant="p1" className="max-w-xl text-white">
            {IPHONE_DUO_READINESS.page.cta.text}
          </Text>
          <LinkButton
            href={IPHONE_DUO_READINESS.page.cta.href}
            variant="outline"
            size="xl"
          >
            {IPHONE_DUO_READINESS.page.cta.label}
          </LinkButton>
        </Surface>
      </div>
    </PageShell>
  );
}
