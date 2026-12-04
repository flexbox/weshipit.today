import {
  ArrowPathIcon,
  BugAntIcon,
  CheckIcon,
  ClockIcon,
  QuestionMarkCircleIcon,
} from '@heroicons/react/24/outline';
import { Avatar } from '@weshipit/ui/avatar/avatar';
import { Badge } from '@weshipit/ui/badge/badge';
import { LinkButton } from '@weshipit/ui/button/link-button';
import { Container } from '@weshipit/ui/container/container';
import { Highlight } from '@weshipit/ui/highlight/highlight';
import { Pricing } from '@weshipit/ui/pricing/pricing';
import { Section } from '@weshipit/ui/section/section';
import { Surface } from '@weshipit/ui/surface/surface';
import { Text } from '@weshipit/ui/text/text';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { ComponentType, ReactNode } from 'react';
import { JsonLd } from '../../../components/json-ld';
import { LinkedInOgImage } from '../../../components/linkedin-og-image';
import { PageShell } from '../../../components/page-shell';
import { linksApi } from '../../../utils/links';
import { buildMetadata, PageSeo, SITE_URL } from '../../../utils/seo/metadata';

const PATH = '/expert-react-native';
const PAGE_URL = `${SITE_URL}${PATH}`;

/** Shown on the page and sent as `dateModified`: change both together. */
const UPDATED_AT = '2026-12-04';
const UPDATED_AT_LABEL = '4 décembre 2026';

const SEO: PageSeo = {
  locale: 'fr_FR',
  ogImageKicker: 'Experts React Native',
  ogImageSubline: 'Depuis 2016 · 5 000 €/mois · sans engagement',
  ogImageTitle: 'Expert React Native en France',
  path: PATH,
  seoDescription:
    'David Leuliette et Matthys Ducrocq, développeurs React Native seniors en France. On reprend ton app iOS et Android en production : 5 000 €/mois, sans engagement. Tarifs freelance, agence et CDI comparés.',
  seoTitle: 'Expert React Native en France : tarifs et équipe',
};

export const metadata: Metadata = buildMetadata(SEO);

const CTA_URL = linksApi.cal.ONBOARDING;
const CTA_LABEL = 'Prendre rendez-vous';

/** Same Gravatars as the about page. */
const DAVID_EMAIL = 'dleuliette@gmail.com';
const MATTHYS_EMAIL = 'ducrocq.matthys@gmail.com';

const CUSTOMERS = [
  'Axa',
  'M6',
  'Red Bull',
  'Le Wagon',
  'Nacon',
  'Karnott',
  'Mahalo Banking',
  'sunday',
];

const FAQ_ITEMS = [
  {
    answer:
      'Ni l’un ni l’autre au sens classique. weshipit.today est un studio de deux développeurs React Native seniors. Sur l’abonnement à 5 000 €/mois, c’est Matthys Ducrocq qui développe, et David Leuliette réalise les audits et l’offre Enterprise. Pas d’account manager, pas de junior, et un abonnement mensuel au lieu d’un taux journalier.',
    question: 'Vous êtes freelances ou une agence React Native ?',
  },
  {
    answer:
      'En décembre 2026, les profils React Native sur Malt affichent entre 200 et 590 € par jour. Dans notre relevé, le bas de la fourchette est un profil basé à Montpellier, le haut un profil parisien avec plus de 15 ans d’expérience.',
    question: 'Combien coûte un développeur React Native freelance en France ?',
  },
  {
    answer:
      'Oui, c’est notre cœur de métier. On commence par les fondations : audit des dépendances et de l’architecture, suppression du code mort, mise à jour des versions critiques. Ensuite on installe l’observabilité, les tests sur les chemins critiques et la CI/CD.',
    question: 'Pouvez-vous reprendre une app React Native existante ?',
  },
  {
    answer:
      'Dès le premier jour : on shippe le jour même, c’est le nom de la boîte. On corrige d’abord les blocages les plus critiques, et en un mois ton pipeline de release est en place.',
    question: 'En combien de temps voit-on des résultats ?',
  },
  {
    answer:
      'Tu arrêtes, sans pénalité ni préavis. Le code t’appartient à 100 % : tu peux reprendre le développement en interne ou le confier à une autre équipe.',
    question: 'Que se passe-t-il si j’arrête après un mois ?',
  },
  {
    answer:
      'Oui. On travaille à distance depuis la France, avec un Slack partagé et un call par semaine.',
    question: 'Travaillez-vous à distance ?',
  },
];

const DAVID = {
  '@id': 'https://davidl.fr/#person',
  '@type': 'Person',
  jobTitle: 'Développeur React Native',
  knowsAbout: ['React Native', 'Expo', 'iOS', 'Android', 'TypeScript'],
  name: 'David Leuliette',
  sameAs: [
    'https://davidl.fr',
    'https://www.linkedin.com/in/david-leuliette',
    'https://github.com/flexbox',
    'https://x.com/flexbox_',
  ],
  url: 'https://davidl.fr',
  worksFor: { '@id': `${SITE_URL}/#organization` },
};

const MATTHYS = {
  '@id': `${SITE_URL}/#matthys-ducrocq`,
  '@type': 'Person',
  jobTitle: 'Développeur React Native',
  knowsAbout: ['React Native', 'Expo', 'iOS', 'Android'],
  name: 'Matthys Ducrocq',
  sameAs: ['https://github.com/MatthysDev'],
  worksFor: { '@id': `${SITE_URL}/#organization` },
};

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@id': PAGE_URL,
      '@type': 'WebPage',
      about: { '@id': `${SITE_URL}/#organization` },
      dateModified: UPDATED_AT,
      inLanguage: 'fr-FR',
      name: SEO.seoTitle,
      url: PAGE_URL,
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', item: SITE_URL, name: 'Accueil', position: 1 },
        {
          '@type': 'ListItem',
          item: PAGE_URL,
          name: 'Expert React Native',
          position: 2,
        },
      ],
    },
    {
      '@id': `${SITE_URL}/#organization`,
      '@type': 'ProfessionalService',
      areaServed: { '@type': 'Country', name: 'France' },
      description:
        'Studio de deux développeurs React Native seniors qui reprennent des applications iOS et Android en production, sur abonnement mensuel sans engagement.',
      employee: [{ '@id': DAVID['@id'] }, { '@id': MATTHYS['@id'] }],
      founder: { '@id': DAVID['@id'] },
      foundingDate: '2016',
      knowsAbout: ['React Native', 'Expo', 'iOS', 'Android'],
      makesOffer: {
        '@type': 'Offer',
        description:
          '80 heures de développement React Native senior par mois, réalisées par Matthys Ducrocq : features, tests, CI/CD et performance. Sans engagement.',
        price: '5000',
        priceCurrency: 'EUR',
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          price: '5000',
          priceCurrency: 'EUR',
          unitText: 'MONTH',
        },
      },
      name: 'weshipit.today',
      url: SITE_URL,
    },
    DAVID,
    MATTHYS,
    {
      '@type': 'FAQPage',
      mainEntity: FAQ_ITEMS.map(({ answer, question }) => ({
        '@type': 'Question',
        acceptedAnswer: { '@type': 'Answer', text: answer },
        name: question,
      })),
    },
  ],
};

function SectionHeader({
  align = 'center',
  eyebrow,
  lead,
  title,
}: {
  align?: 'center' | 'left';
  eyebrow: string;
  lead?: ReactNode;
  title: ReactNode;
}) {
  const centered = align === 'center';
  return (
    <div className={`mb-12 ${centered ? 'text-center' : ''}`}>
      <Text variant="eyebrow" tone="accent" className="mb-3">
        {eyebrow}
      </Text>
      <Text variant="h2" as="h2" className="mb-4 text-balance">
        {title}
      </Text>
      {lead && (
        <Text
          variant="lead"
          tone="muted"
          className={`max-w-2xl ${centered ? 'mx-auto' : ''}`}
        >
          {lead}
        </Text>
      )}
    </div>
  );
}

function CheckList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item, index) => (
        <Text
          as="li"
          variant="c1"
          tone="muted"
          key={index}
          className="flex items-start gap-3"
        >
          <CheckIcon className="mt-0.5 size-5 shrink-0 text-accent" />
          <span>{item}</span>
        </Text>
      ))}
    </ul>
  );
}

function IconTile({
  icon: Icon,
}: {
  icon: ComponentType<{ className?: string }>;
}) {
  return (
    <span className="mb-4 grid size-10 place-items-center rounded-lg bg-blue-600/10 text-blue-600 dark:text-blue-400">
      <Icon className="size-5" />
    </span>
  );
}

const inlineLink =
  'font-medium text-neutral-950 underline decoration-border underline-offset-4 hover:decoration-accent dark:text-neutral-100';

function Hero() {
  const facts: Array<[string, string]> = [
    ['Qui', 'David Leuliette et Matthys Ducrocq'],
    ['Depuis', '2016 (David), 2021 (Matthys)'],
    ['Où', 'En France, à distance'],
    ['Pour qui', 'Apps iOS et Android en production'],
    ['Prix', '5 000 €/mois pour 80 h de dev'],
    ['Engagement', 'Aucun, tu arrêtes quand tu veux'],
  ];

  return (
    <Section variant="grid" spacing="hero" className="!pt-24 !pb-16">
      <Container className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <Text variant="c2" tone="muted" className="mb-6">
            Pour les CTO et fondateurs avec une app{' '}
            <Highlight as="span" tone="blue" className="whitespace-nowrap">
              React Native
            </Highlight>{' '}
            en production
          </Text>
          <Text variant="h1" as="h1" className="mb-6">
            Expert{' '}
            <Highlight tone="blue" className="whitespace-nowrap">
              React Native
            </Highlight>{' '}
            en France
          </Text>
          <Text variant="lead" tone="muted" className="mb-8 max-w-xl">
            weshipit.today, c’est David Leuliette et Matthys Ducrocq,
            développeurs React Native seniors basés en France. David développe
            des apps React Native depuis 2016. On reprend des applications iOS
            et Android déjà en production : 80 heures de développement par
            Matthys pour 5 000 € par mois, sans engagement.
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
            <LinkButton href="#pricing" variant="outline" size="xl">
              Voir les tarifs
            </LinkButton>
          </div>
          <div className="mt-8 flex items-center gap-3">
            <div className="flex -space-x-3">
              <Avatar
                className="size-10 shrink-0 rounded-full ring-4 ring-background"
                email={DAVID_EMAIL}
                name="David Leuliette"
                size={40}
              />
              <Avatar
                className="size-10 shrink-0 rounded-full ring-4 ring-background"
                email={MATTHYS_EMAIL}
                name="Matthys Ducrocq"
                size={40}
              />
            </div>
            <Text variant="small" tone="muted">
              Mis à jour le{' '}
              <time dateTime={UPDATED_AT}>{UPDATED_AT_LABEL}</time>
            </Text>
          </div>
        </div>

        <Surface elevation="raised" padding="lg" as="aside">
          <Text variant="eyebrow" tone="muted" className="mb-4">
            En bref
          </Text>
          <dl className="space-y-3">
            {facts.map(([label, value]) => (
              <div
                key={label}
                className="grid grid-cols-[6.5rem_1fr] items-baseline gap-3"
              >
                <Text as="dt" variant="small" tone="muted">
                  {label}
                </Text>
                <Text as="dd" variant="c1" className="font-medium">
                  {value}
                </Text>
              </div>
            ))}
          </dl>
        </Surface>
      </Container>
    </Section>
  );
}

function Proofs() {
  const proofs: Array<[string, string]> = [
    ['2016', 'React Native, et rien d’autre'],
    ['Jour 1', 'premiers correctifs livrés'],
    ['0', 'junior, 0 account manager'],
    ['100 %', 'du code t’appartient'],
  ];

  return (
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
  );
}

function Probleme() {
  const pains: Array<[ComponentType<{ className?: string }>, string, string]> =
    [
      [
        ClockIcon,
        'Chaque feature prend plus de temps',
        'Des dépendances jamais mises à jour, des librairies incohérentes : la vélocité baisse release après release.',
      ],
      [
        BugAntIcon,
        'Les bugs s’accumulent',
        'Sans observabilité, personne ne sait vraiment pourquoi ça casse, ni combien d’utilisateurs sont touchés.',
      ],
      [
        ArrowPathIcon,
        'Les releases font peur',
        'Vendredi soir, release prévue, tout casse. Il reste deux options : tout réécrire ou patcher en croisant les doigts.',
      ],
    ];

  return (
    <Section>
      <Container>
        <SectionHeader
          eyebrow="Le problème"
          title={
            <>
              Ton app React Native ralentit
              <br />à chaque feature.
            </>
          }
          lead="Une bonne app devient plus rapide à faire évoluer avec le temps. Si la tienne te ralentit, le problème n’est pas ton équipe : ce sont les fondations."
        />
        <div className="grid gap-4 md:grid-cols-3">
          {pains.map(([Icon, title, text]) => (
            <Surface key={title} elevation="raised">
              <IconTile icon={Icon} />
              <Text variant="h6" as="h3" className="mb-2">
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

function Experts() {
  const people = [
    {
      bio: (
        <>
          Travaille uniquement sur React Native depuis 2016. Il anime{' '}
          <Link href="/podcast" className={inlineLink}>
            Le Cross Platform Show
          </Link>
          , le podcast francophone sur React Native, et a construit
          l’architecture de Mahalo Banking. Il réalise les audits et l’offre
          Enterprise.
        </>
      ),
      email: DAVID_EMAIL,
      link: (
        <a href="https://davidl.fr" className={inlineLink}>
          davidl.fr
        </a>
      ),
      name: 'David Leuliette',
      role: 'Fondateur · React Native depuis 2016',
    },
    {
      bio: 'Développe en React Native depuis 2021 et travaille avec David depuis septembre 2021. C’est lui qui réalise le développement de l’abonnement à 5 000 €/mois.',
      email: MATTHYS_EMAIL,
      link: (
        <a href="https://github.com/MatthysDev" className={inlineLink}>
          github.com/MatthysDev
        </a>
      ),
      name: 'Matthys Ducrocq',
      role: 'Lead developer · React Native depuis 2021',
    },
  ];

  return (
    <Section variant="tinted">
      <Container>
        <SectionHeader
          align="left"
          eyebrow="L’équipe"
          title="Qui sont nos experts React Native ?"
          lead="Deux développeurs seniors, et personne d’autre. Pas d’account manager, pas de junior qui découvre React Native sur ton projet."
        />
        <div className="grid gap-4 md:grid-cols-2">
          {people.map((person) => (
            <Surface
              key={person.name}
              elevation="raised"
              padding="lg"
              className="flex flex-col gap-5 sm:flex-row sm:items-start"
            >
              <Avatar
                className="size-16 shrink-0 rounded-full ring-4 ring-background"
                email={person.email}
                name={person.name}
                size={64}
              />
              <div>
                <Text variant="h5" as="h3">
                  {person.name}
                </Text>
                <Text variant="small" tone="muted" className="mb-3">
                  {person.role}
                </Text>
                <Text variant="c1" tone="muted" className="mb-3">
                  {person.bio}
                </Text>
                <Text variant="small">{person.link}</Text>
              </div>
            </Surface>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Text variant="small" tone="muted">
            Nos clients&nbsp;:
          </Text>
          {CUSTOMERS.map((customer) => (
            <Text key={customer} variant="c1" className="font-medium">
              {customer}
            </Text>
          ))}
        </div>
      </Container>
    </Section>
  );
}

function Tarifs() {
  return (
    <Section spacing={null}>
      <Pricing
        lang="fr"
        title="Combien coûte un expert React Native en France ?"
        description="Un développeur React Native freelance coûte entre 200 et 590 € par jour sur Malt (relevé de décembre 2026). Un senior en CDI coûte 60 000 à 90 000 € par an, plus les charges. Chez weshipit.today, 80 heures de développement senior coûtent 5 000 € par mois, sans engagement."
      />
    </Section>
  );
}

function Comparaison() {
  const options = [
    {
      badge: 'renfort ponctuel',
      fit: 'Pour renforcer une équipe sur une app en bonne santé, quand tu sais déjà quoi construire.',
      items: [
        '200 à 590 €/jour sur Malt',
        'Démarre selon sa disponibilité',
        'Facturé au temps passé',
      ],
      name: 'Un freelance',
      primary: false,
    },
    {
      badge: 'nouvelle app',
      fit: 'Pour créer une nouvelle app à partir d’un cahier des charges figé.',
      items: [
        'Devis au projet',
        'Démarre après la phase de cadrage',
        'Contrat de projet',
      ],
      name: 'Une agence au forfait',
      primary: false,
    },
    {
      badge: 'app en production',
      fit: 'Quand ton app est en production et ralentit : il te faut un diagnostic et des correctifs, pas plus de bras.',
      items: [
        '5 000 €/mois pour 80 h de dev senior',
        'Premiers correctifs dès le premier jour',
        'Sans engagement, le code t’appartient',
      ],
      name: 'weshipit.today',
      primary: true,
    },
  ];

  return (
    <Section variant="tinted">
      <Container>
        <SectionHeader
          eyebrow="On est honnêtes"
          title="Freelance, agence ou abonnement : que choisir ?"
          lead="Chaque option a son cas d’usage. Si un freelance te suffit, on te le dira au premier appel."
        />
        <div className="grid gap-4 lg:grid-cols-3">
          {options.map((option) => (
            <Surface
              key={option.name}
              tone={option.primary ? 'primary' : 'muted'}
              elevation={option.primary ? 'raised' : 'flat'}
              padding="lg"
            >
              <div className="mb-4 flex flex-wrap items-center gap-2.5">
                <Text variant="h5" as="h3">
                  {option.name}
                </Text>
                <Badge variant={option.primary ? 'blue' : 'neutral'} size="sm">
                  {option.badge}
                </Badge>
              </div>
              <Text variant="c1" tone="muted" className="mb-5">
                {option.fit}
              </Text>
              <CheckList items={option.items} />
            </Surface>
          ))}
        </div>
      </Container>
    </Section>
  );
}

function Methode() {
  const steps: Array<[string, string, ReactNode]> = [
    [
      'Jour 1',
      'Fondations',
      <>
        Audit des dépendances et de l’architecture, suppression du code mort,
        mise à jour de React Native et d’Expo. Notre{' '}
        <Link href="/audit" className={inlineLink}>
          audit complet
        </Link>{' '}
        (en anglais) dure 2 semaines.
      </>,
    ],
    [
      'Semaines 1 à 4',
      'Outils pour shipper',
      <>
        Crash reports et suivi de performance, tests de bout en bout avec{' '}
        <Link href="/react-native-testing" className={inlineLink}>
          Maestro
        </Link>{' '}
        sur les parcours critiques, CI/CD pour livrer sans stress.
      </>,
    ],
    [
      'Ensuite',
      'Accélération',
      <>
        FPS, temps de démarrage, taille du bundle, cache et mode hors ligne. Et
        si besoin, la{' '}
        <Link href="/react-native-migration" className={inlineLink}>
          migration vers Expo
        </Link>{' '}
        avec EAS Build et EAS Update.
      </>,
    ],
  ];

  return (
    <Section>
      <Container>
        <SectionHeader
          align="left"
          eyebrow="Comment on travaille"
          title="Ce qu’on fait sur une app React Native existante"
        />
        <ol className="grid gap-3 lg:grid-cols-3">
          {steps.map(([when, title, text], index) => (
            <Surface
              as="li"
              key={title as string}
              elevation="raised"
              padding="md"
              className="relative"
            >
              <span
                aria-hidden="true"
                className="absolute top-4 right-4 font-display text-4xl leading-none font-bold text-border"
              >
                {index + 1}
              </span>
              <Text variant="eyebrow" tone="accent" className="pr-8">
                {when}
              </Text>
              <Text variant="h6" as="h3" className="mt-2 mb-1.5">
                {title}
              </Text>
              <Text variant="c1" tone="muted">
                {text}
              </Text>
            </Surface>
          ))}
        </ol>
      </Container>
    </Section>
  );
}

function Preuve() {
  const figures: Array<[string, string]> = [
    ['4,2 → 2,1 s', 'de démarrage à froid'],
    ['0', 'crash en production sur 3 releases'],
    ['8 sem.', 'sans réécriture'],
  ];

  return (
    <Section variant="tinted">
      <Container>
        <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
          <Surface tone="inverse" padding="xl">
            <Text variant="eyebrow" className="mb-3 text-blue-300">
              Étude de cas
            </Text>
            <Text variant="h3" as="h2" className="mb-4 text-white">
              Un exemple : l’app de sunday
            </Text>
            <Text variant="c1" className="mb-8 text-slate-300">
              En 8 semaines, sans réécriture, David a fait passer le démarrage à
              froid de l’app React Native de sunday de 4,2 à 2,1 secondes, avec
              zéro crash en production sur 3 releases. La méthode : inventaire
              des composants dans Storybook, suppression du code mort et une
              couche de données typée.
            </Text>
            <dl className="mb-8 grid gap-4 sm:grid-cols-3">
              {figures.map(([value, label]) => (
                <div key={label}>
                  <Text
                    as="dt"
                    variant="h4"
                    className="text-white tabular-nums"
                  >
                    {value}
                  </Text>
                  <Text as="dd" variant="small" className="text-slate-400">
                    {label}
                  </Text>
                </div>
              ))}
            </dl>
            <Link
              href="/customers/sunday"
              className="font-medium text-white underline decoration-white/30 underline-offset-4 hover:decoration-white"
            >
              Lire l’étude de cas (en anglais)
            </Link>
          </Surface>
          <Surface
            as="figure"
            elevation="raised"
            padding="xl"
            className="m-0 flex flex-col justify-center"
          >
            <Text as="blockquote" variant="h5" className="leading-snug">
              « Capacité d’adaptation à notre environnement de travail.
              Travailler avec des petites entreprises n’est pas toujours facile,
              mais David et Matthys ont su s’intégrer parfaitement à notre
              équipe. »
            </Text>
            <Text as="figcaption" variant="small" tone="muted" className="mt-4">
              <strong className="text-neutral-950 dark:text-neutral-100">
                Ludovic Borie
              </strong>{' '}
              · CTO de Karnott
            </Text>
          </Surface>
        </div>
      </Container>
    </Section>
  );
}

function Contexte() {
  return (
    <Section>
      <Container>
        <div className="grid gap-4 md:grid-cols-2">
          <Surface elevation="raised" padding="lg">
            <IconTile icon={QuestionMarkCircleIcon} />
            <Text variant="h5" as="h2" className="mb-3">
              React Native ou Flutter ?
            </Text>
            <Text variant="c1" tone="muted">
              Si ton équipe fait déjà du React ou du TypeScript, choisis React
              Native : même langage, même écosystème npm, et{' '}
              <Link href="/react-native-glossary/expo" className={inlineLink}>
                Expo
              </Link>{' '}
              gère le build, les mises à jour over-the-air et la publication sur
              les stores. Flutter impose d’apprendre Dart et un autre
              écosystème.
            </Text>
          </Surface>
          <Surface elevation="raised" padding="lg">
            <Badge variant="accent" size="sm">
              Podcast en français
            </Badge>
            <Text variant="h5" as="h2" className="mt-4 mb-3">
              Le Cross Platform Show
            </Text>
            <Text variant="c1" tone="muted">
              David reçoit les équipes mobiles d’entreprises françaises pour
              parler de React Native en production. Parmi les épisodes :{' '}
              <Link href="/podcast/alan" className={inlineLink}>
                Alan
              </Link>
              ,{' '}
              <Link href="/podcast/doctolib" className={inlineLink}>
                Doctolib
              </Link>
              ,{' '}
              <Link href="/podcast/swan" className={inlineLink}>
                Swan
              </Link>{' '}
              et{' '}
              <Link href="/podcast/cdiscount" className={inlineLink}>
                Cdiscount
              </Link>
              .{' '}
              <Link href="/podcast" className={inlineLink}>
                Tous les épisodes
              </Link>
            </Text>
          </Surface>
        </div>
      </Container>
    </Section>
  );
}

function Questions() {
  return (
    <Section variant="tinted" id="faq">
      <Container size="sm">
        <SectionHeader
          align="left"
          eyebrow="Questions"
          title="Questions fréquentes"
        />
        {/* Answers stay in the HTML: crawlers and AI answers read them. */}
        <div className="space-y-10">
          {FAQ_ITEMS.map(({ answer, question }) => (
            <div key={question}>
              <Text variant="h6" as="h3" className="mb-2">
                {question}
              </Text>
              <Text variant="c1" tone="muted">
                {answer}
              </Text>
            </div>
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
          <Highlight tone="yellow">Dès le premier jour</Highlight>
        </Text>
        <Text variant="h1" as="h2" className="mx-auto mb-6 max-w-3xl">
          Ton app React Native ralentit ?{' '}
          <Highlight tone="blue">On la reprend.</Highlight>
        </Text>
        <Text variant="lead" tone="muted" className="mx-auto mb-8 max-w-xl">
          Prends rendez-vous avec David pour en parler, ou découvre{' '}
          <Link href="/bonjour" className={inlineLink}>
            notre offre en détail
          </Link>
          .
        </Text>
        <LinkButton href={CTA_URL} isExternalLink variant="primary" size="xl">
          {CTA_LABEL}
        </LinkButton>
      </Container>
    </Section>
  );
}

export default function ExpertReactNativePage() {
  return (
    <PageShell
      withHeader
      withFooter
      callToActionButton={{
        href: CTA_URL,
        isExternalLink: true,
        name: CTA_LABEL,
      }}
    >
      <LinkedInOgImage seo={SEO} />
      <JsonLd data={structuredData} />

      <Hero />
      <Proofs />
      <Probleme />
      <Experts />
      <Tarifs />
      <Comparaison />
      <Methode />
      <Preuve />
      <Contexte />
      <Questions />
      <Final />
    </PageShell>
  );
}
