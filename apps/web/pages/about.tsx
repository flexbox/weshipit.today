import {
  AvengerStack,
  Avatar,
  Button,
  Container,
  CustomersListHomepage,
  Highlight,
  Section,
  Surface,
  TeamAnimation,
  Text,
} from '@weshipit/ui';
import {
  AcademicCapIcon,
  BoltIcon,
  ClockIcon,
  CodeBracketIcon,
  ShieldCheckIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import type { GetStaticProps } from 'next';
import Image from 'next/image';
import type { ComponentType, ReactNode } from 'react';
import LiteYouTubeEmbed from 'react-lite-youtube-embed';
import 'react-lite-youtube-embed/dist/LiteYouTubeEmbed.css';
import { Layout } from '../components/layout';
import { Customer, homepageCustomers } from '../content/customers';
import { linksApi } from '../utils/links';

export const getStaticProps = (async () => {
  return { props: { customers: homepageCustomers } };
}) satisfies GetStaticProps<{
  customers: Customer[];
}>;

const CTA_URL = linksApi.cal.ONBOARDING;
const CTA_LABEL = 'Schedule an appointment';

const LINK_CLASS =
  'font-semibold text-accent underline-offset-2 hover:underline';

type Icon = ComponentType<{ className?: string }>;

const TEAM = [
  {
    email: 'dleuliette@gmail.com',
    github: 'https://github.com/flexbox',
    handle: '@flexbox',
    name: 'David Leuliette',
    role: 'Founder · freelance since 2017',
    text: 'Imagine meeting Tony Stark in real life: that’s how David works. He always has a nice piece of technology to solve your problem.',
  },
  {
    email: 'ducrocq.matthys@gmail.com',
    github: 'https://github.com/MatthysDev',
    handle: '@MatthysDev',
    name: 'Matthys Ducrocq',
    role: 'React Native developer · since 2021',
    text: 'Like Spider-Man, Matthys adapts to the situation to find the right way to solve your problem.',
  },
];

function SectionHeader({
  align = 'center',
  eyebrow,
  id,
  lead,
  title,
}: {
  align?: 'center' | 'left';
  eyebrow: string;
  id?: string;
  lead?: string;
  title: ReactNode;
}) {
  const centered = align === 'center';
  return (
    <div className={`mb-12 ${centered ? 'text-center' : ''}`}>
      <Text variant="eyebrow" tone="accent" className="mb-3">
        {eyebrow}
      </Text>
      <Text
        variant="h2"
        as="h2"
        id={id}
        className="mb-4 scroll-mt-24 text-balance"
      >
        {title}
      </Text>
      {lead && (
        <Text
          variant="lead"
          tone="muted"
          className={`max-w-2xl text-pretty ${centered ? 'mx-auto' : ''}`}
        >
          {lead}
        </Text>
      )}
    </div>
  );
}

function IconTile({ icon: TileIcon }: { icon: Icon }) {
  return (
    <span className="mb-4 grid size-10 place-items-center rounded-lg bg-blue-600/10 text-blue-600 dark:text-blue-400">
      <TileIcon className="size-5" />
    </span>
  );
}

function CtaButton({ size = 'xl' }: { size?: 'lg' | 'xl' }) {
  return (
    <Button
      href={CTA_URL}
      as="a"
      size={size}
      variant="primary"
      isExternalLink
      withExternalLinkIcon={false}
    >
      {CTA_LABEL}
    </Button>
  );
}

function Hero() {
  const proofs = [
    ['2017', 'freelancing in React Native'],
    ['300+', 'students trained in bootcamps'],
    ['15,000+', 'LinkedIn contacts'],
    ['100 %', 'remote team'],
  ];

  return (
    <>
      <Section
        variant="grid"
        spacing="hero"
        className="overflow-hidden !pt-24 !pb-16"
      >
        <Container className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <Text variant="c2" tone="muted" className="mb-6">
              About ·{' '}
              <Highlight as="span" tone="blue">
                React Native
              </Highlight>{' '}
              agency
            </Text>
            <Text variant="h1" as="h1" className="mb-6 text-balance">
              You might <Highlight tone="blue">already know us</Highlight>
            </Text>
            <Text variant="lead" tone="muted" className="mb-8 max-w-xl">
              We are software developers, product makers and growth hackers,
              with a focus on engineering community best practices. We have
              written code for startups, established companies and even French
              institutions.
            </Text>
            <div className="flex flex-wrap gap-3">
              <CtaButton />
              <Button as="a" href="#our-story" size="xl" variant="outline">
                Read our story
              </Button>
            </div>
            <div className="mt-8 flex items-center gap-3">
              <div className="flex -space-x-3">
                {TEAM.map((member) => (
                  <Avatar
                    key={member.email}
                    className="size-10 shrink-0 rounded-full ring-4 ring-background"
                    email={member.email}
                    name={member.name}
                    size={40}
                  />
                ))}
              </div>
              <Text variant="small" tone="muted">
                <strong className="text-neutral-950 dark:text-neutral-100">
                  David &amp; Matthys
                </strong>
                , your next coworkers.
                <br />
                We reply to your message within 24 hours.
              </Text>
            </div>
          </div>
          <TeamAnimation />
        </Container>
      </Section>

      <Section variant="tinted" spacing="md" className="!py-6">
        <Container>
          <dl className="flex flex-wrap justify-between gap-x-8 gap-y-4">
            {proofs.map(([value, label]) => (
              <div key={value} className="flex items-center gap-2.5">
                <Text as="dt" variant="h5">
                  {value}
                </Text>
                <Text as="dd" variant="small" tone="muted">
                  {label}
                </Text>
              </div>
            ))}
          </dl>
        </Container>
      </Section>
    </>
  );
}

function Customers({ customers }: { customers: Customer[] }) {
  return (
    <Section>
      <Container>
        <SectionHeader
          eyebrow="Customers"
          title={
            <>
              Startups, established companies
              <br />
              and French institutions.
            </>
          }
          lead="Automation has always helped people write code. Here are the teams we wrote it with."
        />
        <CustomersListHomepage customers={customers} />
      </Container>
    </Section>
  );
}

function WhyUs() {
  const reasons: Array<[Icon, string, ReactNode]> = [
    [
      CodeBracketIcon,
      'Top React Native developers',
      'Finding JavaScript developers is easy. Finding the one you need in the React Native ecosystem is way harder. We build scalable TypeScript apps, from inception to production, and care about the developer experience as much as the user experience.',
    ],
    [
      UserGroupIcon,
      'Hiring without the hassle',
      <>
        After{' '}
        <a
          href="https://gum.co/job-hunt-automation"
          className={LINK_CLASS}
          target="_blank"
          rel="noreferrer"
        >
          automating his job hunt on LinkedIn
        </a>
        , David saw how hard it is for HR to keep up with the JavaScript
        ecosystem. So he automated how new customers get started: more time
        shipping apps, less time reading emails.
      </>,
    ],
    [
      ShieldCheckIcon,
      'Less risk on delivery',
      <>
        You can always be sure the project gets delivered. Every hour we work is
        tracked and{' '}
        <a
          href="https://github.com/flexbox/react-native-bootcamp/pull/35/files"
          className={LINK_CLASS}
          target="_blank"
          rel="noreferrer"
        >
          linked to its GitHub issue
        </a>
        , so you see where the time goes.
      </>,
    ],
  ];

  return (
    <Section variant="tinted">
      <Container>
        <SectionHeader
          eyebrow="Why work with us"
          title={
            <>
              Hiring is hard and slow.
              <br />
              Working with us isn’t.
            </>
          }
        />
        <div className="grid gap-4 md:grid-cols-3">
          {reasons.map(([ReasonIcon, title, text]) => (
            <Surface key={title} elevation="raised" padding="sm">
              <IconTile icon={ReasonIcon} />
              <Text variant="h6" as="h3" className="mb-1">
                {title}
              </Text>
              <Text variant="c1" tone="muted">
                {text}
              </Text>
            </Surface>
          ))}
        </div>
      </Container>
    </Section>
  );
}

function Story() {
  const steps: Array<[Icon, string, string, string]> = [
    [
      BoltIcon,
      '2017',
      'David goes freelance',
      'He starts building React Native apps for startups and companies.',
    ],
    [
      AcademicCapIcon,
      'Bootcamps',
      '300+ students trained',
      'David teaches React Native bootcamps at the university, then hires one of his students to pass on his skills and working methods.',
    ],
    [
      ClockIcon,
      'September 2021',
      'Matthys joins',
      'He works with David while finishing his computer science degree (even if we know GitHub contributions matter more).',
    ],
  ];

  return (
    <Section>
      <Container>
        <SectionHeader
          align="left"
          eyebrow="Our story"
          id="our-story"
          title="From a bootcamp to a team."
        />
        <ol className="grid gap-3 md:grid-cols-3">
          {steps.map(([StepIcon, when, title, text], index) => (
            <Surface
              as="li"
              key={title}
              elevation="raised"
              padding="sm"
              className="relative"
            >
              <span
                aria-hidden="true"
                className="absolute top-4 right-4 font-display text-4xl leading-none font-bold text-border"
              >
                {index + 1}
              </span>
              <IconTile icon={StepIcon} />
              <Text variant="eyebrow" tone="accent" className="pr-8">
                {when}
              </Text>
              <Text variant="h6" as="h3" className="mt-2 mb-1.5">
                {title}
              </Text>
              <Text variant="small" tone="muted">
                {text}
              </Text>
            </Surface>
          ))}
        </ol>

        <Text variant="h5" as="h3" className="mt-16 mb-6">
          We share what we learn in talks
        </Text>
        <div className="grid gap-4 md:grid-cols-2">
          <Surface padding="none" className="overflow-hidden">
            <LiteYouTubeEmbed
              id="jDnFFdwIEZM"
              params="list=PLmewDYeBL3XL6yN4yVqOYqWtQD0QFU9Y8"
              title="Offline First Mobile Apps with React Native & LegendState"
            />
          </Surface>
          <Surface padding="none" className="overflow-hidden">
            <LiteYouTubeEmbed
              id="rQzVtOhz6O0"
              title="Comment faire une application full-stack avec React Native et GraphQL"
            />
          </Surface>
        </div>
      </Container>
    </Section>
  );
}

function Stack() {
  return (
    <Section variant="tinted">
      <Container>
        <SectionHeader
          eyebrow="Tech stack"
          title="The tools we ship with."
          lead="The same stack we teach in our bootcamps, and use every day on customer projects."
        />
        <div className="[&>div]:mt-0">
          <AvengerStack />
        </div>
      </Container>
    </Section>
  );
}

function Team() {
  return (
    <Section>
      <Container size="lg">
        <SectionHeader
          eyebrow="The team"
          title={
            <>
              Your next <Highlight tone="blue">coworkers</Highlight>
            </>
          }
        />
        <div className="grid gap-4 md:grid-cols-2">
          {TEAM.map((member) => (
            <Surface
              as="figure"
              key={member.email}
              elevation="raised"
              padding="lg"
              className="m-0 grid items-center gap-6 sm:grid-cols-[auto_1fr]"
            >
              <Avatar
                className="size-20 rounded-full ring-4 ring-background"
                email={member.email}
                name={member.name}
                size={80}
              />
              <div>
                <Text as="h3" variant="h5">
                  {member.name}
                </Text>
                <Text variant="small" tone="muted" className="mb-3">
                  {member.role} ·{' '}
                  <a
                    href={member.github}
                    className={LINK_CLASS}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {member.handle}
                  </a>
                </Text>
                <Text as="blockquote" variant="c1" tone="muted">
                  {member.text}
                </Text>
              </div>
              <div className="sm:col-span-2">
                <Text variant="eyebrow" tone="muted" className="mb-2">
                  GitHub contributions
                </Text>
                {/* The chart is drawn on light grey, so it keeps a white backdrop in dark mode. */}
                <div className="overflow-hidden rounded-lg border border-border bg-white p-3">
                  <Image
                    src={`https://ghchart.rshah.org/409ba5/${member.handle.slice(1)}`}
                    alt={`Open source contributions by ${member.name}`}
                    width={700}
                    height={100}
                    className="h-auto w-full"
                  />
                </div>
              </div>
            </Surface>
          ))}
        </div>
      </Container>
    </Section>
  );
}

function Final() {
  return (
    <Section variant="grid" id="cta" className="!py-28 text-center">
      <Container size="lg">
        <Text variant="h6" className="mb-6">
          <Highlight tone="yellow">We reply within 24 hours ✌️</Highlight>
        </Text>
        <Text variant="h1" as="h2" className="mx-auto mb-6 max-w-3xl">
          Let’s make <Highlight tone="blue">something great</Highlight> together
        </Text>
        <Text variant="lead" tone="muted" className="mx-auto mb-8 max-w-xl">
          Let’s talk about your next project. Pick a slot and we’ll take it from
          there.
        </Text>
        <CtaButton />
      </Container>
    </Section>
  );
}

export default function AboutPage({ customers }: { customers: Customer[] }) {
  return (
    <Layout
      seoTitle="About weshipit.today"
      seoDescription="Meet the React Native development agency behind weshipit.today — David Leuliette and Matthys Ducrocq, a remote team helping companies ship high-quality mobile apps faster."
      ogImageTitle="Meet our React Native team"
      withHeader
      callToActionLink={{
        href: 'https://github.com/flexbox/weshipit.today',
        isExternalLink: true,
        name: 'Star Us on GitHub',
      }}
      callToActionButton={{ href: '/', name: 'Work with us' }}
      withFooter
    >
      <Hero />
      <Customers customers={customers} />
      <WhyUs />
      <Story />
      <Stack />
      <Team />
      <Final />
    </Layout>
  );
}
