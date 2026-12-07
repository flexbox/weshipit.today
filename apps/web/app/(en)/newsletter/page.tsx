import {
  CheckIcon,
  EnvelopeIcon,
  MegaphoneIcon,
  MicrophoneIcon,
  TicketIcon,
  WrenchScrewdriverIcon,
} from '@heroicons/react/24/outline';
import { CheckIcon as AnimatedCheckIcon } from '@heroicons-animated/react/check';
import { EnvelopeIcon as AnimatedEnvelopeIcon } from '@heroicons-animated/react/envelope';
import { MegaphoneIcon as AnimatedMegaphoneIcon } from '@heroicons-animated/react/megaphone';
import { MicrophoneIcon as AnimatedMicrophoneIcon } from '@heroicons-animated/react/microphone';
import { TicketIcon as AnimatedTicketIcon } from '@heroicons-animated/react/ticket';
import { WrenchScrewdriverIcon as AnimatedWrenchScrewdriverIcon } from '@heroicons-animated/react/wrench-screwdriver';
import { Avatar } from '@weshipit/ui/avatar/avatar';
import {
  AnimatedIcon,
  type AnimatedHeroIcon,
} from '@weshipit/ui/icon/animated-icon';
import { Badge } from '@weshipit/ui/badge/badge';
import { Container } from '@weshipit/ui/container/container';
import { Faq, type FaqProps } from '@weshipit/ui/faq/faq';
import { Highlight } from '@weshipit/ui/highlight/highlight';
import { Section } from '@weshipit/ui/section/section';
import { Surface } from '@weshipit/ui/surface/surface';
import { Text } from '@weshipit/ui/text/text';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { ComponentType, ReactNode } from 'react';
import { JsonLd } from '../../../components/json-ld';
import { LinkedInOgImage } from '../../../components/linkedin-og-image';
import { NewsletterForm } from '../../../components/newsletter-form';
import { PageShell } from '../../../components/page-shell';
import { buildMetadata, PageSeo } from '../../../utils/seo/metadata';

const SEO: PageSeo = {
  ogImageKicker: 'Free newsletter',
  ogImageSubline: 'Plus a free conference ticket, once a year',
  ogImageTitle: 'React Native notes from real projects',
  path: '/newsletter',
  seoDescription:
    'A free monthly React Native newsletter by David Leuliette: one fix from a client codebase, the tools we kept, the new podcast episode. Once a year, one subscriber gets a free conference ticket.',
  seoTitle: 'React Native newsletter, with a free conference ticket a year',
};

export const metadata: Metadata = buildMetadata(SEO);

/** Same Gravatar as the home page. */
const DAVID_EMAIL = 'david@weshipit.today';

const LINK_CLASS =
  'font-semibold text-accent underline-offset-2 hover:underline';

type Icon = ComponentType<{ className?: string }>;

const ISSUE_PARTS: Array<{
  body: ReactNode;
  icon: AnimatedHeroIcon;
  title: string;
}> = [
  {
    body: 'One bug, upgrade or performance problem we hit in a real React Native codebase, and the change that fixed it. Short enough to read before your stand-up.',
    icon: AnimatedWrenchScrewdriverIcon,
    title: 'The fix of the month',
  },
  {
    body: (
      <>
        The libraries and services we added to the{' '}
        <Link href="/react-native-tools" className={LINK_CLASS}>
          React Native tools directory
        </Link>
        , and the ones we dropped from our own projects.
      </>
    ),
    icon: AnimatedCheckIcon,
    title: 'Tools we kept',
  },
  {
    body: (
      <>
        The latest episode of{' '}
        <Link href="/podcast" className={LINK_CLASS}>
          Le Cross-Platform Show
        </Link>
        , my podcast with people who ship mobile apps (in French), with the
        takeaways in English.
      </>
    ),
    icon: AnimatedMicrophoneIcon,
    title: 'The new podcast episode',
  },
];

const TICKET_STEPS: Array<[AnimatedHeroIcon, string, string]> = [
  [
    AnimatedEnvelopeIcon,
    'Subscribe',
    'Being on the list is the only way in. There is nothing else to fill in or share.',
  ],
  [
    AnimatedMegaphoneIcon,
    'I announce it in the newsletter',
    'Which conference, and how the subscriber is picked. Nowhere else: no post, no tweet.',
  ],
  [
    AnimatedTicketIcon,
    'One subscriber gets the ticket',
    'Once a year, on me. You only pay your way there.',
  ],
];

const FAQ_ITEMS: FaqProps[] = [
  {
    answer:
      'Once a month. If a month has nothing worth your time, I skip it rather than fill it.',
    id: 'newsletter-faq-frequency',
    question: 'How often will I get an email?',
  },
  {
    answer:
      'Once a year, I give one subscriber a free ticket to a conference. The announcement goes out in the newsletter only, so subscribers are the only people in the running.',
    id: 'newsletter-faq-ticket',
    question: 'How does the free conference ticket work?',
  },
  {
    answer:
      'Yes. The newsletter is free and stays free. It is how I share what we learn at weshipit.today between client projects.',
    id: 'newsletter-faq-free',
    question: 'Is it really free?',
  },
  {
    answer:
      'Every email has a one-click unsubscribe link at the bottom. Click it and you are off the list.',
    id: 'newsletter-faq-unsubscribe',
    question: 'How do I unsubscribe?',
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
      <Text variant="h2" as="h2" id={id} className="mb-4 text-balance">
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

/** A card's heading icon: it plays when the card (a Surface) is hovered. */
function IconTile({ icon }: { icon: AnimatedHeroIcon }) {
  return (
    <span className="mb-4 grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
      <AnimatedIcon icon={icon} tone="inherit" />
    </span>
  );
}

/** What an issue looks like in the inbox: the three parts and the ticket. */
function IssuePreview() {
  const rows: Array<[Icon, string, string]> = [
    [
      WrenchScrewdriverIcon,
      'The fix of the month',
      'What broke, why, and the diff that fixed it.',
    ],
    [CheckIcon, 'Tools we kept', 'Added to the directory, or dropped.'],
    [
      MicrophoneIcon,
      'The new podcast episode',
      'Le Cross-Platform Show, takeaways in English.',
    ],
  ];

  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-md">
      <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-gradient-to-br from-blue-600/15 via-accent/10 to-transparent blur-2xl" />
      <Surface
        elevation="raised"
        padding="none"
        radius="2xl"
        className="overflow-hidden"
      >
        <div className="flex items-center gap-1.5 border-b border-border bg-secondary/50 px-4 py-3">
          <span className="size-2.5 rounded-full bg-red-400" />
          <span className="size-2.5 rounded-full bg-amber-400" />
          <span className="size-2.5 rounded-full bg-green-400" />
          <Text as="span" variant="small" tone="muted" className="ml-3">
            Inbox
          </Text>
        </div>
        <div className="flex items-center gap-3 border-b border-border px-5 py-4">
          <Avatar
            className="size-10 shrink-0 rounded-full"
            email={DAVID_EMAIL}
            name="David Leuliette"
            size={40}
          />
          <div className="min-w-0">
            <Text as="div" variant="small" className="font-semibold">
              David Leuliette
            </Text>
            <Text as="div" variant="small" tone="muted" className="truncate">
              React Native notes · this month’s issue
            </Text>
          </div>
        </div>
        <ul className="space-y-4 px-5 py-5">
          {rows.map(([RowIcon, title, text]) => (
            <li key={title} className="flex items-start gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                <RowIcon className="size-4" />
              </span>
              <div>
                <Text as="div" variant="small" className="font-semibold">
                  {title}
                </Text>
                <Text as="div" variant="small" tone="muted">
                  {text}
                </Text>
              </div>
            </li>
          ))}
        </ul>
        <div className="mx-5 mb-5 flex items-center gap-3 rounded-lg bg-amber-100 px-4 py-3 text-amber-900 dark:bg-amber-400/15 dark:text-amber-200">
          <TicketIcon className="size-5 shrink-0" />
          <p className="text-sm text-pretty">
            <strong>Once a year:</strong> a free conference ticket for one
            subscriber.
          </p>
        </div>
      </Surface>
    </div>
  );
}

function Hero() {
  const proofs = [
    ['1 email', 'a month, never more'],
    ['0 €', 'free, and it stays free'],
    ['1 ticket', 'to a conference, every year'],
    ['Since 2016', 'building React Native apps'],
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
              A free{' '}
              <Highlight as="span" tone="blue">
                React Native
              </Highlight>{' '}
              newsletter, with a{' '}
              <Highlight as="span" tone="yellow">
                conference ticket
              </Highlight>{' '}
              a year
            </Text>
            <Text variant="h1" as="h1" className="mb-6 text-balance">
              React Native notes{' '}
              <Highlight tone="blue">from real client projects</Highlight>
            </Text>
            <Text variant="lead" tone="muted" className="mb-8 max-w-xl">
              One email a month: what broke in a codebase we worked on, how we
              fixed it, and the tools we kept. Once a year, one subscriber gets
              a free conference ticket on me.
            </Text>
            <div className="max-w-xl">
              <NewsletterForm id="hero" />
            </div>
            <div className="mt-8 flex items-center gap-3">
              <Avatar
                className="size-10 shrink-0 rounded-full ring-4 ring-background"
                email={DAVID_EMAIL}
                name="David Leuliette"
                size={40}
              />
              <Text variant="small" tone="muted">
                <strong className="text-neutral-950 dark:text-neutral-100">
                  David Leuliette
                </strong>
                , founder of weshipit.today.
                <br />
                10+ years of React Native, top 20 on Stack Overflow.
              </Text>
            </div>
          </div>
          <IssuePreview />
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

function Issue() {
  return (
    <Section aria-labelledby="issue-heading">
      <Container>
        <SectionHeader
          eyebrow="Each issue"
          id="issue-heading"
          title={
            <>
              What lands in your inbox
              <br />
              each month.
            </>
          }
          lead="Three parts, written from the projects we shipped that month. No roundup of links you already saw on X."
        />
        <div className="grid gap-4 md:grid-cols-3">
          {ISSUE_PARTS.map((part) => (
            <Surface key={part.title} elevation="raised" padding="sm">
              <IconTile icon={part.icon} />
              <Text variant="h6" as="h3" className="mb-1">
                {part.title}
              </Text>
              <Text variant="c1" tone="muted">
                {part.body}
              </Text>
            </Surface>
          ))}
        </div>
      </Container>
    </Section>
  );
}

function Ticket() {
  return (
    <Section variant="tinted" aria-labelledby="ticket-heading">
      <Container>
        <SectionHeader
          align="left"
          eyebrow="The yearly ticket"
          id="ticket-heading"
          title={
            <>
              A conference ticket, <Highlight tone="yellow">on me</Highlight>
            </>
          }
          lead="Every year, one subscriber gets a free ticket to a conference. I announce it in the newsletter and nowhere else, so being on the list is how you enter."
        />
        <ol className="grid gap-3 md:grid-cols-3">
          {TICKET_STEPS.map(([StepIcon, title, text], index) => (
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
              <Text variant="h6" as="h3" className="mb-1.5 pr-8">
                {title}
              </Text>
              <Text variant="small" tone="muted">
                {text}
              </Text>
            </Surface>
          ))}
        </ol>
      </Container>
    </Section>
  );
}

function Author() {
  return (
    <Section aria-labelledby="author-heading">
      <Container size="md">
        <Text variant="eyebrow" tone="accent" className="mb-3 text-center">
          Who writes it
        </Text>
        <h2 id="author-heading" className="sr-only">
          Who writes it
        </h2>
        <Surface
          as="figure"
          elevation="raised"
          padding="lg"
          className="m-0 grid items-center gap-7 sm:grid-cols-[auto_1fr]"
        >
          <Avatar
            className="size-24 rounded-full ring-4 ring-background"
            email={DAVID_EMAIL}
            name="David Leuliette"
            size={96}
          />
          <div>
            <Text as="blockquote" variant="h5" className="leading-snug">
              “The newsletter is where I write down what our client work teaches
              us, before it turns into a talk or a podcast episode.”
            </Text>
            <Text as="figcaption" variant="small" tone="muted" className="mt-3">
              <strong className="text-neutral-950 dark:text-neutral-100">
                David Leuliette
              </strong>{' '}
              · founder of{' '}
              <Link href="/" className={LINK_CLASS}>
                weshipit.today
              </Link>
              , a React Native agency · React Native since 2016 · top 20 Stack
              Overflow contributor
            </Text>
          </div>
        </Surface>
      </Container>
    </Section>
  );
}

function Questions() {
  return (
    <Section variant="tinted" id="faq" spacing="md">
      <Container size="sm">
        <SectionHeader
          align="left"
          eyebrow="Questions"
          title="Before you subscribe."
        />
        {/* Faq brings its own py-24; the section already sets the rhythm. */}
        <div className="-mx-4 [&>div]:py-0">
          <Faq faqs={FAQ_ITEMS} title="" headingId="newsletter-faq-heading" />
        </div>
      </Container>
    </Section>
  );
}

function Final() {
  return (
    <Section
      variant="grid"
      id="subscribe"
      aria-labelledby="final-heading"
      className="!py-28 text-center"
    >
      <Container size="lg">
        <Text variant="h6" className="mb-6">
          <Highlight tone="yellow">Free · one email a month</Highlight>
        </Text>
        <Text
          variant="h1"
          as="h2"
          id="final-heading"
          className="mx-auto mb-6 max-w-3xl text-balance"
        >
          Get the <Highlight tone="blue">next issue</Highlight>
        </Text>
        <Text variant="lead" tone="muted" className="mx-auto mb-10 max-w-xl">
          One fix, the tools we kept, and a shot at this year’s conference
          ticket.
        </Text>
        <div className="mx-auto max-w-xl text-left">
          <NewsletterForm id="footer" />
        </div>
      </Container>
    </Section>
  );
}

export default function NewsletterPage() {
  return (
    <PageShell withHeader withFooter>
      <LinkedInOgImage seo={SEO} />
      <JsonLd data={faqSchema} />

      <Hero />
      <Issue />
      <Ticket />
      <Author />
      <Questions />
      <Final />
    </PageShell>
  );
}
