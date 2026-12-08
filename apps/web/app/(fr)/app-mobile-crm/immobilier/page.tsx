import {
  BellAlertIcon,
  CameraIcon,
  CheckIcon,
  DocumentTextIcon,
  EyeSlashIcon,
  MapPinIcon,
  MicrophoneIcon,
  PhoneArrowDownLeftIcon,
  SignalSlashIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import { Avatar } from '@weshipit/ui/avatar/avatar';
import { Badge } from '@weshipit/ui/badge/badge';
import { LinkButton } from '@weshipit/ui/button/link-button';
import { Container } from '@weshipit/ui/container/container';
import { Faq } from '@weshipit/ui/faq/faq';
import { Highlight } from '@weshipit/ui/highlight/highlight';
import { Icon } from '@weshipit/ui/icon/icon';
import { Section } from '@weshipit/ui/section/section';
import { Surface } from '@weshipit/ui/surface/surface';
import { Text } from '@weshipit/ui/text/text';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { ComponentType, ReactNode } from 'react';
import {
  MiniArrival,
  MiniCall,
  MiniOutbox,
  MiniSchedule,
  MiniShare,
  MiniSummary,
} from '../../../../components/app-mobile-crm/mockups';
import { JsonLd } from '../../../../components/json-ld';
import { LinkedInOgImage } from '../../../../components/linkedin-og-image';
import { PageShell } from '../../../../components/page-shell';
import { linksApi } from '../../../../utils/links';
import {
  buildMetadata,
  PageSeo,
  SITE_URL,
} from '../../../../utils/seo/metadata';

/**
 * Vertical page of the companion-app offer (hub: /app-mobile-crm).
 * Same offer, price and process as the hub; the problems, the day in the
 * field, the features and part of the FAQ are written for estate agencies.
 */

const PATH = '/app-mobile-crm/immobilier';
const PAGE_URL = `${SITE_URL}${PATH}`;
const HUB_PATH = '/app-mobile-crm';

const SEO: PageSeo = {
  locale: 'fr_FR',
  ogImageKicker: 'App compagnon · immobilier',
  ogImageSubline: 'iPhone et Android, à ton nom, en 2 semaines',
  ogImageTitle: 'L’app de ton CRM dans la poche de tes négociateurs',
  path: PATH,
  seoDescription:
    'L’app iPhone et Android de ton CRM immobilier : fiche du bien en arrivant à la visite, compte rendu dicté, photos rangées, acquéreur reconnu à l’appel, même sans réseau. À ton nom, en 2 semaines, 5 000 € HT.',
  seoTitle: 'App mobile CRM pour agents immobiliers',
};

export const metadata: Metadata = buildMetadata(SEO);

const CTA_URL = linksApi.cal.ONBOARDING;
const CTA_LABEL = 'Réserver un diagnostic de 20 min';
const LAUNCH_PRICE = '5 000 €';
const RUN_PRICE = '2 500 €';

/** Same Gravatar as the home page. */
const DAVID_EMAIL = 'david@weshipit.today';

const inlineLink =
  'font-medium text-neutral-950 underline decoration-border underline-offset-4 hover:decoration-accent dark:text-neutral-100';

const FAQ_ITEMS = [
  {
    answer:
      'Oui. Chaque négociateur ne voit que ses mandats et ses acquéreurs, avec les mêmes règles d’accès que ton CRM. Il installe l’app sur son propre téléphone avec un lien privé : rien à acheter, rien à configurer.',
    id: 'faq-immo-1',
    question:
      'Mes négociateurs sont mandataires ou agents commerciaux, ça marche ?',
  },
  {
    answer:
      'Non. L’app lit et écrit dans ton CRM, c’est tout. La diffusion sur les portails, la compta et les documents légaux restent là où ils sont aujourd’hui.',
    id: 'faq-immo-2',
    question: 'Ça remplace mes portails ou mon logiciel de transaction ?',
  },
  {
    answer:
      'Elle les garde. Compte rendu dicté, photos de la cave, tâche de relance : tout attend dans le téléphone et part dans la bonne fiche dès que le réseau revient. Ton négociateur n’a rien à relancer.',
    id: 'faq-immo-3',
    question: 'Et les visites en cave, en sous-sol, sans réseau ?',
  },
  {
    answer:
      'L’app ne copie pas tes fichiers vendeurs et acquéreurs sur un autre serveur : elle lit et écrit directement dans ta base Supabase, avec les mêmes droits que ton CRM. Un négociateur qui quitte l’agence perd l’accès dès que tu désactives son compte.',
    id: 'faq-immo-4',
    question: 'Et les données de mes vendeurs et acquéreurs ?',
  },
  {
    answer:
      "Oui. L'app se branche directement sur ta base Supabase, avec les mêmes comptes et les mêmes données que ton CRM web. Si ta base est ailleurs, on te le dit franchement au premier appel.",
    id: 'faq-immo-5',
    question: 'Mon CRM doit être sur Supabase ?',
  },
  {
    answer:
      'Non. Elle est construite pour ton CRM et ton agence, à ton nom, publiée sur tes comptes Apple et Google. Elle t’appartient.',
    id: 'faq-immo-6',
    question: 'C’est une app générique avec mon logo ?',
  },
  {
    answer:
      "Les 2 semaines, c'est le temps de développement. Elles démarrent quand j'ai tes accès Supabase et tes comptes Apple et Google ouverts. Le lancement se règle à la commande, avant qu'on démarre.",
    id: 'faq-immo-7',
    question: 'Quand est-ce que je paie, et quand les 2 semaines commencent ?',
  },
];

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@id': PAGE_URL,
      '@type': 'WebPage',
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
          item: `${SITE_URL}${HUB_PATH}`,
          name: 'App compagnon pour ton CRM',
          position: 2,
        },
        {
          '@type': 'ListItem',
          item: PAGE_URL,
          name: 'Immobilier',
          position: 3,
        },
      ],
    },
    {
      '@type': 'Service',
      areaServed: { '@type': 'Country', name: 'France' },
      audience: {
        '@type': 'BusinessAudience',
        audienceType: 'Agences immobilières',
      },
      description: SEO.seoDescription,
      name: 'App mobile compagnon de CRM pour agences immobilières',
      offers: {
        '@type': 'Offer',
        price: '5000',
        priceCurrency: 'EUR',
      },
      provider: {
        '@type': 'Organization',
        name: 'weshipit.today',
        url: SITE_URL,
      },
      serviceType: 'Développement d’application mobile iPhone et Android',
      url: PAGE_URL,
    },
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
      <Text variant="h2" as="h2" className="mb-4">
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

type Card = [ComponentType<{ className?: string }>, string, string];

function CardGrid({ items }: { items: Card[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map(([icon, title, text]) => (
        <Surface key={title} elevation="raised" padding="sm">
          <span className="mb-4 grid size-10 place-items-center rounded-lg bg-blue-600/10 text-blue-600 dark:text-blue-400">
            <Icon icon={icon} />
          </span>
          <Text variant="h6" as="h3" className="mb-1">
            {title}
          </Text>
          <Text variant="c1" tone="muted">
            {text}
          </Text>
        </Surface>
      ))}
    </div>
  );
}

function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <Text
          as="li"
          variant="c1"
          key={item}
          className="flex items-start gap-3"
        >
          <Icon icon={CheckIcon} className="mt-0.5" />
          {item}
        </Text>
      ))}
    </ul>
  );
}

function Hero() {
  const proofs = [
    ['2 sem.', 'de dev, toute l’agence équipée'],
    ['0 €', 'par négociateur'],
    ['100 %', 'à ton nom : code, comptes, marque'],
    ['Hors ligne', 'en cave comme au dernier étage'],
  ];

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
                / Immobilier
              </Text>
            </nav>
            <Text variant="h1" as="h1" className="mb-6">
              L’app de ton CRM dans la poche de{' '}
              <Highlight tone="blue">tes négociateurs</Highlight>.
            </Text>
            <Text variant="lead" tone="muted" className="mb-8 max-w-xl">
              Ton CRM gère tes mandats et tes acquéreurs au bureau. L’app
              compagnon les emmène en visite&nbsp;: la fiche du bien en arrivant
              devant l’immeuble, le compte rendu dicté dans la voiture,
              l’acquéreur reconnu quand il rappelle.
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
                Voir une journée de visites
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
            aria-label="Exemple : l’app rappelle la fiche du bien en arrivant à la visite, puis affiche le nom de l’acquéreuse quand elle appelle."
            role="img"
          >
            <MiniArrival
              place="au 12 rue Nationale"
              detail="T3 · 245 000 € · 2ᵉ visite des Morel"
            />
            <MiniCall
              name="Claire Morel"
              subtitle="Acquéreuse · T3 rue Nationale · offre à l’étude"
            />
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

function Probleme() {
  return (
    <Section>
      <Container>
        <SectionHeader
          eyebrow="Ça te parle ?"
          title={
            <>
              Ton agence se joue en visite.
              <br />
              Ton CRM reste au bureau.
            </>
          }
          lead="Tes négociateurs passent leurs journées entre deux appartements. C’est là que les informations se perdent."
        />
        <CardGrid
          items={[
            [
              DocumentTextIcon,
              'Les comptes rendus attendent le soir',
              'Ce que l’acquéreur a dit en visite finit sur un carnet. Le vendeur attend son retour, et une partie n’arrive jamais dans le CRM.',
            ],
            [
              PhoneArrowDownLeftIcon,
              '« C’était pour quel bien, déjà ? »',
              'Un acquéreur rappelle depuis un numéro inconnu. Ton négociateur est au volant, il ne sait pas lequel des quinze visiteurs de la semaine il a au bout du fil.',
            ],
            [
              EyeSlashIcon,
              'La fiche du bien, introuvable sur le palier',
              'Session expirée, page qui zoome, mot de passe à retaper devant le client. Résultat : on entre sans relire la fiche.',
            ],
            [
              CameraIcon,
              'Les photos dans la pellicule perso',
              'Le compteur, la cave, la fissure du plafond : photographiés en visite, mélangés aux photos de vacances, jamais rangés dans le dossier du bien.',
            ],
            [
              BellAlertIcon,
              'La relance d’après-visite oubliée',
              'Trois visites l’après-midi, une relance qui saute. L’acquéreur fait une offre ailleurs la semaine suivante.',
            ],
            [
              UserGroupIcon,
              'Toi, tu découvres la journée le lendemain',
              'Tant que rien n’est saisi, tu ne sais pas quelles visites ont eu lieu ni quel bien a reçu une offre.',
            ],
          ]}
        />
      </Container>
    </Section>
  );
}

function Journee() {
  const moments: Array<{
    tag: string;
    text: string;
    time: string;
    title: string;
    visual: ReactNode;
  }> = [
    {
      tag: 'Elle sait où elle va',
      text: 'En sortant de l’agence, Camille voit ses visites du jour sur l’écran verrouillé, adresse comprise.',
      time: '8:45',
      title: 'Ses visites, sans déverrouiller',
      visual: (
        <MiniSchedule
          rows={[
            ['9:30', 'Visite T3 · Morel', 'Rue Nationale'],
            ['11:00', 'Estimation maison', 'Marcq'],
            ['17:30', 'Contre-visite T2', 'Wazemmes'],
          ]}
        />
      ),
    },
    {
      tag: 'Elle arrive préparée',
      text: 'Devant l’immeuble, une notification rappelle le bien et les acquéreurs : T3 à 245 000 €, deuxième visite des Morel, ils hésitaient sur la cuisine.',
      time: '9:25',
      title: 'La fiche du bien l’attend',
      visual: (
        <MiniArrival
          place="au 12 rue Nationale"
          detail="T3 · 245 000 € · 2ᵉ visite des Morel"
        />
      ),
    },
    {
      tag: 'Rien ne se perd',
      text: 'Pas de réseau à la cave. Elle dicte son compte rendu, photographie la cave et la place de parking. Tout part dans la fiche dès que le réseau revient.',
      time: '10:05',
      title: 'Compte rendu dicté, photos rangées',
      visual: (
        <MiniOutbox
          rows={[
            'Compte rendu · visite Morel',
            '6 photos · cave et parking',
            'Tâche · rappeler les Morel jeudi',
          ]}
        />
      ),
    },
    {
      tag: 'Elle reconnaît chaque acquéreur',
      text: 'Un numéro inconnu sonne. Sur l’écran d’appel : Claire Morel, acquéreuse du T3 rue Nationale. Elle décroche en parlant du bon appartement.',
      time: '13:40',
      title: 'L’acquéreuse rappelle, elle sait qui c’est',
      visual: (
        <MiniCall
          name="Claire Morel"
          subtitle="Acquéreuse · T3 rue Nationale"
        />
      ),
    },
    {
      tag: 'Tout est au même endroit',
      text: 'L’offre signée arrive par mail. Bouton Partager, fiche du T3 : elle est dans le dossier, et Camille peut appeler le vendeur dans la minute.',
      time: '16:10',
      title: 'L’offre signée, rangée en deux taps',
      visual: <MiniShare file="Offre-Morel-signée.pdf" />,
    },
    {
      tag: 'Zéro ressaisie',
      text: 'Tout est déjà dans le CRM. Camille rentre chez elle. Toi, tu vois les visites du jour, les comptes rendus et l’offre du T3 sans attendre le lendemain.',
      time: '19:00',
      title: '19:00. Rien à ressaisir.',
      visual: <MiniSummary summary="3 visites · 2 comptes rendus · 1 offre" />,
    },
  ];

  return (
    <Section variant="tinted" id="journee">
      <Container>
        <SectionHeader
          eyebrow="Une journée de visites"
          title={
            <>
              Le téléphone prend les notes.
              <br />
              Ta négociatrice fait visiter.
            </>
          }
          lead="Voici la journée de Camille, négociatrice, avec l’app compagnon de ton CRM dans la poche. Un exemple : chaque app est construite sur ton CRM et ta façon de travailler."
        />
        <ol className="relative mt-14 before:absolute before:inset-y-0 before:left-[18px] before:w-0.5 before:bg-gradient-to-b before:from-border before:via-accent/30 before:to-border md:before:left-1/2 md:before:-translate-x-px">
          {moments.map((moment, index) => {
            const textLeft = index % 2 === 0;
            return (
              <li
                key={moment.time}
                className="mb-10 grid grid-cols-[44px_1fr] items-center gap-x-3.5 gap-y-3 md:mb-9 md:grid-cols-[1fr_80px_1fr] md:gap-0"
              >
                <span className="relative z-10 col-start-1 row-start-1 justify-self-start rounded-full border-2 border-accent bg-card px-1.5 py-1 font-display text-xs font-bold text-accent md:col-start-2 md:justify-self-center md:px-2.5 md:py-1.5 md:text-sm">
                  {moment.time}
                </span>
                <div
                  className={`col-start-2 row-start-1 md:row-start-1 ${
                    textLeft
                      ? 'md:col-start-1 md:pr-2 md:text-right'
                      : 'md:col-start-3 md:pl-2'
                  }`}
                >
                  <Text variant="h5" as="h3" className="mb-2">
                    {moment.title}
                  </Text>
                  <Text variant="c1" tone="muted">
                    {moment.text}
                  </Text>
                  <Badge variant="blue" size="sm" className="mt-3">
                    {moment.tag}
                  </Badge>
                </div>
                <div
                  className={`col-start-2 row-start-2 w-full max-w-[340px] md:row-start-1 ${
                    textLeft
                      ? 'md:col-start-3'
                      : 'md:col-start-1 md:justify-self-end'
                  }`}
                >
                  {moment.visual}
                </div>
              </li>
            );
          })}
        </ol>
      </Container>
    </Section>
  );
}

function Fonctions() {
  return (
    <Section id="fonctions">
      <Container>
        <SectionHeader
          align="left"
          eyebrow="Ce que fait l’app"
          title={
            <>
              Faite pour la visite,
              <br />
              branchée sur ton CRM.
            </>
          }
          lead="Les mêmes données que ton CRM web, mais pensées pour un négociateur debout sur un palier, le téléphone dans une main."
        />
        <CardGrid
          items={[
            [
              MapPinIcon,
              'La fiche en arrivant',
              'Devant l’adresse, l’app rappelle le bien, le prix, les acquéreurs attendus et ce qu’ils ont dit la dernière fois.',
            ],
            [
              MicrophoneIcon,
              'Le compte rendu dicté',
              '« Note pour le T3 rue Nationale… » Le compte rendu est rangé dans la fiche, prêt à être envoyé au vendeur.',
            ],
            [
              CameraIcon,
              'Les photos dans le dossier',
              'Photos prises dans l’app, rangées directement dans le bien. Rien ne traîne dans la pellicule.',
            ],
            [
              PhoneArrowDownLeftIcon,
              'L’acquéreur reconnu à l’appel',
              'Nom, bien visité et dernier échange s’affichent avant de décrocher.',
            ],
            [
              BellAlertIcon,
              'La relance d’après-visite',
              'Une tâche créée en visite devient un rappel le bon jour, même téléphone verrouillé.',
            ],
            [
              SignalSlashIcon,
              'Sans réseau',
              'Caves, parkings, immeubles anciens : tout est gardé dans le téléphone puis envoyé.',
            ],
          ]}
        />
      </Container>
    </Section>
  );
}

function Honnete() {
  return (
    <Section variant="tinted">
      <Container size="md">
        <SectionHeader
          eyebrow="On est honnêtes"
          title="Ton logiciel de transaction a déjà une app ?"
          lead={
            <>
              Alors garde-la. Cette offre est faite pour les agences qui ont
              construit leur propre CRM, souvent sur Supabase, et qui n’ont rien
              dans la poche de leurs négociateurs. Si tu te demandes si une PWA
              suffirait,{' '}
              <Link href="/pwa-vs-react-native" className={inlineLink}>
                le comparatif PWA vs React Native
              </Link>{' '}
              répond fonctionnalité par fonctionnalité.
            </>
          }
        />
      </Container>
    </Section>
  );
}

function Tarif() {
  const launch = [
    'Ton app iPhone et Android, à ton nom et aux couleurs de l’agence',
    'Biens, acquéreurs, vendeurs, comptes rendus dictés, tâches du jour',
    'Visites du jour sur l’écran du téléphone',
    'Notes et photos gardées même sans réseau',
    'Chaque négociateur ne voit que ses dossiers',
    'Toute l’agence équipée, en privé',
  ];
  const run = [
    'L’app toujours à jour, tu n’as rien à gérer',
    'Elle suit les évolutions de ton CRM',
    'Un souci ? Réglé sous 48 h',
    '1 nouveauté par mois : acquéreur reconnu à l’appel, fiche en arrivant, Siri…',
  ];

  return (
    <Section id="tarif">
      <Container>
        <SectionHeader
          eyebrow="Tarif"
          title={
            <>
              Un prix fixe pour lancer.
              <br />
              Un abonnement seulement si tu veux.
            </>
          }
          lead="Le même prix pour une agence de 3 négociateurs ou un réseau de 40 : on ne facture pas au siège."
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
            <CheckList items={launch} />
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
            <CheckList items={run} />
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

function Questions() {
  return (
    <Section id="faq" spacing="md" variant="tinted">
      <Container size="sm">
        <SectionHeader
          align="left"
          eyebrow="Questions"
          title="Les questions des agences."
        />
        {/* Faq brings its own py-24; the section already sets the rhythm. */}
        <div className="-mx-4 [&>div]:py-0">
          <Faq faqs={FAQ_ITEMS} title="" />
        </div>
      </Container>
    </Section>
  );
}

function Final() {
  return (
    <Section variant="grid" id="cta" className="!py-28 text-center">
      <Container size="lg">
        <Text variant="h1" as="h2" className="mx-auto mb-6 max-w-3xl">
          Ton CRM, tu l’as.{' '}
          <Highlight tone="blue">L’app de tes négociateurs</Highlight>, c’est 2
          semaines de dev.
        </Text>
        <Text variant="lead" tone="muted" className="mx-auto mb-8 max-w-xl">
          20 minutes pour voir ce que ton agence y gagnerait. Réponse franche,
          même si c’est non.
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

export default function AppMobileCrmImmobilierPage() {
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
      <LinkedInOgImage seo={SEO} />
      <JsonLd data={structuredData} />

      <Hero />
      <Probleme />
      <Journee />
      <Fonctions />
      <Honnete />
      <Tarif />
      <Questions />
      <Final />
    </PageShell>
  );
}
