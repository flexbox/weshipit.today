import { Avatar } from '@weshipit/ui/avatar/avatar';
import { Badge } from '@weshipit/ui/badge/badge';
import { CheckList } from '@weshipit/ui/check-list/check-list';
import { LinkButton } from '@weshipit/ui/button/link-button';
import { Container } from '@weshipit/ui/container/container';
import { Faq, type FaqProps } from '@weshipit/ui/faq/faq';
import {
  IconCard,
  IconCardGrid,
  type IconComponent,
} from '@weshipit/ui/icon-card/icon-card';
import { Section } from '@weshipit/ui/section/section';
import { SectionHeader } from '@weshipit/ui/section-header/section-header';
import { Surface } from '@weshipit/ui/surface/surface';
import { Text } from '@weshipit/ui/text/text';
import { Timeline } from '@weshipit/ui/timeline/timeline';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { linksApi } from '../../utils/links';
import { PageSeo, SITE_URL } from '../../utils/seo/metadata';
import { JsonLd } from '../json-ld';
import { LinkedInOgImage } from '../linkedin-og-image';
import { PageShell } from '../page-shell';

/**
 * Sections shared by the industry pages of the companion-app offer
 * (/app-mobile-crm/<industry>). Each page brings its own copy: problems,
 * day in the field, features and FAQ. Offer, price and CTA stay the same
 * as the hub. Server components only: import UI by path, never the barrel.
 */

export const HUB_PATH = '/app-mobile-crm';
export const CTA_URL = linksApi.cal.ONBOARDING;
export const CTA_LABEL = 'Réserver un diagnostic de 20 min';
const LAUNCH_PRICE = '5 000 €';
const RUN_PRICE = '2 500 €';

/** Same Gravatar as the home page. */
const DAVID_EMAIL = 'david@weshipit.today';

export const inlineLink =
  'font-medium text-neutral-950 underline decoration-border underline-offset-4 hover:decoration-accent dark:text-neutral-100';

export type Card = [IconComponent, string, string];

export interface Moment {
  tag: string;
  text: string;
  time: string;
  title: string;
  visual: ReactNode;
}

/** Eyebrow, title and optional lead, built from the shared SectionHeader. */
function Heading({
  align,
  eyebrow,
  lead,
  title,
}: {
  align?: 'center' | 'left';
  eyebrow: string;
  lead?: ReactNode;
  title: ReactNode;
}) {
  return (
    <SectionHeader align={align}>
      <SectionHeader.Eyebrow>{eyebrow}</SectionHeader.Eyebrow>
      <SectionHeader.Title>{title}</SectionHeader.Title>
      {lead && <SectionHeader.Lead>{lead}</SectionHeader.Lead>}
    </SectionHeader>
  );
}

function CardGrid({ items }: { items: Card[] }) {
  return (
    <IconCardGrid>
      {items.map(([icon, title, text]) => (
        <IconCard key={title} icon={icon} title={title}>
          {text}
        </IconCard>
      ))}
    </IconCardGrid>
  );
}

function Included({ items }: { items: string[] }) {
  return (
    <CheckList>
      {items.map((item) => (
        <CheckList.Item key={item}>{item}</CheckList.Item>
      ))}
    </CheckList>
  );
}

export function IndustryPage({
  children,
  seo,
  structuredData,
}: {
  children: ReactNode;
  seo: PageSeo;
  structuredData: Record<string, unknown>;
}) {
  return (
    <PageShell
      withHeader
      withFooter
      callToActionButton={{
        href: CTA_URL,
        isExternalLink: true,
        name: 'Réserver un diagnostic',
      }}
    >
      <LinkedInOgImage seo={seo} />
      <JsonLd data={structuredData} />
      {children}
    </PageShell>
  );
}

export function IndustryHero({
  crumb,
  lead,
  proofs,
  secondaryLabel,
  title,
  visual,
  visualLabel,
}: {
  /** Last breadcrumb item, e.g. "Immobilier". */
  crumb: string;
  lead: ReactNode;
  proofs: Array<[string, string]>;
  /** Label of the button that scrolls to the day in the field. */
  secondaryLabel: string;
  title: ReactNode;
  visual: ReactNode;
  visualLabel: string;
}) {
  return (
    <>
      <Section
        variant="grid"
        spacing="hero"
        className="overflow-hidden !pt-24 !pb-16"
      >
        <Container className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <nav aria-label="Fil d’Ariane" className="mb-6">
              <Text variant="c2" tone="muted">
                <Link href={HUB_PATH} className={inlineLink}>
                  App compagnon pour ton CRM
                </Link>{' '}
                / {crumb}
              </Text>
            </nav>
            <Text variant="h1" as="h1" className="mb-6">
              {title}
            </Text>
            <Text variant="lead" tone="muted" className="mb-8 max-w-xl">
              {lead}
            </Text>
            <div className="flex flex-wrap gap-3">
              <LinkButton
                href={CTA_URL}
                isExternalLink
                variant="primary"
                size="xl"
              >
                {CTA_LABEL}
              </LinkButton>
              <LinkButton href="#journee" variant="outline" size="xl">
                {secondaryLabel}
              </LinkButton>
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
                , 10 ans à créer des apps mobiles.
                <br />
                Ton app, ta marque, 2 semaines de dev dès que j’ai tes accès.
              </Text>
            </div>
          </div>
          <div
            className="mx-auto grid w-full max-w-[340px] gap-4"
            aria-label={visualLabel}
            role="img"
          >
            {visual}
          </div>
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

export function ProblemSection({
  items,
  lead,
  title,
}: {
  items: Card[];
  lead: string;
  title: ReactNode;
}) {
  return (
    <Section>
      <Container>
        <Heading eyebrow="Ça te parle ?" title={title} lead={lead} />
        <CardGrid items={items} />
      </Container>
    </Section>
  );
}

export function DayTimeline({
  eyebrow,
  lead,
  moments,
  title,
}: {
  eyebrow: string;
  lead: string;
  moments: Moment[];
  title: ReactNode;
}) {
  return (
    <Section variant="tinted" id="journee">
      <Container>
        <Heading eyebrow={eyebrow} title={title} lead={lead} />
        <Timeline className="mt-14">
          {moments.map((moment) => (
            <Timeline.Item key={moment.time} time={moment.time}>
              <Timeline.Content>
                <Text variant="h5" as="h3" className="mb-2">
                  {moment.title}
                </Text>
                <Text variant="c1" tone="muted">
                  {moment.text}
                </Text>
                <Badge variant="blue" size="sm" className="mt-3">
                  {moment.tag}
                </Badge>
              </Timeline.Content>
              <Timeline.Visual>{moment.visual}</Timeline.Visual>
            </Timeline.Item>
          ))}
        </Timeline>
      </Container>
    </Section>
  );
}

export function FeatureSection({
  items,
  lead,
  title,
}: {
  items: Card[];
  lead: string;
  title: ReactNode;
}) {
  return (
    <Section id="fonctions">
      <Container>
        <Heading
          align="left"
          eyebrow="Ce que fait l’app"
          title={title}
          lead={lead}
        />
        <CardGrid items={items} />
      </Container>
    </Section>
  );
}

export function HonestSection({
  lead,
  title,
}: {
  lead: ReactNode;
  title: string;
}) {
  return (
    <Section variant="tinted">
      <Container size="md">
        <Heading eyebrow="On est honnêtes" title={title} lead={lead} />
      </Container>
    </Section>
  );
}

export function PricingSection({
  launch,
  lead,
  run,
}: {
  launch: string[];
  lead: string;
  run: string[];
}) {
  return (
    <Section id="tarif">
      <Container>
        <Heading
          eyebrow="Tarif"
          title={
            <>
              Un prix fixe pour lancer.
              <br />
              Un abonnement seulement si tu veux.
            </>
          }
          lead={lead}
        />
        <div className="grid gap-5 md:grid-cols-[1.1fr_0.9fr]">
          <Surface variant="primary" elevation="raised" padding="xl">
            <Badge variant="accent">Lancement</Badge>
            <div className="mt-4 font-display text-6xl leading-none font-bold tracking-tight text-neutral-950 dark:text-neutral-100">
              {LAUNCH_PRICE}{' '}
              <Text
                as="small"
                variant="c1"
                tone="muted"
                className="font-sans tracking-normal"
              >
                HT · une fois
              </Text>
            </div>
            <Text variant="c1" tone="muted" className="mt-3 mb-6">
              Payé à la commande. 2 semaines de développement dès que j’ai tes
              accès.
            </Text>
            <Included items={launch} />
          </Surface>
          <Surface elevation="raised" padding="xl">
            <Badge variant="neutral">Exploitation · optionnel</Badge>
            <div className="mt-4 font-display text-6xl leading-none font-bold tracking-tight text-neutral-950 dark:text-neutral-100">
              {RUN_PRICE}{' '}
              <Text
                as="small"
                variant="c1"
                tone="muted"
                className="font-sans tracking-normal"
              >
                HT / mois
              </Text>
            </div>
            <Text variant="c1" tone="muted" className="mt-3 mb-6">
              Sans engagement. Tu arrêtes quand tu veux, l’app reste à toi.
            </Text>
            <Included items={run} />
          </Surface>
        </div>
        <Text variant="small" tone="muted" className="mt-6 text-center">
          Le déroulé semaine par semaine et le calcul de ROI sont sur{' '}
          <Link href={`${HUB_PATH}#comment`} className={inlineLink}>
            la page de l’offre app compagnon
          </Link>
          .
        </Text>
      </Container>
    </Section>
  );
}

export function FaqSection({
  faqs,
  title,
}: {
  faqs: FaqProps[];
  title: string;
}) {
  return (
    <Section id="faq" spacing="md" variant="tinted">
      <Container size="sm">
        <Heading align="left" eyebrow="Questions" title={title} />
        {/* Faq brings its own py-24; the section already sets the rhythm. */}
        <div className="-mx-4 [&>div]:py-0">
          <Faq faqs={faqs} title="" />
        </div>
      </Container>
    </Section>
  );
}

export function FinalCta({ lead, title }: { lead: string; title: ReactNode }) {
  return (
    <Section variant="grid" id="cta" className="!py-28 text-center">
      <Container size="lg">
        <Text variant="h1" as="h2" className="mx-auto mb-6 max-w-3xl">
          {title}
        </Text>
        <Text variant="lead" tone="muted" className="mx-auto mb-8 max-w-xl">
          {lead}
        </Text>
        <div className="flex flex-wrap justify-center gap-3">
          <LinkButton href={CTA_URL} isExternalLink variant="primary" size="xl">
            {CTA_LABEL}
          </LinkButton>
          <LinkButton href={HUB_PATH} variant="outline" size="xl">
            Voir l’offre app compagnon
          </LinkButton>
        </div>
      </Container>
    </Section>
  );
}

/** WebPage, 3-level breadcrumb, Service and FAQPage for an industry page. */
export function buildIndustryStructuredData({
  audience,
  crumb,
  faqs,
  seo,
  serviceName,
}: {
  audience: string;
  crumb: string;
  faqs: FaqProps[];
  seo: PageSeo;
  serviceName: string;
}) {
  const pageUrl = `${SITE_URL}${seo.path}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@id': pageUrl,
        '@type': 'WebPage',
        inLanguage: 'fr-FR',
        name: seo.seoTitle,
        url: pageUrl,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            item: SITE_URL,
            name: 'Accueil',
            position: 1,
          },
          {
            '@type': 'ListItem',
            item: `${SITE_URL}${HUB_PATH}`,
            name: 'App compagnon pour ton CRM',
            position: 2,
          },
          { '@type': 'ListItem', item: pageUrl, name: crumb, position: 3 },
        ],
      },
      {
        '@type': 'Service',
        areaServed: { '@type': 'Country', name: 'France' },
        audience: { '@type': 'BusinessAudience', audienceType: audience },
        description: seo.seoDescription,
        name: serviceName,
        offers: { '@type': 'Offer', price: '5000', priceCurrency: 'EUR' },
        provider: {
          '@type': 'Organization',
          name: 'weshipit.today',
          url: SITE_URL,
        },
        serviceType: 'Développement d’application mobile iPhone et Android',
        url: pageUrl,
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
}

/** FAQ entries every industry page shares with the hub. */
export const SHARED_FAQ: FaqProps[] = [
  {
    answer:
      "Oui. L'app se branche directement sur ta base Supabase, avec les mêmes comptes et les mêmes données que ton CRM web. Si ta base est ailleurs, on te le dit franchement au premier appel.",
    id: 'faq-shared-supabase',
    question: 'Mon CRM doit être sur Supabase ?',
  },
  {
    answer:
      'Non. Elle est construite pour ton CRM et ton entreprise, à ton nom, publiée sur tes comptes Apple et Google. Elle t’appartient.',
    id: 'faq-shared-generic',
    question: 'C’est une app générique avec mon logo ?',
  },
  {
    answer:
      "Les 2 semaines, c'est le temps de développement. Elles démarrent quand j'ai tes accès Supabase et tes comptes Apple et Google ouverts. Le lancement se règle à la commande, avant qu'on démarre.",
    id: 'faq-shared-payment',
    question: 'Quand est-ce que je paie, et quand les 2 semaines commencent ?',
  },
];
