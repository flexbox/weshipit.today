import { auditCustomers } from '../../content/customers';
import { Layout } from '../../components/layout';
import {
  AuditAnimation,
  BookDiscoveryCta,
  CustomerProps,
  CustomersListMarkee,
  FadeIn,
  Faq,
  FaqProps,
  FeatureGrid,
  HeroSplit,
  LinkButton,
  pricingTiers,
  Surface,
  Text,
} from '@weshipit/ui';
import { CalendarIcon } from '@heroicons/react/24/solid';
import { CheckCircleIcon } from '@heroicons/react/24/outline';
import { linksApi } from '../../utils/links';

import Head from 'next/head';
import Link from 'next/link';
import { ArrowRightIcon } from '@heroicons-animated/react/arrow-right';
import { AnimatedIcon } from '@weshipit/ui/icon/animated-icon';

const AUDIT_URL = 'https://weshipit.today/audit';

const kickstart = pricingTiers.find((tier) => tier.key === 'kickstart');
// "10 000 €" -> "10000", for the Offer in the structured data.
const PRICE =
  typeof kickstart?.price === 'object' ? (kickstart.price.onetime ?? '') : '';
const PRICE_AMOUNT = PRICE.replace(/[^\d]/g, '');

interface AuditProps {
  customers: CustomerProps[];
}

export function getStaticProps() {
  return { props: { customers: auditCustomers } };
}

const STEPS = [
  {
    label: '01 / Understand · days 1–3',
    text: 'We get the app running on our machines, read the code, and sit with the developers who work in it every day.',
    title: 'Map the real system',
  },
  {
    label: '02 / Prioritize · day 3',
    text: 'We rank every finding by product impact, risk, and effort, then pick the first fixes with you. You make the call, we lay out the trade-offs.',
    title: 'Decide together what goes first',
  },
  {
    label: '03 / Improve · days 4–14',
    text: 'We pair with your developers on the top fixes and open the pull requests in your repo. Your team sees the reasoning behind every change, so the next fix does not need us.',
    title: 'Fix it with your team',
  },
];

const DELIVERABLES = [
  {
    description:
      'The top fixes, made side by side with your developers and merged before we leave.',
    title: 'Fixes shipped with your team',
  },
  {
    description:
      'Where the code is coupled, fragile, or harder to change than it should be.',
    title: 'Architecture & dependency review',
  },
  {
    description:
      'Evidence-led findings across startup, rendering, crashes, and release flow.',
    title: 'Performance and reliability hotspots',
  },
  {
    description:
      'Everything we did not fix yet, ranked so your team can estimate, schedule, and own it.',
    title: 'Ranked roadmap for what is left',
  },
].map((item) => ({
  ...item,
  icon: <CheckCircleIcon aria-hidden="true" />,
}));

const FREE_TOOLS = [
  {
    href: '/audit-gratuit',
    label: 'Stack self-audit · FR',
    text: '32 questions on foundations, ecosystem, data layer and devops. A score out of 100 in 3 minutes.',
    title: 'Score your React Native stack',
  },
  {
    href: '/react-native-security-audit',
    label: 'Security · 12 checks',
    text: 'Leaked API keys, insecure storage, exposed APIs, deep links and WebViews.',
    title: 'React Native security self-audit',
  },
  {
    href: '/react-native-swift-package-manager-migration',
    label: 'iOS · CocoaPods',
    text: 'Find out what blocks your iOS app before the December 2026 CocoaPods deadline.',
    title: 'Swift Package Manager readiness',
  },
];

const faqs: FaqProps[] = [
  {
    answer: `${PRICE || 'A fixed fee'}, agreed upfront for up to 2 weeks of work. Need more hands-on time? Add extra working hours to the package.`,
    id: 'audit-faq-price',
    question: 'How much does the audit cost?',
  },
  {
    answer:
      'You tell us where your app is getting stuck, we ask about your stack, your team and your release process, and we tell you honestly whether an audit is the right next step. No prep needed.',
    id: 'audit-faq-call',
    question: 'What happens on the 30-minute call?',
  },
  {
    answer:
      'No. The report is the smaller part. From day 4 we work in your codebase with your developers: we pair on the top fixes and open the pull requests together. The written roadmap covers what is left after the two weeks.',
    id: 'audit-faq-hands-on',
    question: 'Do you just hand us a report and leave?',
  },
  {
    answer:
      '2 weeks from kickoff to delivery. Phase 1 (investigation) = 3 days. Phase 2 (execution) = 7-10 days.',
    id: 'audit-faq-1',
    question: 'How long does the audit take?',
  },
  {
    answer:
      'No. We work in parallel with your team. You keep shipping features while we audit/upgrade.',
    id: 'audit-faq-2',
    question: 'Do we need to pause development during the audit?',
  },
  {
    answer:
      'We prioritize by ROI. Critical fixes go first. Anything beyond 2 weeks gets added to a long-term roadmap with effort estimates.',
    id: 'audit-faq-3',
    question: "What if you find issues that can't be fixed in 2 weeks?",
  },
  {
    answer:
      'Your choice. We deliver a complete roadmap you can execute internally, or you can upgrade to Essential/Growth for ongoing support.',
    id: 'audit-faq-4',
    question: 'Can we execute the roadmap ourselves or do we need you?',
  },
  {
    answer:
      "We've upgraded apps from React Native 0.59 to the latest release. No version is too old.",
    id: 'audit-faq-5',
    question: 'What React Native versions do you support?',
  },
  {
    answer:
      'Yes. We run full QA testing before release. If something breaks post-launch, we fix it (included in the 2 follow-up calls).',
    id: 'audit-faq-6',
    question: 'Do you guarantee the upgrade will work?',
  },
];

const auditSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@id': `${AUDIT_URL}#service`,
      '@type': 'Service',
      areaServed: 'Worldwide',
      description:
        'A 2-week React Native codebase audit: architecture and dependency review, performance and reliability hotspots, a ranked roadmap, and and the top fixes made with your team.',
      name: 'React Native Codebase Audit',
      ...(PRICE_AMOUNT && {
        offers: {
          '@type': 'Offer',
          price: PRICE_AMOUNT,
          priceCurrency: 'EUR',
          url: AUDIT_URL,
        },
      }),
      provider: {
        '@type': 'Organization',
        name: 'weshipit.today',
        url: 'https://weshipit.today',
      },
      serviceType: 'Software code audit',
      url: AUDIT_URL,
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          item: 'https://weshipit.today',
          name: 'Home',
          position: 1,
        },
        {
          '@type': 'ListItem',
          item: AUDIT_URL,
          name: 'React Native Audit',
          position: 2,
        },
      ],
    },
    {
      '@type': 'FAQPage',
      mainEntity: faqs.map(({ answer, question }) => ({
        '@type': 'Question',
        acceptedAnswer: { '@type': 'Answer', text: answer },
        name: question,
      })),
    },
  ],
};

function SectionHeading({
  children,
  description,
  eyebrow,
  id,
}: {
  children: React.ReactNode;
  description?: React.ReactNode;
  eyebrow: string;
  id?: string;
}) {
  return (
    <div className="max-w-2xl">
      <Text as="p" variant="eyebrow" tone="primary">
        {eyebrow}
      </Text>
      <Text as="h2" variant="h3" className="mt-2 text-balance" id={id}>
        {children}
      </Text>
      {description && (
        <Text
          as="p"
          variant="p1"
          className="mt-4 text-pretty text-slate-600 dark:text-slate-300"
        >
          {description}
        </Text>
      )}
    </div>
  );
}

function Process() {
  return (
    <section
      id="process"
      aria-labelledby="process-heading"
      className="scroll-mt-24"
    >
      <SectionHeading
        eyebrow="Done with you, in two weeks"
        id="process-heading"
        description="Three days to understand your app and agree on what matters. Then up to ten days in your codebase, fixing the top items next to your developers. Your team keeps shipping features the whole time."
      >
        A backlog in Notion is easy to write. We stay and work through it with
        you.
      </SectionHeading>
      <ol className="mt-10 grid gap-4 md:grid-cols-3">
        {STEPS.map((step) => (
          <li key={step.label}>
            <Surface className="overflow-hidden h-full" radius="2xl">
              <Text
                as="p"
                variant="eyebrow"
                tone="primary"
                className="font-mono tabular-nums"
              >
                {step.label}
              </Text>
              <Text as="h3" variant="h6" className="mt-3">
                {step.title}
              </Text>
              <Text
                as="p"
                variant="p2"
                className="mt-3 text-pretty text-slate-600 dark:text-slate-300"
              >
                {step.text}
              </Text>
            </Surface>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Deliverables() {
  return (
    <section
      id="deliverables"
      aria-labelledby="deliverables-heading"
      className="grid scroll-mt-24 gap-10 lg:grid-cols-[2fr_3fr] lg:gap-16"
    >
      <div>
        <SectionHeading
          eyebrow="What you take away"
          id="deliverables-heading"
          description="The most important findings are already fixed when the two weeks end. The rest comes with context, impact, and a next move, and the plan stays yours whether or not we keep working together."
        >
          A useful map, not a scary score.
        </SectionHeading>
        {PRICE && (
          <p className="mt-8 flex items-baseline gap-2">
            <Text
              as="span"
              variant="inherit"
              className="font-display text-3xl font-bold tabular-nums"
            >
              {PRICE}
            </Text>
            <Text as="span" variant="inherit" tone="muted">
              fixed fee · 2 weeks
            </Text>
          </p>
        )}
        <div className="mt-6 flex flex-col gap-3 min-[400px]:flex-row">
          <LinkButton size="lg" href={linksApi.cal.ONBOARDING}>
            <CalendarIcon className="mr-2 size-4" />
            Book a 30-min call
          </LinkButton>
          {kickstart?.href && (
            <LinkButton size="lg" variant="outline" href={kickstart.href}>
              Reserve your audit
            </LinkButton>
          )}
        </div>
        <Text as="p" variant="small" tone="muted" className="mt-3">
          Already decided? Reserve online and we schedule the kickoff with you.
        </Text>
      </div>
      <FeatureGrid items={DELIVERABLES} columns={2} className="my-0" />
    </section>
  );
}

function Outcome() {
  return (
    <section className="mx-auto max-w-3xl text-center">
      <Text as="p" variant="eyebrow" tone="primary">
        The outcome
      </Text>
      <Text as="h2" variant="h3" className="mt-4 text-balance">
        Stop debating what to rewrite. Start fixing what is{' '}
        <Text as="span" variant="inherit" tone="primary">
          actually slowing you down.
        </Text>
      </Text>
      <Text as="p" variant="p1" tone="muted" className="mt-6">
        A calmer codebase. A clearer next release.
      </Text>
    </section>
  );
}

function FreeTools() {
  return (
    <section aria-labelledby="free-tools-heading">
      <SectionHeading
        eyebrow="Free · no call needed"
        id="free-tools-heading"
        description="We turned parts of our audit grid into self-audits. Run them first, then bring the results to the call."
      >
        Not ready for a full audit yet?
      </SectionHeading>
      <ul className="mt-10 grid gap-4 md:grid-cols-3">
        {FREE_TOOLS.map((tool) => (
          <li key={tool.href}>
            <Link
              href={tool.href}
              className="group block h-full rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <Surface
                className="overflow-hidden flex h-full flex-col group-hover:shadow-lg"
                radius="2xl"
              >
                <Text as="p" variant="eyebrow" tone="primary">
                  {tool.label}
                </Text>
                <Text as="h3" variant="h6" className="mt-2 text-balance">
                  {tool.title}
                </Text>
                <Text
                  as="p"
                  variant="p2"
                  className="mt-2 mb-6 text-pretty text-slate-600 dark:text-slate-300"
                >
                  {tool.text}
                </Text>
                <span className="mt-auto inline-flex items-center text-sm font-semibold text-blue-600 dark:text-blue-400">
                  Start for free
                  <AnimatedIcon
                    icon={ArrowRightIcon}
                    size="sm"
                    className="ml-1.5 [&_svg]:stroke-2"
                  />
                </span>
              </Surface>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Audit({ customers }: AuditProps) {
  return (
    <Layout
      seoTitle="React Native Code Audit in 2 Weeks"
      seoDescription={
        'A 2-week React Native audit done with your team: we find what slows you down, rank it, and fix the top items with your developers.'
      }
      ogImageTitle="React Native Codebase Audit"
      ogImageSubline="Make your app easier to ship"
      withHeader
      callToActionButton={{
        href: linksApi.cal.ONBOARDING,
        isExternalLink: true,
        name: 'Book a call',
      }}
      withFooter
      withContainer
    >
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(auditSchema) }}
        />
      </Head>
      <FadeIn>
        <HeroSplit
          eyebrow={
            <Text as="p" variant="eyebrow" tone="primary">
              React Native & Expo audit · Done with you · 2 weeks
            </Text>
          }
          title={
            <>
              Make your app easier to{' '}
              <Text as="span" variant="inherit" tone="primary">
                ship.
              </Text>
            </>
          }
          description="A two-week audit for teams who've outgrown their React Native codebase. We find what slows you down, rank it with you, then fix the top items in your repo alongside your developers."
          actions={
            <>
              <LinkButton size="xl" href={linksApi.cal.ONBOARDING}>
                <CalendarIcon className="mr-2 size-4" />
                Book a 30-min call
              </LinkButton>
              <LinkButton
                iconRight={ArrowRightIcon}
                variant="outline"
                size="xl"
                href="#process"
              >
                See how it works
              </LinkButton>
            </>
          }
          note={
            <>
              {PRICE && <>{PRICE} fixed fee. </>}Senior engineers who write the
              code with you, from the first finding to the last merged fix.
            </>
          }
          visual={<AuditAnimation />}
        >
          {customers.length > 0 && (
            <div className="mt-16">
              <Text
                tone="muted"
                as="p"
                variant="eyebrow"
                className="text-center"
              >
                Apps we audited
              </Text>
              <CustomersListMarkee customers={customers} />
            </div>
          )}
        </HeroSplit>
      </FadeIn>

      <div className="space-y-24 pb-8 sm:space-y-32">
        <FadeIn>
          <Process />
        </FadeIn>
        <FadeIn>
          <Deliverables />
        </FadeIn>
        <FadeIn>
          <Outcome />
        </FadeIn>
      </div>

      <div className="mx-auto max-w-3xl">
        <Faq
          faqs={faqs}
          headingId="faq-heading"
          title="Common questions about our audit"
        />
      </div>

      <div className="mx-auto mb-24 max-w-4xl">
        <BookDiscoveryCta
          ctaLink={linksApi.cal.ONBOARDING}
          title="Find what to fix. Then fix it together."
          description="Tell us where your React Native app is getting stuck. 30 minutes, no prep needed: you leave knowing whether an audit is the right next step."
          buttonLabel="Book a 30-min call"
        />
      </div>

      <div className="mb-24">
        <FreeTools />
      </div>
    </Layout>
  );
}

export default Audit;
