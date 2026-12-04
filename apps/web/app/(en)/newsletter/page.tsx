import {
  CalendarDaysIcon,
  CheckIcon,
  MicrophoneIcon,
  TicketIcon,
  WrenchScrewdriverIcon,
} from '@heroicons/react/24/outline';
import { AuthorDisclosure } from '@weshipit/ui/author-disclosure/author-disclosure';
import { Badge } from '@weshipit/ui/badge/badge';
import { Container } from '@weshipit/ui/container/container';
import { Faq, type FaqProps } from '@weshipit/ui/faq/faq';
import { Section } from '@weshipit/ui/section/section';
import { Surface } from '@weshipit/ui/surface/surface';
import { Text } from '@weshipit/ui/text/text';
import type { Metadata } from 'next';
import Link from 'next/link';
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

const LINK_CLASS =
  'font-semibold text-accent underline-offset-2 hover:underline';

const ISSUE_PARTS = [
  {
    body: 'One bug, upgrade or performance problem we hit in a real React Native codebase, and the change that fixed it. Short enough to read before your stand-up.',
    icon: WrenchScrewdriverIcon,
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
    icon: CheckIcon,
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
    icon: MicrophoneIcon,
    title: 'The new podcast episode',
  },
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

function HeroSection() {
  return (
    <Section variant="plain" spacing="hero">
      <Container size="md" className="text-center">
        <Badge variant="accent" className="mb-6">
          <TicketIcon className="h-4 w-4" />
          Free conference ticket, once a year
        </Badge>
        <Text as="h1" variant="h1" className="mb-6 text-balance">
          React Native notes{' '}
          <span className="text-accent">from real client projects</span>
        </Text>
        <Text
          variant="lead"
          tone="muted"
          className="mx-auto mb-10 max-w-2xl text-pretty leading-relaxed"
        >
          One email a month from David Leuliette: what broke in a codebase we
          worked on, how we fixed it, and the tools we kept. Once a year, one
          subscriber gets a free conference ticket on me.
        </Text>
        <div className="mx-auto max-w-xl text-left">
          <NewsletterForm id="hero" />
        </div>
      </Container>
    </Section>
  );
}

function IssueSection() {
  return (
    <Section aria-labelledby="issue-heading">
      <Container size="lg">
        <Text
          as="h2"
          variant="h2"
          id="issue-heading"
          className="mb-12 text-center text-balance"
        >
          What lands in your inbox each month
        </Text>
        <div className="grid gap-4 md:grid-cols-3">
          {ISSUE_PARTS.map((part) => (
            <Surface padding="sm" key={part.title}>
              <part.icon className="mb-3 h-6 w-6 text-accent" />
              <Text
                as="h3"
                variant="inherit"
                className="mb-1 text-sm font-semibold"
              >
                {part.title}
              </Text>
              <Text variant="small" tone="muted" className="leading-relaxed">
                {part.body}
              </Text>
            </Surface>
          ))}
        </div>
      </Container>
    </Section>
  );
}

function TicketSection() {
  return (
    <Section aria-labelledby="ticket-heading">
      <Container size="md" className="text-center">
        <Text as="h2" variant="h2" id="ticket-heading" className="mb-6">
          A conference ticket, <span className="text-accent">on me</span>
        </Text>
        <Text
          variant="inherit"
          tone="muted"
          className="mx-auto max-w-2xl text-pretty leading-relaxed"
        >
          Every year, one subscriber gets a free ticket to a conference. I
          announce it in the newsletter and nowhere else, so being on the list
          is how you enter.
        </Text>
      </Container>
    </Section>
  );
}

function FaqSection() {
  return (
    <Section id="faq">
      <Container size="sm">
        <Text as="h2" variant="h3" className="mb-4 text-center text-balance">
          Questions
        </Text>
        <Faq faqs={FAQ_ITEMS} title="" headingId="newsletter-faq-heading" />
      </Container>
    </Section>
  );
}

function CtaFinalSection() {
  return (
    <Section aria-labelledby="final-heading">
      <Container>
        <Surface
          padding="none"
          radius="2xl"
          className="relative overflow-hidden"
        >
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border))_1px,transparent_1px)] bg-[size:2rem_2rem] opacity-30" />
          </div>
          <div className="relative px-6 py-16 text-center md:px-8 md:py-24">
            <Badge variant="accent" className="mb-6">
              <CalendarDaysIcon className="h-4 w-4" />
              Free · one email a month
            </Badge>
            <Text
              as="h2"
              variant="h2"
              id="final-heading"
              className="mb-6 text-balance"
            >
              Get the next issue
            </Text>
            <Text
              variant="lead"
              tone="muted"
              className="mx-auto mb-10 max-w-xl text-pretty"
            >
              One fix, the tools we kept, and a shot at this year’s conference
              ticket.
            </Text>
            <div className="mx-auto max-w-xl text-left">
              <NewsletterForm id="footer" />
            </div>
          </div>
        </Surface>
      </Container>
    </Section>
  );
}

export default function NewsletterPage() {
  return (
    <PageShell withHeader withFooter>
      <LinkedInOgImage seo={SEO} />
      <JsonLd data={faqSchema} />

      <HeroSection />
      <IssueSection />
      <TicketSection />
      <FaqSection />

      <AuthorDisclosure title="Who writes it" tagline="React Native since 2016">
        <p>
          I’m David Leuliette, founder of{' '}
          <Link href="/" className={LINK_CLASS}>
            weshipit.today
          </Link>
          , a React Native agency. I’ve built React Native apps for more than 10
          years and I’m a top 20 Stack Overflow contributor.
        </p>
        <p>
          The newsletter is where I write down what our client work teaches us,
          before it turns into a talk or a podcast episode.
        </p>
      </AuthorDisclosure>

      <CtaFinalSection />
    </PageShell>
  );
}
