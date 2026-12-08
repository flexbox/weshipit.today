import {
  Avatar,
  Badge,
  Button,
  Container,
  Faq,
  Highlight,
  Icon,
  Section,
  Surface,
  Text,
} from '@weshipit/ui';

import {
  CheckIcon,
  CircleStackIcon,
  ClockIcon,
  CodeBracketIcon,
  DevicePhoneMobileIcon,
  LifebuoyIcon,
  LinkIcon,
  LockClosedIcon,
  PaperAirplaneIcon,
  PlusCircleIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import Head from 'next/head';
import Link from 'next/link';
import { useState, type ComponentType, type ReactNode } from 'react';
import {
  BentoIllustration,
  CallIllustration,
  HeroPhones,
  MapIllustration,
  MiniArrival,
  MiniCall,
  MiniOutbox,
  MiniSchedule,
  MiniShare,
  MiniSummary,
  QueueIllustration,
  ScheduleIllustration,
  ShareSheet,
  VoiceIllustration,
} from '../components/app-mobile-crm/mockups';
import { Layout } from '../components/layout';
import { linksApi } from '../utils/links';

const CTA_LABEL = 'Réserver un diagnostic de 20 min';
const CTA_LABEL_SHORT = 'Réserver un diagnostic';
const CTA_URL = linksApi.cal.ONBOARDING;

const LAUNCH_PRICE = 5000;
/** Same Gravatar as the home page. */
const DAVID_EMAIL = 'david@weshipit.today';
const PAGE_URL = 'https://weshipit.today/app-mobile-crm';

const eur = (n: number) =>
  `${Math.round(n).toLocaleString('fr-FR').replace(/ /g, ' ')} €`;

const faqs = [
  {
    answer:
      "Au bureau, ton CRM web suffit. Sur le terrain, il faut un outil qui te prévient au bon moment, garde tes notes sans réseau et s'ouvre d'un regard. C'est ça, l'app compagnon. Et si on pense qu'elle ne t'apportera rien, on te le dit au premier appel.",
    id: 'faq-crm-1',
    question: 'Pourquoi pas juste mon CRM sur le téléphone ?',
  },
  {
    answer:
      "Justement. Trois boutons, un lien pour l'installer, cinq minutes pour la prendre en main. Si c'est plus compliqué que d'envoyer un SMS, on l'a mal faite.",
    id: 'faq-crm-2',
    question: "Mon équipe n'est pas très « appli »…",
  },
  {
    answer:
      'Oui, et c’est voulu : on la fait avec toi, pas à ta place. Tu ouvres tes comptes Apple et Google en 30 minutes de visio avec moi, tu me donnes accès à ton projet Supabase, et quelqu’un chez toi valide les écrans au fil de l’eau. Le code, c’est moi.',
    id: 'faq-crm-3',
    question: "J'ai quelque chose à faire de mon côté ?",
  },
  {
    answer:
      "Oui. L'app se branche directement sur ta base Supabase, avec les mêmes comptes et les mêmes données que ton CRM web. Si ta base est ailleurs, on te le dit franchement au premier appel.",
    id: 'faq-crm-4',
    question: 'Mon CRM doit être sur Supabase ?',
  },
  {
    answer:
      'Non. Elle est construite pour ton CRM et ton métier, à ton nom. Elle t’appartient.',
    id: 'faq-crm-5',
    question: "C'est une app générique avec mon logo ?",
  },
  {
    answer: 'Non. Elle est privée : seule ton équipe peut l’installer.',
    id: 'faq-crm-6',
    question: 'Tout le monde pourra la télécharger ?',
  },
  {
    answer:
      "L'app lit les mêmes données. Une nouveauté côté CRM, un nouvel écran dans l'app : c'est compris dans l'abonnement.",
    id: 'faq-crm-7',
    question: 'Et si je fais évoluer mon CRM ?',
  },
  {
    answer:
      "Tu gardes tout, l'app continue de tourner. Il faudra juste quelqu'un pour une mise à jour une à deux fois par an.",
    id: 'faq-crm-8',
    question: "Et si j'arrête après le lancement ?",
  },
  {
    answer:
      "Les 2 semaines, c'est le temps de développement. Elles démarrent quand j'ai tes accès Supabase et tes comptes Apple et Google ouverts. Si j'attends un accès ou une validation de ton côté, le chrono attend aussi. Le lancement se règle à la commande, avant qu'on démarre.",
    id: 'faq-crm-9',
    question: 'Quand est-ce que je paie, et quand les 2 semaines commencent ?',
  },
];

function SectionHeader({
  align = 'center',
  eyebrow,
  lead,
  title,
}: {
  align?: 'center' | 'left';
  eyebrow: string;
  lead?: string;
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

function CheckList({
  items,
  tone = 'default',
}: {
  items: string[];
  tone?: 'default' | 'muted';
}) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <Text
          as="li"
          variant="c1"
          tone={tone}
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
    ['2 sem.', 'toute l’équipe équipée'],
    ['0 €', 'par utilisateur'],
    ['100 %', 'à ton nom : code, comptes, marque'],
    ['5 min', 'de prise en main'],
  ];

  return (
    <>
      <Section
        variant="grid"
        spacing="hero"
        className="overflow-hidden !pt-24 !pb-16"
      >
        <Container className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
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
              Tu as vibe codé ton CRM.
              <br />
              Je te fais <Highlight tone="blue">l’app compagnon</Highlight>.
            </Text>
            <Text variant="lead" tone="muted" className="mb-8 max-w-xl">
              Ton CRM est parfait au bureau. Ton app compagnon l’emmène sur le
              terrain&nbsp;: tes commerciaux préparent chaque rendez-vous,
              notent tout sur le moment et n’oublient plus une relance.
              Résultat&nbsp;: plus de deals signés.
            </Text>
            <div className="flex flex-wrap gap-3">
              <Button as="a" href="#roi" size="xl" variant="primary">
                Calculer mon ROI
              </Button>
              <Button as="a" href="#journee" size="xl" variant="outline">
                Voir une journée avec l’app
              </Button>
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
          <HeroPhones />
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
  const pains = [
    [
      '20 min',
      'de ressaisie chaque soir',
      'Les notes du jour restent sur un carnet ou dans la tête. Une partie n’arrive jamais dans le CRM.',
    ],
    [
      '3 taps',
      'pour retrouver une fiche… quand ça marche',
      'Zoom, session expirée, mot de passe à retaper sur un parking. Résultat : on n’ouvre pas la fiche avant d’entrer.',
    ],
    [
      '0',
      'app dans la poche',
      'Avec Claude, tu as codé un super CRM web. Mais une vraie app sur le téléphone de ton équipe, c’est un autre métier.',
    ],
  ];

  return (
    <Section>
      <Container>
        <SectionHeader
          eyebrow="Le problème"
          title={
            <>
              Ton CRM est taillé pour ton métier.
              <br />
              Sur le terrain, il ne suit pas.
            </>
          }
          lead="Tu l’as construit en quelques semaines. Il fait exactement ce dont ton équipe a besoin… tant qu’elle est derrière un écran."
        />
        <div className="grid gap-4 md:grid-cols-3">
          {pains.map(([value, title, text]) => (
            <Surface key={value} elevation="raised">
              <Text variant="h2" as="div" tone="destructive">
                {value}
              </Text>
              <Text variant="h6" as="h3" className="mt-3 mb-2">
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
      text: 'Café en main, Julie voit ses rendez-vous du jour sur l’écran verrouillé. Rien à ouvrir, rien à chercher.',
      time: '8:45',
      title: 'Sa journée, sans déverrouiller',
      visual: <MiniSchedule />,
    },
    {
      tag: 'Elle arrive préparée',
      text: 'Devant la boulangerie, une notification lui rappelle le contexte : devis de 4 800 € envoyé le 2/12, relance prévue. Elle entre préparée.',
      time: '9:58',
      title: 'Elle arrive, la fiche l’attend',
      visual: <MiniArrival />,
    },
    {
      tag: 'Rien ne se perd',
      text: 'Pas de réseau dans le parking ? Elle dicte sa note et range le téléphone. Elle arrive dans le CRM toute seule, dès que le réseau revient.',
      time: '10:40',
      title: 'Note prise au sous-sol, envoyée toute seule',
      visual: <MiniOutbox />,
    },
    {
      tag: 'Elle reconnaît chaque client',
      text: 'Un numéro inconnu sonne. Sur l’écran d’appel : Pierre Dupont, Boulangerie Dupont, devis en cours. Elle décroche par son prénom.',
      time: '14:10',
      title: 'Le client rappelle, elle sait qui c’est',
      visual: <MiniCall subtitle="Boulangerie Dupont · devis 4 800 €" />,
    },
    {
      tag: 'Tout est au même endroit',
      text: 'Le client renvoie le devis signé par mail. Bouton Partager, choix de la fiche Dupont : il est dans le CRM.',
      time: '16:20',
      title: 'Le devis signé, rangé en deux taps',
      visual: <MiniShare />,
    },
    {
      tag: 'Zéro ressaisie',
      text: 'Tout est déjà dans le CRM. Elle rentre chez elle. Toi, tu as un pipeline à jour et tu sais exactement où en est chaque deal.',
      time: '18:00',
      title: '18:00. Rien à ressaisir.',
      visual: <MiniSummary />,
    },
  ];

  return (
    <Section variant="tinted" id="journee">
      <Container>
        <SectionHeader
          eyebrow="Une journée avec ton app"
          title={
            <>
              Le téléphone travaille.
              <br />
              Ton commercial vend.
            </>
          }
          lead="Voici la journée de Julie, commerciale terrain, avec ton app compagnon dans la poche."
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

function BentoCard({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <Surface elevation="raised" className={`flex flex-col ${className}`}>
      {children}
    </Surface>
  );
}

function BentoText({ text, title }: { text: string; title: string }) {
  return (
    <>
      <Text variant="h6" as="h3" className="mt-4 mb-1">
        {title}
      </Text>
      <Text variant="c1" tone="muted">
        {text}
      </Text>
    </>
  );
}

function Benefices() {
  return (
    <Section>
      <Container>
        <SectionHeader
          align="left"
          eyebrow="Ce que ça change pour ton équipe"
          title={
            <>
              Plus de temps à vendre.
              <br />
              Moins de temps à saisir.
            </>
          }
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <BentoCard className="lg:col-span-3">
            <CallIllustration />
            <BentoText
              title="Il appelle, tu sais qui c’est"
              text="Nom, société et dernier échange s’affichent avant de décrocher. Plus jamais de « euh… c’est de la part de ? »."
            />
          </BentoCard>
          <BentoCard className="lg:col-span-3">
            <BentoIllustration>
              <MapIllustration className="block h-[150px] w-full" />
            </BentoIllustration>
            <BentoText
              title="Chaque rendez-vous préparé"
              text="En arrivant chez un client, l’app rappelle le contexte : dernier échange, devis en cours, prochaine étape."
            />
          </BentoCard>
          <BentoCard className="lg:col-span-2">
            <QueueIllustration />
            <BentoText
              title="Zéro note perdue"
              text="Même sans réseau, tout est gardé puis envoyé."
            />
          </BentoCard>
          <BentoCard className="lg:col-span-2">
            <ScheduleIllustration />
            <BentoText
              title="La journée en un coup d’œil"
              text="Les rendez-vous du jour, directement sur l’écran du téléphone."
            />
          </BentoCard>
          <BentoCard className="lg:col-span-2">
            <VoiceIllustration />
            <BentoText
              title="Les mains sur le volant"
              text="« Dis Siri, note pour Dupont. » La note est rangée."
            />
          </BentoCard>
          <BentoCard className="items-center gap-6 sm:flex-row lg:col-span-4">
            <div className="w-full flex-1">
              <BentoIllustration>
                <ShareSheet second={['🖼️', 'Photos']} />
              </BentoIllustration>
            </div>
            <div className="flex-1">
              <Text variant="h6" as="h3" className="mb-1">
                Tout finit dans le CRM
              </Text>
              <Text variant="c1" tone="muted">
                Un mail, un devis signé, une photo de chantier : un bouton,
                c’est rangé dans la bonne fiche.
              </Text>
            </div>
          </BentoCard>
          <BentoCard className="justify-center lg:col-span-2">
            <Text variant="h2" as="div" tone="primary">
              1 regard
            </Text>
            <BentoText
              title="Et c’est ouvert"
              text="Face ID : plus jamais de mot de passe retapé sur un parking."
            />
          </BentoCard>
        </div>
        <ParMetier />
      </Container>
    </Section>
  );
}

const INDUSTRY_PAGES: Array<{ href: string; text: string; title: string }> = [
  {
    href: '/app-mobile-crm/immobilier',
    text: 'La fiche du bien en arrivant à la visite, le compte rendu dicté, l’acquéreur reconnu quand il rappelle.',
    title: 'Agences immobilières',
  },
  {
    href: '/app-mobile-crm/btp',
    text: 'La fiche du chantier en arrivant, les photos et les réserves rangées sur place, même sans réseau.',
    title: 'BTP et rénovation',
  },
  {
    href: '/app-mobile-crm/agriculture',
    text: 'La fiche de l’exploitation en arrivant, les observations et les commandes prises au bord du champ, sans réseau.',
    title: 'Technico-commerciaux agricoles',
  },
  {
    href: '/app-mobile-crm/renovation-energetique',
    text: 'La fiche du client en arrivant, le relevé et les photos de la visite technique rangés dans le dossier, jusqu’à la mise en service.',
    title: 'Installateurs PAC et solaire',
  },
  {
    href: '/app-mobile-crm/maintenance',
    text: 'L’historique de l’appareil en arrivant, le rapport signé sur l’écran et les pièces à commander notées sur place, sans réseau.',
    title: 'Maintenance et dépannage',
  },
  {
    href: '/app-mobile-crm/courtage',
    text: 'Le dossier du client en arrivant, les pièces photographiées et rangées sur place, le compte rendu dicté en sortant du rendez-vous.',
    title: 'Courtage',
  },
  {
    href: '/app-mobile-crm/agents-commerciaux',
    text: 'L’historique du magasin sur toutes tes marques en arrivant, les commandes prises marque par marque et les photos du rayon, sans réseau.',
    title: 'Agents commerciaux multicartes',
  },
];

function ParMetier() {
  return (
    <div className="mt-16">
      <Text variant="eyebrow" tone="accent" className="mb-4">
        Par métier
      </Text>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {INDUSTRY_PAGES.map(({ href, text, title }) => (
          <Link key={href} href={href} className="group">
            <Surface elevation="raised" padding="sm" className="h-full">
              <Text variant="h6" as="h3" className="mb-1">
                {title}{' '}
                <span aria-hidden="true" className="text-accent">
                  →
                </span>
              </Text>
              <Text variant="c1" tone="muted">
                {text}
              </Text>
            </Surface>
          </Link>
        ))}
      </div>
    </div>
  );
}

function Comparaison() {
  const web: Array<[boolean, string]> = [
    [true, 'Toutes tes données, toutes tes vues'],
    [true, 'Notifications, même en version « ajoutée à l’écran d’accueil »'],
    [
      false,
      'Sur le téléphone : zoom, session qui saute, mot de passe à retaper',
    ],
    [false, 'Ne fait rien tant qu’on ne l’ouvre pas'],
    [
      false,
      'Ne reconnaît pas l’appel du client, ne rappelle rien en arrivant chez lui',
    ],
  ];
  const app = [
    'Les mêmes données, branchées sur ton CRM',
    'Installée en un lien par toute l’équipe',
    'Te prévient au bon moment : en arrivant chez le client, quand il appelle',
    'Notes dictées, envoyées même sans réseau',
    'Ouverte d’un regard, rapide, agréable',
  ];

  return (
    <Section variant="tinted">
      <Container>
        <SectionHeader
          eyebrow="On est honnêtes"
          title={
            <>
              « Mon CRM sur le téléphone,
              <br />
              ça ne suffit pas&nbsp;? »
            </>
          }
          lead="Parfois, si. Si ton équipe travaille surtout au bureau, garde ton CRM web : on te le dira dès le premier appel. Mais sur le terrain, la différence est nette."
        />
        <div className="grid gap-4 md:grid-cols-2">
          <Surface variant="muted" padding="lg">
            <div className="mb-5 flex flex-wrap items-center gap-2.5">
              <Text variant="h5" as="h3">
                Ton CRM web
              </Text>
              <Badge variant="neutral" size="sm">
                parfait au bureau
              </Badge>
            </div>
            <ul className="space-y-3">
              {web.map(([ok, text]) => (
                <Text
                  as="li"
                  variant="c1"
                  tone="muted"
                  key={text}
                  className="flex items-start gap-3"
                >
                  {ok ? (
                    <Icon icon={CheckIcon} className="mt-0.5" />
                  ) : (
                    <Icon
                      icon={XMarkIcon}
                      tone="destructive"
                      className="mt-0.5"
                    />
                  )}
                  {text}
                </Text>
              ))}
            </ul>
          </Surface>
          <Surface variant="primary" elevation="raised" padding="lg">
            <div className="mb-5 flex flex-wrap items-center gap-2.5">
              <Text variant="h5" as="h3">
                Ton app compagnon
              </Text>
              <Badge variant="blue" size="sm">
                faite pour le terrain
              </Badge>
            </div>
            <CheckList items={app} />
          </Surface>
        </div>
        <Text variant="small" tone="muted" className="mt-6 text-center">
          Tu as déjà fait une PWA&nbsp;?{' '}
          <Link
            href="/pwa-vs-react-native"
            className="font-medium text-neutral-950 underline decoration-border underline-offset-4 hover:decoration-accent dark:text-neutral-100"
          >
            Le comparatif PWA vs React Native, fonctionnalité par fonctionnalité
          </Link>
        </Text>
      </Container>
    </Section>
  );
}

function CardGrid({
  columns,
  items,
}: {
  columns: 3 | 4;
  items: Array<[ComponentType<{ className?: string }>, string, string]>;
}) {
  return (
    <div
      className={`grid gap-4 sm:grid-cols-2 ${columns === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}
    >
      {items.map(([icon, title, text]) => (
        <Surface key={title} elevation="raised" padding="sm">
          <IconTile icon={icon} />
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

function Adoption() {
  return (
    <Section id="adoption">
      <Container>
        <SectionHeader
          eyebrow="Adoption"
          title={
            <>
              Une app que ton équipe
              <br />
              va vraiment utiliser.
            </>
          }
          lead="Le meilleur CRM du monde ne sert à rien s’il reste fermé. L’app compagnon est pensée pour des commerciaux pressés, pas pour des informaticiens."
        />
        <CardGrid
          columns={3}
          items={[
            [
              LinkIcon,
              '1 lien',
              'Chaque commercial reçoit un lien et installe l’app en une minute.',
            ],
            [
              ClockIcon,
              '5 minutes',
              'De prise en main. Trois boutons, pas de formation.',
            ],
            [
              LifebuoyIcon,
              'On s’en occupe',
              'Mises à jour, nouveaux iPhone, petits soucis : tu n’as rien à gérer.',
            ],
          ]}
        />
      </Container>
    </Section>
  );
}

type RoiKey = 'n' | 'r' | 'v' | 'c' | 'd' | 'm';

const roiFields: Array<{
  format: (v: number) => string;
  id: RoiKey;
  label: string;
  max: number;
  min: number;
  step: number;
}> = [
  {
    format: String,
    id: 'n',
    label: 'Commerciaux terrain',
    max: 50,
    min: 2,
    step: 1,
  },
  {
    format: (v) => `${v} min`,
    id: 'r',
    label: 'Minutes de ressaisie par jour',
    max: 60,
    min: 0,
    step: 5,
  },
  {
    format: String,
    id: 'v',
    label: 'Rendez-vous ou appels par jour',
    max: 15,
    min: 0,
    step: 1,
  },
  {
    format: (v) => `${v} €/h`,
    id: 'c',
    label: 'Coût chargé horaire',
    max: 100,
    min: 25,
    step: 5,
  },
  {
    format: String,
    id: 'd',
    label: 'Deals sauvés par mois',
    max: 10,
    min: 0,
    step: 1,
  },
  {
    format: eur,
    id: 'm',
    label: 'Marge moyenne par deal',
    max: 20000,
    min: 500,
    step: 500,
  },
];

const WORKING_DAYS = 20;

function Roi() {
  const [values, setValues] = useState<Record<RoiKey, number>>({
    c: 45,
    d: 1,
    m: 3000,
    n: 10,
    r: 20,
    v: 4,
  });
  const { c, d, m, n, r, v } = values;

  const resaisie = (n * WORKING_DAYS * r * c) / 60;
  const preparation = (n * WORKING_DAYS * v * 5 * c) / 60;
  const deals = d * m;
  const total = resaisie + preparation + deals;
  const days = total > 0 ? Math.ceil(LAUNCH_PRICE / (total / WORKING_DAYS)) : 0;

  const lines: Array<[string, number]> = [
    ['Ressaisie du soir supprimée', resaisie],
    ['Rendez-vous préparés plus vite', preparation],
    ['Deals sauvés (relance pas oubliée)', deals],
  ];

  return (
    <Section variant="tinted" id="roi">
      <Container>
        <SectionHeader
          eyebrow="Le calcul"
          title={
            <>
              Combien te coûte une note
              <br />
              saisie le soir&nbsp;?
            </>
          }
          lead="Bouge les curseurs. Au premier appel, on refait ce calcul ensemble avec tes vrais chiffres."
        />
        <div className="grid gap-5 lg:grid-cols-2">
          <Surface elevation="raised" padding="lg" className="space-y-5">
            {roiFields.map((field) => (
              <div key={field.id}>
                <label
                  htmlFor={`roi-${field.id}`}
                  className="mb-2 flex justify-between gap-3 text-sm font-semibold text-neutral-950 dark:text-neutral-100"
                >
                  {field.label}
                  <output
                    htmlFor={`roi-${field.id}`}
                    className="font-bold tabular-nums text-blue-600 dark:text-blue-400"
                  >
                    {field.format(values[field.id])}
                  </output>
                </label>
                <input
                  id={`roi-${field.id}`}
                  type="range"
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  value={values[field.id]}
                  onChange={(event) =>
                    setValues((previous) => ({
                      ...previous,
                      [field.id]: Number(event.target.value),
                    }))
                  }
                  className="w-full accent-blue-600"
                />
              </div>
            ))}
          </Surface>

          <Surface
            variant="inverse"
            padding="lg"
            className="flex flex-col gap-4"
            aria-live="polite"
          >
            <div className="text-sm text-slate-400">
              Ce que l’app te rapporte chaque mois
            </div>
            <div className="font-display text-6xl font-bold tracking-tight tabular-nums">
              {eur(total)}
            </div>
            <dl className="space-y-3">
              {lines.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-3">
                  <dt className="text-slate-300">{label}</dt>
                  <dd className="font-bold">{eur(value)}</dd>
                </div>
              ))}
            </dl>
            <div className="rounded-lg bg-green-500/15 px-4 py-3 text-lg font-bold text-green-300 ring-1 ring-green-500/35 ring-inset">
              {days > 0
                ? `Lancement à ${eur(LAUNCH_PRICE)} rentabilisé en ${days} jour${
                    days > 1 ? 's' : ''
                  } ouvré${days > 1 ? 's' : ''}`
                : 'Ajuste les curseurs'}
            </div>
            <div className="text-[13px] text-slate-400">
              Pour comparer&nbsp;: {n} sièges dans un CRM du marché ≈{' '}
              {eur(n * 100 * 12)} par an, chaque année. Ici&nbsp;: 0 € par
              utilisateur.
            </div>
            <div>
              <Button
                href={CTA_URL}
                as="a"
                size="lg"
                variant="primary"
                isExternalLink
                withExternalLinkIcon={false}
              >
                Refaire ce calcul avec mes chiffres
              </Button>
            </div>
          </Surface>
        </div>
      </Container>
    </Section>
  );
}

function Propriete() {
  return (
    <Section>
      <Container>
        <SectionHeader
          eyebrow="Pas du white label"
          title={
            <>
              Ce n’est pas « notre app ».
              <br />
              C’est la tienne.
            </>
          }
          lead="Ton logo sur l’écran d’accueil de toute ton équipe. Et si on s’arrête un jour, tu gardes tout."
        />
        <CardGrid
          columns={4}
          items={[
            [
              PlusCircleIcon,
              'Ta marque',
              'Ton nom, ton icône, tes couleurs sur l’écran d’accueil.',
            ],
            [
              LockClosedIcon,
              'Tes comptes',
              'Publiée sur ton compte Apple et ton compte Google.',
            ],
            [
              CodeBracketIcon,
              'Tes données',
              'Ta base Supabase, celle de ton CRM. Rien à migrer, rien à ressaisir.',
            ],
            [
              CircleStackIcon,
              'Ton CRM intact',
              'On ne touche pas à ce que tu as construit.',
            ],
          ]}
        />
      </Container>
    </Section>
  );
}

function Process() {
  const steps = [
    [
      'Avant de signer',
      'Diagnostic de 20 min',
      'On regarde ton CRM et ton équipe, on calcule ce que tu vas gagner. Réponse franche : on y va, ou pas.',
    ],
    [
      'À la commande',
      'Paiement et comptes',
      'Tu règles le lancement, puis 30 min de visio pour ouvrir tes comptes Apple et Google à ton nom. Les 2 semaines démarrent quand j’ai tous les accès.',
    ],
    [
      'Semaine 1',
      'On construit',
      'On vérifie que chacun ne voit que ses clients, puis l’app prend forme avec tes vraies données.',
    ],
    [
      'Semaine 2',
      'L’équipe a l’app',
      'Toute l’équipe l’installe via un simple lien et l’utilise en vrai.',
    ],
    [
      'Semaines 3–4',
      'On ajuste',
      'On écoute les retours du terrain, on peaufine, et l’app est là pour durer.',
    ],
  ];
  const needs = [
    'ton SIRET',
    '~125 € de frais Apple et Google',
    'un accès à ton projet Supabase',
    '2–3 commerciaux pour tester',
    'une personne qui valide sous 24 h',
  ];
  const notes: Array<[ComponentType<{ className?: string }>, string, string]> =
    [
      [
        PaperAirplaneIcon,
        'Privée, pas publique',
        'Ton app n’apparaît pas dans les recherches de l’App Store : seule ton équipe peut l’installer.',
      ],
      [
        DevicePhoneMobileIcon,
        'iPhone et Android',
        'Tout le monde est équipé, quel que soit son téléphone.',
      ],
    ];

  return (
    <Section variant="tinted" id="comment">
      <Container>
        <SectionHeader
          align="left"
          eyebrow="Comment ça se passe"
          title="De l’appel à l’équipe équipée."
        />
        <ol className="grid gap-3 lg:grid-cols-5">
          {steps.map(([when, title, text], index) => (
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
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {notes.map(([Icon, title, text]) => (
            <Surface
              key={title}
              elevation="raised"
              padding="sm"
              className="flex items-start gap-3.5"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-secondary">
                <Icon className="size-5 text-neutral-700 dark:text-neutral-300" />
              </span>
              <div>
                <Text variant="h6" as="h3" className="mb-0.5">
                  {title}
                </Text>
                <Text variant="small" tone="muted">
                  {text}
                </Text>
              </div>
            </Surface>
          ))}
        </div>
        <Surface
          elevation="raised"
          padding="sm"
          className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2.5"
        >
          <Text variant="h6" as="div">
            Ce qu’il te faut&nbsp;:
          </Text>
          {needs.map((need) => (
            <Text
              as="span"
              variant="c1"
              tone="muted"
              key={need}
              className="inline-flex items-center gap-2"
            >
              <Icon icon={CheckIcon} size="sm" />
              {need}
            </Text>
          ))}
        </Surface>
      </Container>
    </Section>
  );
}

function Tarif() {
  const launch = [
    'Ton app iPhone et Android, à ton nom et à ta marque',
    'Contacts, fiches, notes dictées, tâches du jour',
    'Rendez-vous du jour sur l’écran du téléphone',
    'Notes gardées même sans réseau',
    'Chaque commercial ne voit que ses clients',
    'Toute l’équipe équipée, en privé',
    'Tout est à toi',
  ];
  const run = [
    'Ton app toujours à jour, tu n’as rien à gérer',
    'Elle suit les évolutions de ton CRM',
    'Un souci ? Réglé sous 48 h',
    '1 nouveauté par mois : nom du client à l’appel, rappel en arrivant, Siri…',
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
        />
        <div className="grid gap-5 md:grid-cols-[1.1fr_0.9fr]">
          <Surface variant="primary" elevation="raised" padding="xl">
            <Badge variant="accent">Lancement</Badge>
            <div className="mt-4 font-display text-6xl leading-none font-bold tracking-tight text-neutral-950 dark:text-neutral-100">
              {eur(LAUNCH_PRICE)}{' '}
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
              Payé à la commande. Ton app compagnon dans la poche de toute ton
              équipe, en 2 semaines de développement.
            </Text>
            <CheckList items={launch} />
            <div className="mt-8">
              <Button
                href={CTA_URL}
                as="a"
                size="xl"
                variant="primary"
                isExternalLink
                withExternalLinkIcon={false}
              >
                Réserver mon diagnostic
              </Button>
            </div>
          </Surface>
          <Surface elevation="raised" padding="xl">
            <Badge variant="neutral">Exploitation · optionnel</Badge>
            <div className="mt-4 font-display text-6xl leading-none font-bold tracking-tight text-neutral-950 dark:text-neutral-100">
              2 500 €{' '}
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
        <Surface
          variant="accent"
          padding="lg"
          className="mt-5 flex items-center gap-4"
        >
          <ClockIcon className="size-10 shrink-0 text-accent" />
          <div>
            <Text variant="h5" as="div">
              2 semaines, en le faisant avec toi
            </Text>
            <Text variant="c1" tone="muted">
              On la fait avec toi, pas à ta place. Tu ouvres les accès dès le
              premier jour, une personne chez toi valide sous 24 h et 2–3
              commerciaux testent dès la semaine 2. Les 2 semaines avancent à ce
              rythme-là&nbsp;: si j’attends un accès ou une validation, le
              chrono attend aussi.
            </Text>
          </div>
        </Surface>
      </Container>
    </Section>
  );
}

function Auteur() {
  return (
    <Section variant="tinted">
      <Container size="md">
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
              « Tu as fait le plus dur&nbsp;: un CRM taillé pour ton métier.
              Moi, je le mets dans la poche de ton équipe, là où se signent les
              deals. »
            </Text>
            <Text as="figcaption" variant="small" tone="muted" className="mt-3">
              <strong className="text-neutral-950 dark:text-neutral-100">
                David Leuliette
              </strong>{' '}
              · fondateur de weshipit.today · 10 ans à créer des apps mobiles
            </Text>
          </div>
        </Surface>
      </Container>
    </Section>
  );
}

function Questions() {
  return (
    <Section id="faq" spacing="md">
      <Container size="sm">
        <SectionHeader
          align="left"
          eyebrow="Questions"
          title="Les vraies questions."
        />
        {/* Faq brings its own py-24; the section already sets the rhythm. */}
        <div className="-mx-4 [&>div]:py-0">
          <Faq faqs={faqs} title="" />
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
          <Highlight tone="yellow">2 semaines de dev</Highlight>
        </Text>
        <Text variant="h1" as="h2" className="mx-auto mb-6 max-w-3xl">
          Ton CRM, tu l’as. <Highlight tone="blue">L’app compagnon</Highlight>,
          c’est 2 semaines de dev.
        </Text>
        <Text variant="lead" tone="muted" className="mx-auto mb-8 max-w-xl">
          20 minutes pour voir ce que ton équipe y gagnerait. Réponse franche,
          même si c’est non.
        </Text>
        <Button
          href={CTA_URL}
          as="a"
          size="xl"
          variant="primary"
          isExternalLink
          withExternalLinkIcon={false}
        >
          {CTA_LABEL}
        </Button>
      </Container>
    </Section>
  );
}

export default function AppMobileCrmPage() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(({ answer, question }) => ({
      '@type': 'Question',
      acceptedAnswer: { '@type': 'Answer', text: answer },
      name: question,
    })),
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        item: 'https://weshipit.today',
        name: 'Accueil',
        position: 1,
      },
      {
        '@type': 'ListItem',
        item: PAGE_URL,
        name: 'App compagnon pour ton CRM',
        position: 2,
      },
    ],
  };

  return (
    <>
      <Head>
        <link rel="alternate" hrefLang="fr" href={PAGE_URL} />
        <link rel="alternate" hrefLang="x-default" href={PAGE_URL} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(breadcrumbSchema),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      </Head>
      <Layout
        seoTitle="App compagnon pour ton CRM maison"
        seoDescription="Ton CRM tourne sur Supabase ? On fait ensemble l'app compagnon iPhone et Android de ton équipe terrain, à ton nom, en 2 semaines. 5 000 € HT à la commande."
        ogImageTitle="Tu as vibe codé ton CRM. Je te fais l'app compagnon."
        ogImageKicker="App iPhone & Android en 2 semaines"
        ogImageAlt="weshipit.today — l'app compagnon iPhone et Android de ton CRM maison, à ton nom, en 2 semaines"
        locale="fr_FR"
        withHeader
        withFooter
        callToActionButton={{
          href: CTA_URL,
          isExternalLink: true,
          name: CTA_LABEL_SHORT,
        }}
      >
        <Hero />
        <Probleme />
        <Journee />
        <Benefices />
        <Comparaison />
        <Adoption />
        <Roi />
        <Propriete />
        <Process />
        <Tarif />
        <Auteur />
        <Questions />
        <Final />
      </Layout>
    </>
  );
}
