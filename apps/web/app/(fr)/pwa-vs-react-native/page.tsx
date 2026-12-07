import { CheckIcon, MinusIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { Avatar } from '@weshipit/ui/avatar/avatar';
import { LinkButton } from '@weshipit/ui/button/link-button';
import { Container } from '@weshipit/ui/container/container';
import { Highlight } from '@weshipit/ui/highlight/highlight';
import { Icon } from '@weshipit/ui/icon/icon';
import { Section } from '@weshipit/ui/section/section';
import { Surface } from '@weshipit/ui/surface/surface';
import { Text } from '@weshipit/ui/text/text';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { JsonLd } from '../../../components/json-ld';
import { LinkedInOgImage } from '../../../components/linkedin-og-image';
import { PageShell } from '../../../components/page-shell';
import { linksApi } from '../../../utils/links';
import { buildMetadata, PageSeo, SITE_URL } from '../../../utils/seo/metadata';

const PATH = '/pwa-vs-react-native';
const PAGE_URL = `${SITE_URL}${PATH}`;

/** Shown on the page and sent as `dateModified`: change both together. */
const UPDATED_AT = '2026-12-07';
const UPDATED_AT_LABEL = '7 décembre 2026';

const SEO: PageSeo = {
  locale: 'fr_FR',
  ogImageKicker: 'PWA vs React Native',
  ogImageSubline: '24 fonctionnalités comparées, iPhone et Android',
  ogImageTitle: 'Ton CRM en PWA ou en vraie app React Native ?',
  path: PATH,
  seoDescription:
    'PWA ou React Native pour l’app mobile de ton CRM ? Notifications, géolocalisation en arrière-plan, appelant identifié, hors ligne, Face ID : 24 fonctionnalités comparées sur iPhone et Android.',
  seoTitle: 'PWA vs React Native : le comparatif pour ton CRM',
};

export const metadata: Metadata = buildMetadata(SEO);

const CTA_URL = linksApi.cal.ONBOARDING;
const CTA_LABEL = 'Réserver un diagnostic de 20 min';
const OFFER_PATH = '/app-mobile-crm';

/** Same Gravatar as the home page. */
const DAVID_EMAIL = 'david@weshipit.today';

type Support = 'yes' | 'partial' | 'no';

interface Feature {
  android: Support;
  ios: Support;
  /** What it means for a sales rep in the field. */
  label: string;
  note?: string;
  /** The React Native / Expo module that gives access to it. */
  rn: string;
}

const FEATURE_GROUPS: Array<{ features: Feature[]; title: string }> = [
  {
    title: 'Notifications et écran',
    features: [
      {
        android: 'yes',
        ios: 'partial',
        label: 'Notifications push',
        note: 'Sur iPhone, seulement une fois la PWA ajoutée à l’écran d’accueil (iOS 16.4+).',
        rn: 'expo-notifications',
      },
      {
        android: 'no',
        ios: 'no',
        label: 'Rappel programmé sans serveur (« relancer Dupont à 9 h »)',
        rn: 'expo-notifications',
      },
      {
        android: 'partial',
        ios: 'yes',
        label: 'Pastille sur l’icône (3 relances en retard)',
        note: 'Sur Android, l’affichage dépend du launcher.',
        rn: 'expo-notifications',
      },
      {
        android: 'no',
        ios: 'no',
        label: 'Widget écran d’accueil et écran verrouillé',
        rn: 'WidgetKit / Glance (module Expo)',
      },
      {
        android: 'no',
        ios: 'no',
        label: 'Live Activity : le prochain rendez-vous dans la Dynamic Island',
        rn: 'ActivityKit (module Expo)',
      },
    ],
  },
  {
    title: 'Sur le terrain',
    features: [
      {
        android: 'yes',
        ios: 'yes',
        label: 'Position GPS, app ouverte',
        rn: 'expo-location',
      },
      {
        android: 'no',
        ios: 'no',
        label: 'Rappel en arrivant chez le client (geofencing)',
        rn: 'expo-location + expo-task-manager',
      },
      {
        android: 'yes',
        ios: 'partial',
        label: 'Base de données locale hors ligne',
        note: 'Sur iPhone, Safari peut purger le stockage d’une PWA quand l’espace manque.',
        rn: 'expo-sqlite',
      },
      {
        android: 'partial',
        ios: 'no',
        label: 'Envoi automatique au retour du réseau, app fermée',
        note: 'Background Sync existe sur Chrome Android, pas sur Safari.',
        rn: 'expo-background-task',
      },
      {
        android: 'yes',
        ios: 'yes',
        label: 'Photo de chantier ou de vitrine',
        rn: 'expo-camera, expo-image-picker',
      },
      {
        android: 'yes',
        ios: 'partial',
        label: 'Scan de code-barres ou de QR code',
        note: 'Safari n’a pas d’API de détection : il faut une librairie JavaScript, plus lente.',
        rn: 'expo-camera',
      },
      {
        android: 'yes',
        ios: 'partial',
        label: 'Note dictée, transcrite sur le téléphone',
        rn: 'expo-speech-recognition',
      },
      {
        android: 'yes',
        ios: 'no',
        label: 'Lecture de badge ou d’étiquette NFC',
        rn: 'react-native-nfc-manager',
      },
      {
        android: 'yes',
        ios: 'no',
        label: 'Bluetooth : imprimante de reçus, lecteur, balance',
        rn: 'react-native-ble-plx',
      },
    ],
  },
  {
    title: 'Téléphone et contacts',
    features: [
      {
        android: 'no',
        ios: 'no',
        label: 'Nom du client affiché quand il appelle',
        rn: 'CallKit / CallScreeningService (module Expo)',
      },
      {
        android: 'partial',
        ios: 'no',
        label: 'Lire et créer des contacts dans le téléphone',
        note: 'Chrome Android permet seulement de choisir un contact existant.',
        rn: 'expo-contacts',
      },
      {
        android: 'no',
        ios: 'no',
        label: 'Ajouter le rendez-vous dans l’agenda du téléphone',
        rn: 'expo-calendar',
      },
      {
        android: 'yes',
        ios: 'no',
        label: 'Bouton Partager → ranger un PDF dans la fiche client',
        rn: 'Share Extension (expo-share-intent)',
      },
      {
        android: 'no',
        ios: 'no',
        label: '« Dis Siri, note pour Dupont »',
        rn: 'App Intents (module Expo)',
      },
      {
        android: 'yes',
        ios: 'no',
        label: 'Retour haptique (vibration au tap)',
        rn: 'expo-haptics',
      },
    ],
  },
  {
    title: 'Sécurité et distribution',
    features: [
      {
        android: 'partial',
        ios: 'partial',
        label: 'Ouverture par Face ID ou empreinte',
        note: 'Une PWA peut utiliser les passkeys pour se connecter, pas pour déverrouiller des données locales.',
        rn: 'expo-local-authentication',
      },
      {
        android: 'no',
        ios: 'no',
        label: 'Jetons de connexion chiffrés (Keychain / Keystore)',
        rn: 'expo-secure-store',
      },
      {
        android: 'yes',
        ios: 'partial',
        label: 'Installation par toute l’équipe',
        note: 'Sur iPhone, chaque commercial passe par Partager → Sur l’écran d’accueil. Pas de store, pas de lien d’installation.',
        rn: 'App Store et Play Store, en privé',
      },
      {
        android: 'yes',
        ios: 'yes',
        label: 'Mise à jour sans repasser par les stores',
        rn: 'expo-updates',
      },
      {
        android: 'partial',
        ios: 'partial',
        label: 'Listes fluides de milliers de fiches',
        rn: 'FlashList',
      },
      {
        android: 'partial',
        ios: 'partial',
        label: 'Gestes natifs : retour par glissement, feuilles, menus',
        rn: 'Expo Router (native stack)',
      },
    ],
  },
];

const ALL_FEATURES = FEATURE_GROUPS.flatMap((group) => group.features);
const FEATURE_COUNT = ALL_FEATURES.length;
const IOS_YES = ALL_FEATURES.filter((f) => f.ios === 'yes').length;

const FAQ_ITEMS = [
  {
    answer: `Pas pour un usage terrain. Une PWA, c’est ton site web installé sur l’écran d’accueil : elle reprend ton CRM tel quel, sans store. Une app React Native utilise les API du téléphone. Sur les ${FEATURE_COUNT} fonctionnalités de notre comparatif, une PWA n’en a que ${IOS_YES} pleinement sur iPhone, contre ${FEATURE_COUNT} pour React Native.`,
    question: 'Une PWA, c’est une vraie application mobile ?',
  },
  {
    answer:
      'Oui, depuis iOS 16.4, mais seulement si la PWA a été ajoutée à l’écran d’accueil et que l’utilisateur a accepté les notifications depuis l’app. Une PWA ne peut pas non plus programmer un rappel local sans serveur, ni réveiller l’app en arrivant chez un client.',
    question: 'Les notifications push marchent-elles sur iPhone avec une PWA ?',
  },
  {
    answer:
      'Parce qu’elle reste une page web dans Safari ou Chrome : le défilement, les transitions et le clavier sont ceux du navigateur, et chaque écran se recharge depuis le réseau. React Native affiche de vrais composants iOS et Android, ouverts depuis l’appareil, avec les gestes que tes commerciaux connaissent déjà.',
    question: 'Pourquoi ma PWA semble lente par rapport à une app ?',
  },
  {
    answer:
      'Garde ta PWA si ton équipe travaille surtout au bureau, ouvre le CRM quelques fois par semaine et n’a besoin ni du hors ligne, ni de rappels, ni de l’appelant identifié. Elle ne coûte rien de plus et suffit largement.',
    question: 'Quand est-ce qu’une PWA suffit ?',
  },
  {
    answer:
      'Non. L’app React Native se branche sur la même base Supabase que ton CRM web, avec les mêmes comptes et les mêmes règles d’accès. Ton CRM reste tel quel, l’app est un deuxième client de tes données.',
    question: 'Faut-il réécrire mon CRM pour passer à React Native ?',
  },
  {
    answer:
      'Claude écrit volontiers du React Native, mais une app livrée, c’est aussi les comptes Apple et Google, la signature, la distribution privée, les permissions, le hors ligne et les mises à jour. C’est ce qu’on fait en 2 semaines de développement pour 5 000 € HT.',
    question: 'Je peux faire l’app React Native moi-même avec Claude ?',
  },
];

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@id': PAGE_URL,
      '@type': 'WebPage',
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
          name: 'PWA vs React Native',
          position: 2,
        },
      ],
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

const inlineLink =
  'font-medium text-neutral-950 underline decoration-border underline-offset-4 hover:decoration-accent dark:text-neutral-100';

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

const SUPPORT: Record<
  Support,
  {
    icon: typeof CheckIcon;
    label: string;
    tone: 'success' | 'muted' | 'destructive';
  }
> = {
  no: { icon: XMarkIcon, label: 'Impossible', tone: 'destructive' },
  partial: { icon: MinusIcon, label: 'Partiel', tone: 'muted' },
  yes: { icon: CheckIcon, label: 'Oui', tone: 'success' },
};

function SupportCell({ value }: { value: Support }) {
  const { icon, label, tone } = SUPPORT[value];
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon icon={icon} tone={tone} size="sm" />
      <Text
        as="span"
        variant="small"
        tone={value === 'yes' ? 'default' : 'muted'}
      >
        {label}
      </Text>
    </span>
  );
}

function Hero() {
  const facts: Array<[string, string]> = [
    ['PWA', 'Ton CRM web, installé sur l’écran d’accueil'],
    ['React Native', 'Une vraie app iPhone et Android, sur tes données'],
    [
      'Comparés',
      `${FEATURE_COUNT} fonctionnalités dont ton équipe terrain a besoin`,
    ],
    [
      'PWA sur iPhone',
      `${IOS_YES} sur ${FEATURE_COUNT} pleinement disponibles`,
    ],
    ['React Native', `${FEATURE_COUNT} sur ${FEATURE_COUNT}`],
  ];

  return (
    <Section variant="grid" spacing="hero" className="!pt-24 !pb-16">
      <Container className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <Text variant="c2" tone="muted" className="mb-6">
            Pour les CRM codés avec{' '}
            <Highlight as="span" tone="purple">
              Claude
            </Highlight>
            , sur{' '}
            <Highlight as="span" tone="accent">
              Supabase
            </Highlight>
          </Text>
          <Text variant="h1" as="h1" className="mb-6">
            <Highlight tone="blue">PWA</Highlight> ou React Native pour ton
            CRM&nbsp;?
          </Text>
          <Text variant="lead" tone="muted" className="mb-8 max-w-xl">
            Tu as vibe codé ton CRM, et en une soirée Claude en a fait une PWA.
            Elle s’installe, elle affiche tes fiches. Mais sur le terrain, elle
            rame, elle oublie, et elle ne fait rien tant qu’on ne l’ouvre pas.
            Une app React Native se branche sur les mêmes données et accède à
            tout le téléphone&nbsp;: voici exactement ce que ça change.
          </Text>
          <div className="flex flex-wrap gap-3">
            <LinkButton href="#comparatif" variant="primary" size="xl">
              Voir le comparatif
            </LinkButton>
            <LinkButton href="#cta" variant="outline" size="xl">
              Passer à React Native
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
              Par{' '}
              <strong className="text-neutral-950 dark:text-neutral-100">
                David Leuliette
              </strong>
              , React Native depuis 2016 · mis à jour le{' '}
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
                key={`${label}-${value}`}
                className="grid grid-cols-[7.5rem_1fr] items-baseline gap-3"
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

function Ressenti() {
  const items: Array<[string, string, string]> = [
    [
      'Le défilement',
      'Une page web qui glisse, avec le rebond du navigateur et des saccades sur une longue liste.',
      'Des listes natives qui suivent le doigt, même avec 5 000 fiches.',
    ],
    [
      'L’ouverture',
      'Un écran blanc, puis le chargement depuis le réseau. Au sous-sol, rien.',
      'L’app s’ouvre sur les données déjà sur le téléphone, réseau ou pas.',
    ],
    [
      'Les gestes',
      'Le retour par glissement ferme parfois la page entière. Les menus sont ceux du web.',
      'Retour, feuilles, menus : les gestes iOS et Android que ton équipe connaît déjà.',
    ],
    [
      'App fermée',
      'Elle dort. Pas de rappel en arrivant, pas d’envoi en attente, pas de nom à l’appel.',
      'Elle prévient au bon moment, même dans la poche.',
    ],
  ];

  return (
    <Section variant="tinted">
      <Container>
        <SectionHeader
          eyebrow="Le ressenti"
          title={
            <>
              Pourquoi ta PWA semble
              <br />« un peu cheap »
            </>
          }
          lead="Ce n’est pas Claude qui a mal codé. Une PWA reste une page web dans un navigateur, et ton équipe le sent au premier geste."
        />
        <div className="grid gap-4 md:grid-cols-2">
          {items.map(([title, pwa, native]) => (
            <Surface key={title} elevation="raised" padding="lg">
              <Text variant="h5" as="h3" className="mb-4">
                {title}
              </Text>
              <div className="space-y-3">
                <Text
                  as="p"
                  variant="c1"
                  tone="muted"
                  className="flex items-start gap-3"
                >
                  <Icon
                    icon={XMarkIcon}
                    tone="destructive"
                    className="mt-0.5"
                  />
                  <span>
                    <strong className="font-semibold">PWA&nbsp;: </strong>
                    {pwa}
                  </span>
                </Text>
                <Text as="p" variant="c1" className="flex items-start gap-3">
                  <Icon icon={CheckIcon} className="mt-0.5" />
                  <span>
                    <strong className="font-semibold">
                      React Native&nbsp;:{' '}
                    </strong>
                    {native}
                  </span>
                </Text>
              </div>
            </Surface>
          ))}
        </div>
      </Container>
    </Section>
  );
}

function Comparatif() {
  return (
    <Section id="comparatif">
      <Container>
        <SectionHeader
          eyebrow="Le comparatif"
          title={
            <>
              {FEATURE_COUNT} fonctionnalités,
              <br />
              ce que chaque option sait faire
            </>
          }
          lead={
            <>
              Pour chaque besoin terrain, le module React Native qui y donne
              accès, et ce qu’une PWA peut faire sur iPhone (Safari) et sur
              Android (Chrome) en décembre 2026.
            </>
          }
        />

        <div className="mb-4 flex flex-wrap gap-x-6 gap-y-2">
          {(['yes', 'partial', 'no'] as const).map((value) => (
            <SupportCell key={value} value={value} />
          ))}
        </div>

        <div className="overflow-x-auto rounded-xl bg-card ring-1 ring-border">
          <table className="w-full min-w-[760px] text-left text-sm">
            <caption className="sr-only">
              Fonctionnalités disponibles avec React Native et avec une PWA sur
              iPhone et Android
            </caption>
            <thead className="bg-secondary text-neutral-950 dark:text-neutral-100">
              <tr>
                <th scope="col" className="p-4 font-medium">
                  Fonctionnalité
                </th>
                <th scope="col" className="p-4 font-medium">
                  React Native
                  <span className="block text-xs font-normal text-neutral-500 dark:text-neutral-400">
                    module qui y donne accès
                  </span>
                </th>
                <th scope="col" className="p-4 font-medium">
                  PWA iPhone
                </th>
                <th scope="col" className="p-4 font-medium">
                  PWA Android
                </th>
              </tr>
            </thead>
            {FEATURE_GROUPS.map((group) => (
              <tbody key={group.title}>
                <tr>
                  <th
                    scope="colgroup"
                    colSpan={4}
                    className="bg-secondary/50 px-4 pt-6 pb-2 text-xs font-semibold tracking-wide text-accent uppercase"
                  >
                    {group.title}
                  </th>
                </tr>
                {group.features.map((feature) => (
                  <tr
                    key={feature.label}
                    className="align-top even:bg-secondary/30"
                  >
                    <th scope="row" className="p-4 font-normal">
                      <span className="font-medium text-neutral-950 dark:text-neutral-100">
                        {feature.label}
                      </span>
                      {feature.note && (
                        <Text
                          as="span"
                          variant="small"
                          tone="muted"
                          className="mt-1 block max-w-md"
                        >
                          {feature.note}
                        </Text>
                      )}
                    </th>
                    <td className="p-4">
                      <span className="inline-flex items-start gap-1.5">
                        <Icon icon={CheckIcon} size="sm" className="mt-0.5" />
                        <code className="font-mono text-xs text-neutral-700 dark:text-neutral-300">
                          {feature.rn}
                        </code>
                      </span>
                    </td>
                    <td className="p-4">
                      <SupportCell value={feature.ios} />
                    </td>
                    <td className="p-4">
                      <SupportCell value={feature.android} />
                    </td>
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
        <Text variant="small" tone="muted" className="mt-4">
          « Module Expo » : quelques dizaines de lignes de Swift ou de Kotlin
          exposées à React Native avec l’Expo Modules API. Ton équipe ne voit
          que le résultat.
        </Text>
      </Container>
    </Section>
  );
}

function Verdict() {
  const keep = [
    'Ton équipe travaille surtout au bureau',
    'Le CRM s’ouvre quelques fois par semaine',
    'Pas besoin du hors ligne, des rappels ni de l’appelant identifié',
  ];
  const go = [
    'Tes commerciaux sont sur la route toute la journée',
    'Des notes se perdent entre le rendez-vous et le soir',
    'Ton équipe est sur iPhone, là où la PWA est la plus limitée',
  ];

  return (
    <Section variant="tinted">
      <Container>
        <SectionHeader
          eyebrow="Le verdict"
          title="Garde ta PWA, ou passe à React Native&nbsp;?"
          lead="La PWA est une excellente maquette : elle prouve que ton équipe veut ton CRM dans la poche. Reste à savoir si elle suffit."
        />
        <div className="grid gap-4 md:grid-cols-2">
          <Surface variant="muted" padding="lg">
            <Text variant="h5" as="h3" className="mb-5">
              Garde ta PWA si…
            </Text>
            <ul className="space-y-3">
              {keep.map((item) => (
                <Text
                  as="li"
                  key={item}
                  variant="c1"
                  tone="muted"
                  className="flex items-start gap-3"
                >
                  <Icon icon={CheckIcon} tone="muted" className="mt-0.5" />
                  {item}
                </Text>
              ))}
            </ul>
          </Surface>
          <Surface variant="primary" elevation="raised" padding="lg">
            <Text variant="h5" as="h3" className="mb-5">
              Passe à React Native si…
            </Text>
            <ul className="space-y-3">
              {go.map((item) => (
                <Text
                  as="li"
                  key={item}
                  variant="c1"
                  className="flex items-start gap-3"
                >
                  <Icon icon={CheckIcon} className="mt-0.5" />
                  {item}
                </Text>
              ))}
            </ul>
          </Surface>
        </div>
      </Container>
    </Section>
  );
}

function Questions() {
  return (
    <Section id="faq">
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
  const included = [
    'Ton app iPhone et Android, à ton nom',
    'Branchée sur ta base Supabase, ton CRM intact',
    'Notes gardées sans réseau, rendez-vous sur l’écran',
    'Installée en privé par toute l’équipe',
  ];

  return (
    <Section variant="grid" id="cta" className="!py-28">
      <Container size="lg" className="text-center">
        <Text variant="h6" className="mb-6">
          <Highlight tone="yellow">2 semaines de dev · 5 000 € HT</Highlight>
        </Text>
        <Text variant="h1" as="h2" className="mx-auto mb-6 max-w-3xl">
          Ta PWA a prouvé le besoin.{' '}
          <Highlight tone="blue">L’app React Native</Highlight> fait le travail.
        </Text>
        <Text variant="lead" tone="muted" className="mx-auto mb-8 max-w-xl">
          On fait ensemble l’app compagnon de ton CRM, sur les mêmes données. 20
          minutes pour voir si ton équipe y gagnerait. Réponse franche, même si
          c’est « garde ta PWA ».
        </Text>
        <ul className="mx-auto mb-10 flex max-w-3xl flex-wrap justify-center gap-x-6 gap-y-3">
          {included.map((item) => (
            <Text
              as="li"
              key={item}
              variant="c1"
              tone="muted"
              className="inline-flex items-center gap-2"
            >
              <Icon icon={CheckIcon} size="sm" />
              {item}
            </Text>
          ))}
        </ul>
        <div className="flex flex-wrap justify-center gap-3">
          <LinkButton href={CTA_URL} isExternalLink variant="primary" size="xl">
            {CTA_LABEL}
          </LinkButton>
          <LinkButton href={OFFER_PATH} variant="outline" size="xl">
            Voir l’offre app compagnon
          </LinkButton>
        </div>
        <Text variant="small" tone="muted" className="mt-8">
          Voir aussi&nbsp;:{' '}
          <Link href={OFFER_PATH} className={inlineLink}>
            app mobile pour ton CRM
          </Link>
          ,{' '}
          <Link href="/expert-react-native" className={inlineLink}>
            expert React Native
          </Link>
          ,{' '}
          <Link href="/podcast" className={inlineLink}>
            podcast
          </Link>
        </Text>
      </Container>
    </Section>
  );
}

export default function PwaVsReactNativePage() {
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
      <Ressenti />
      <Comparatif />
      <Verdict />
      <Questions />
      <Final />
    </PageShell>
  );
}
