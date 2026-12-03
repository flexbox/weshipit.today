import {
  Badge,
  Button,
  Container,
  Faq,
  Section,
  Surface,
  Text,
} from '@weshipit/ui';

import {
  ArrowRightIcon,
  CalendarDaysIcon,
  CheckIcon,
  ClockIcon,
  CloudArrowUpIcon,
  DevicePhoneMobileIcon,
  KeyIcon,
  LifebuoyIcon,
  LinkIcon,
  LockClosedIcon,
  LockOpenIcon,
  MapPinIcon,
  MicrophoneIcon,
  PhoneArrowDownLeftIcon,
  ShareIcon,
  ShieldCheckIcon,
  SwatchIcon,
  CircleStackIcon,
  WrenchScrewdriverIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import Head from 'next/head';
import Image from 'next/image';
import { useState, type ReactNode } from 'react';
import { Layout } from '../components/layout';
import { linksApi } from '../utils/links';

const CTA_LABEL = 'Réserver un diagnostic de 20 min';
const CTA_LABEL_SHORT = 'Réserver un diagnostic';
const CTA_URL = linksApi.cal.ONBOARDING;

const LAUNCH_PRICE = 5000;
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
      'Presque rien : ouvrir tes comptes Apple et Google à ton nom, et on le fait ensemble en 30 minutes de visio. Le reste, on s’en charge.',
    id: 'faq-crm-3',
    question: "J'ai quelque chose à faire de technique ?",
  },
  {
    answer:
      'Non. Elle est construite pour ton CRM et ton métier, à ton nom. Elle t’appartient.',
    id: 'faq-crm-4',
    question: "C'est une app générique avec mon logo ?",
  },
  {
    answer: 'Non. Elle est privée : seule ton équipe peut l’installer.',
    id: 'faq-crm-5',
    question: 'Tout le monde pourra la télécharger ?',
  },
  {
    answer:
      "L'app lit les mêmes données. Une nouveauté côté CRM, un nouvel écran dans l'app : c'est compris dans l'abonnement.",
    id: 'faq-crm-6',
    question: 'Et si je fais évoluer mon CRM ?',
  },
  {
    answer:
      "Tu gardes tout, l'app continue de tourner. Il faudra juste quelqu'un pour une mise à jour une à deux fois par an.",
    id: 'faq-crm-7',
    question: "Et si j'arrête après le lancement ?",
  },
];

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <div className="mb-3 text-sm font-semibold text-accent">{children}</div>
  );
}

function SectionHeader({
  eyebrow,
  lead,
  title,
}: {
  eyebrow: string;
  lead?: ReactNode;
  title: ReactNode;
}) {
  return (
    <div className="mb-12 text-center md:mb-16">
      <Eyebrow>{eyebrow}</Eyebrow>
      <Text variant="h2" as="h2" className="mb-4 text-balance">
        {title}
      </Text>
      {lead && (
        <Text
          variant="inherit"
          tone="muted"
          className="mx-auto max-w-2xl text-pretty leading-relaxed"
        >
          {lead}
        </Text>
      )}
    </div>
  );
}

function CrmAppIcon({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-lg bg-blue-600 text-sm font-bold text-white ${className}`}
    >
      C
    </span>
  );
}

function HeroSection() {
  const stats = [
    { label: 'toute l’équipe équipée', value: '2 sem.' },
    { label: 'par utilisateur', value: '0 €' },
    { label: 'à ton nom : code, comptes, marque', value: '100 %' },
    { label: 'de prise en main', value: '5 min' },
  ];

  return (
    <>
      <Section
        variant="plain"
        spacing="hero"
        className="relative overflow-hidden !pb-0"
      >
        <Container
          size="xl"
          className="relative grid items-end gap-12 lg:grid-cols-[1fr_minmax(0,420px)]"
        >
          <div className="pb-12 text-center lg:pb-24 lg:text-left">
            <Badge variant="accent" className="mb-6">
              <DevicePhoneMobileIcon className="h-4 w-4" />
              Pour les CRM faits avec Lovable, Bolt ou Cursor
            </Badge>

            <Text variant="h1" as="h1" className="mb-6 text-balance">
              Tu as vibe codé ton CRM.{' '}
              <span className="text-accent">Je te fais l’app compagnon.</span>
            </Text>

            <Text
              variant="lead"
              tone="muted"
              className="mx-auto mb-10 max-w-2xl text-pretty leading-relaxed lg:mx-0"
            >
              Ton CRM est parfait au bureau. Ton app compagnon l’emmène sur le
              terrain&nbsp;: tes commerciaux préparent chaque rendez-vous,
              notent tout sur le moment et n’oublient plus une relance.
              Résultat&nbsp;: plus de deals signés.
            </Text>

            <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start">
              <Button as="a" href="#roi" size="xl" variant="primary">
                Calculer mon ROI
                <ArrowRightIcon className="ml-2 h-4 w-4" />
              </Button>
              <Button as="a" href="#journee" size="xl" variant="outline">
                Voir une journée avec l’app
              </Button>
            </div>

            <div className="mt-8 flex items-center justify-center gap-3 text-left lg:justify-start">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-700 text-sm font-bold text-white">
                DL
              </span>
              <Text as="div" variant="small" tone="muted">
                <strong className="text-neutral-950 dark:text-neutral-100">
                  David Leuliette
                </strong>
                , 10 ans à créer des apps mobiles.
                <br />
                Ton app, ta marque, toute ton équipe équipée en 2 semaines.
              </Text>
            </div>
          </div>

          <Image
            src="/images/app-mobile-crm-phone.webp"
            alt="Une main tient un téléphone : l’emplacement de ta future app compagnon"
            width={800}
            height={1148}
            priority
            sizes="(min-width: 1024px) 420px, 320px"
            className="mx-auto h-auto w-[320px] lg:w-[420px]"
          />
        </Container>
      </Section>

      <Section variant="plain" spacing="md" className="bg-background">
        <Container size="xl">
          <dl className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.value} className="text-center md:text-left">
                <dt className="font-display text-2xl font-bold text-neutral-950 dark:text-neutral-100">
                  {stat.value}
                </dt>
                <Text as="dd" variant="small" tone="muted">
                  {stat.label}
                </Text>
              </div>
            ))}
          </dl>
        </Container>
      </Section>
    </>
  );
}

function ProblemeSection() {
  const pains = [
    {
      description:
        'Les notes du jour restent sur un carnet ou dans la tête. Une partie n’arrive jamais dans le CRM.',
      title: 'de ressaisie chaque soir',
      value: '20 min',
    },
    {
      description:
        'Zoom, session expirée, mot de passe à retaper sur un parking. Résultat : on n’ouvre pas la fiche avant d’entrer.',
      title: 'pour retrouver une fiche… quand ça marche',
      value: '3 taps',
    },
    {
      description:
        'Lovable t’a fait un super CRM web. Mais une vraie app sur le téléphone de ton équipe, c’est un autre métier.',
      title: 'app dans la poche',
      value: '0',
    },
  ];

  return (
    <Section>
      <Container size="lg">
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
          {pains.map((pain) => (
            <Surface key={pain.value}>
              <div className="mb-2 font-display text-4xl font-bold text-destructive">
                {pain.value}
              </div>
              <Text variant="h4" as="h3" className="mb-2">
                {pain.title}
              </Text>
              <Text variant="small" tone="muted" className="leading-relaxed">
                {pain.description}
              </Text>
            </Surface>
          ))}
        </div>
      </Container>
    </Section>
  );
}

function MockSchedule() {
  const rows = [
    ['10:00', 'Boulangerie Dupont', 'Lille'],
    ['14:30', 'Sophie Martin', 'Roubaix'],
    ['16:00', 'Garage Lemaire', 'Tourcoing'],
  ];
  return (
    <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 p-4 text-white shadow-lg">
      <div className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-blue-100">
        Ton CRM · Aujourd’hui
      </div>
      <div className="space-y-2">
        {rows.map(([time, name, city]) => (
          <div
            key={time}
            className="flex justify-between rounded-lg bg-white/15 px-3 py-2 text-sm"
          >
            <span>
              <strong>{time}</strong> {name}
            </span>
            <span className="text-blue-100">{city}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function MockArrival() {
  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-black/5 dark:bg-neutral-900">
      <div className="flex h-24 items-center justify-center bg-[linear-gradient(to_right,rgba(0,0,0,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.06)_1px,transparent_1px)] bg-[size:2.5rem_2.5rem]">
        <MapPinIcon className="h-9 w-9 text-blue-600" />
      </div>
      <div className="flex items-start gap-3 p-4">
        <CrmAppIcon />
        <div className="text-sm">
          <div className="font-semibold text-neutral-950 dark:text-neutral-100">
            Tu es chez Boulangerie Dupont
          </div>
          <div className="text-neutral-500">Devis 4 800 € · relance jeudi</div>
        </div>
      </div>
    </div>
  );
}

function MockOutbox() {
  const rows = [
    'Note · Boulangerie Dupont',
    'Photo vitrine',
    'Tâche · rappeler jeudi',
  ];
  return (
    <div className="rounded-2xl bg-neutral-950 p-4 text-white shadow-lg">
      <div className="mb-3 flex justify-between text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
        <span>File d’envoi</span>
        <span className="normal-case">réseau revenu</span>
      </div>
      <div className="space-y-2">
        {rows.map((row) => (
          <div
            key={row}
            className="flex items-center justify-between rounded-lg bg-white/10 px-3 py-2 text-sm"
          >
            {row}
            <span className="rounded-full bg-green-500/20 px-2 py-0.5 text-xs font-semibold text-green-400">
              Envoyée
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function MockCall({ subtitle }: { subtitle: string }) {
  return (
    <div className="rounded-2xl bg-gradient-to-b from-slate-800 to-neutral-950 p-5 text-center text-white shadow-lg">
      <div className="text-xs text-neutral-400">Appel entrant</div>
      <div className="mt-1 font-display text-2xl font-bold">Pierre Dupont</div>
      <div className="text-sm text-neutral-300">{subtitle}</div>
      <div className="mt-4 flex justify-center gap-12">
        <span className="h-11 w-11 rounded-full bg-red-500" />
        <span className="h-11 w-11 rounded-full bg-green-500" />
      </div>
    </div>
  );
}

function MockShare() {
  const targets = ['Mail', 'Messages', 'Ton CRM', 'Fichiers'];
  return (
    <div className="rounded-2xl bg-white p-4 shadow-lg ring-1 ring-black/5 dark:bg-neutral-900">
      <div className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
        Partager « Devis-signé.pdf »
      </div>
      <div className="flex gap-4">
        {targets.map((t) =>
          t === 'Ton CRM' ? (
            <div
              key={t}
              className="text-center text-xs font-semibold text-blue-600"
            >
              <CrmAppIcon className="mx-auto mb-1 h-11 w-11" />
              {t}
            </div>
          ) : (
            <div key={t} className="text-center text-xs text-neutral-500">
              <span className="mx-auto mb-1 block h-11 w-11 rounded-lg bg-neutral-100 ring-1 ring-black/5 dark:bg-neutral-800" />
              {t}
            </div>
          ),
        )}
      </div>
    </div>
  );
}

function MockSummary() {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-lg ring-1 ring-black/5 dark:bg-neutral-900">
      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
        <CheckIcon className="h-5 w-5 text-accent" />
      </span>
      <div>
        <div className="font-semibold text-neutral-950 dark:text-neutral-100">
          6 notes · 2 tâches · 1 devis
        </div>
        <div className="text-sm text-neutral-500">
          saisis sur le terrain aujourd’hui
        </div>
      </div>
    </div>
  );
}

function JourneeSection() {
  const moments = [
    {
      description:
        'Café en main, Julie voit ses rendez-vous du jour sur l’écran verrouillé. Rien à ouvrir, rien à chercher.',
      mock: <MockSchedule />,
      tag: 'Elle sait où elle va',
      time: '8:45',
      title: 'Sa journée, sans déverrouiller',
    },
    {
      description:
        'Devant la boulangerie, une notification lui rappelle le contexte : devis de 4 800 € envoyé le 2/12, relance prévue. Elle entre préparée.',
      mock: <MockArrival />,
      tag: 'Elle arrive préparée',
      time: '9:58',
      title: 'Elle arrive, la fiche l’attend',
    },
    {
      description:
        'Pas de réseau dans le parking ? Elle dicte sa note et range le téléphone. Elle arrive dans le CRM toute seule, dès que le réseau revient.',
      mock: <MockOutbox />,
      tag: 'Rien ne se perd',
      time: '10:40',
      title: 'Note prise au sous-sol, envoyée toute seule',
    },
    {
      description:
        'Un numéro inconnu sonne. Sur l’écran d’appel : Pierre Dupont, Boulangerie Dupont, devis en cours. Elle décroche par son prénom.',
      mock: <MockCall subtitle="Boulangerie Dupont · devis 4 800 €" />,
      tag: 'Elle reconnaît chaque client',
      time: '14:10',
      title: 'Le client rappelle, elle sait qui c’est',
    },
    {
      description:
        'Le client renvoie le devis signé par mail. Bouton Partager, choix de la fiche Dupont : il est dans le CRM.',
      mock: <MockShare />,
      tag: 'Tout est au même endroit',
      time: '16:20',
      title: 'Le devis signé, rangé en deux taps',
    },
    {
      description:
        'Tout est déjà dans le CRM. Elle rentre chez elle. Toi, tu as un pipeline à jour et tu sais exactement où en est chaque deal.',
      mock: <MockSummary />,
      tag: 'Zéro ressaisie',
      time: '18:00',
      title: '18:00. Rien à ressaisir.',
    },
  ];

  return (
    <Section id="journee">
      <Container size="lg">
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

        <ol className="space-y-12 md:space-y-16">
          {moments.map((moment, index) => {
            const textFirst = index % 2 === 0;
            return (
              <li
                key={moment.time}
                className="grid items-center gap-6 md:grid-cols-[1fr_auto_1fr] md:gap-10"
              >
                <div
                  className={
                    textFirst
                      ? 'md:order-1 md:text-right'
                      : 'md:order-3 md:text-left'
                  }
                >
                  <div className="mb-2 inline-flex rounded-full border border-accent px-3 py-1 text-sm font-semibold text-accent md:hidden">
                    {moment.time}
                  </div>
                  <Text variant="h4" as="h3" className="mb-2">
                    {moment.title}
                  </Text>
                  <Text
                    variant="small"
                    tone="muted"
                    className="mb-3 leading-relaxed"
                  >
                    {moment.description}
                  </Text>
                  <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                    {moment.tag}
                  </span>
                </div>
                <div className="hidden rounded-full border-2 border-accent bg-background px-3 py-2 text-sm font-bold text-accent md:order-2 md:block">
                  {moment.time}
                </div>
                <div
                  className={`mx-auto w-full max-w-sm ${
                    textFirst ? 'md:order-3' : 'md:order-1'
                  }`}
                >
                  {moment.mock}
                </div>
              </li>
            );
          })}
        </ol>
      </Container>
    </Section>
  );
}

function BeneficesSection() {
  const benefits = [
    {
      description:
        'Nom, société et dernier échange s’affichent avant de décrocher. Plus jamais de « euh… c’est de la part de ? ».',
      icon: PhoneArrowDownLeftIcon,
      title: 'Il appelle, tu sais qui c’est',
    },
    {
      description:
        'En arrivant chez un client, l’app rappelle le contexte : dernier échange, devis en cours, prochaine étape.',
      icon: MapPinIcon,
      title: 'Chaque rendez-vous préparé',
    },
    {
      description: 'Même sans réseau, tout est gardé puis envoyé.',
      icon: CloudArrowUpIcon,
      title: 'Zéro note perdue',
    },
    {
      description:
        'Les rendez-vous du jour, directement sur l’écran du téléphone.',
      icon: CalendarDaysIcon,
      title: 'La journée en un coup d’œil',
    },
    {
      description: '« Dis Siri, note pour Dupont. » La note est rangée.',
      icon: MicrophoneIcon,
      title: 'Les mains sur le volant',
    },
    {
      description:
        'Un mail, un devis signé, une photo de chantier : un bouton, c’est rangé dans la bonne fiche.',
      icon: ShareIcon,
      title: 'Tout finit dans le CRM',
    },
    {
      description:
        'Face ID : plus jamais de mot de passe retapé sur un parking.',
      icon: LockOpenIcon,
      title: 'Ouvert d’un regard',
    },
  ];

  return (
    <Section>
      <Container>
        <SectionHeader
          eyebrow="Ce que ça change pour ton équipe"
          title={
            <>
              Plus de temps à vendre.
              <br />
              Moins de temps à saisir.
            </>
          }
        />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit) => (
            <Surface interactive key={benefit.title}>
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
                <benefit.icon className="h-5 w-5 text-accent" />
              </div>
              <Text variant="h4" as="h3" className="mb-2">
                {benefit.title}
              </Text>
              <Text variant="small" tone="muted" className="leading-relaxed">
                {benefit.description}
              </Text>
            </Surface>
          ))}
        </div>
      </Container>
    </Section>
  );
}

function ComparaisonSection() {
  const web = [
    { ok: true, text: 'Toutes tes données, toutes tes vues' },
    {
      ok: true,
      text: 'Notifications, même en version « ajoutée à l’écran d’accueil »',
    },
    {
      ok: false,
      text: 'Sur le téléphone : zoom, session qui saute, mot de passe à retaper',
    },
    { ok: false, text: 'Ne fait rien tant qu’on ne l’ouvre pas' },
    {
      ok: false,
      text: 'Ne reconnaît pas l’appel du client, ne rappelle rien en arrivant chez lui',
    },
  ];
  const app = [
    'Les mêmes données, branchées sur ton CRM',
    'Installée en un lien par toute l’équipe',
    'Te prévient au bon moment : en arrivant chez le client, quand il appelle',
    'Notes dictées, envoyées même sans réseau',
    'Ouverte d’un regard, rapide, agréable',
  ];

  return (
    <Section>
      <Container size="lg">
        <SectionHeader
          eyebrow="On est honnêtes"
          title="« Mon CRM sur le téléphone, ça ne suffit pas ? »"
          lead="Parfois, si. Si ton équipe travaille surtout au bureau, garde ton CRM web : on te le dira dès le premier appel. Mais sur le terrain, la différence est nette."
        />

        <div className="grid gap-8 md:grid-cols-2">
          <Surface>
            <Text tone="muted" variant="h4" as="h3" className="mb-4">
              Ton CRM web
              <span className="block text-sm font-normal">
                parfait au bureau
              </span>
            </Text>
            <ul className="space-y-3">
              {web.map((item) => (
                <Text
                  as="li"
                  variant="small"
                  tone="muted"
                  key={item.text}
                  className="flex items-start gap-3"
                >
                  {item.ok ? (
                    <CheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                  ) : (
                    <XMarkIcon className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
                  )}
                  {item.text}
                </Text>
              ))}
            </ul>
          </Surface>

          <Surface tone="accent">
            <Text tone="accent" variant="h4" as="h3" className="mb-4">
              Ton app compagnon
              <span className="block text-sm font-normal">
                faite pour le terrain
              </span>
            </Text>
            <ul className="space-y-3">
              {app.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm text-neutral-950 dark:text-neutral-200"
                >
                  <CheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                  {item}
                </li>
              ))}
            </ul>
          </Surface>
        </div>
      </Container>
    </Section>
  );
}

function AdoptionSection() {
  const items = [
    {
      description:
        'Chaque commercial reçoit un lien et installe l’app en une minute.',
      icon: LinkIcon,
      title: '1 lien',
    },
    {
      description: 'De prise en main. Trois boutons, pas de formation.',
      icon: ClockIcon,
      title: '5 minutes',
    },
    {
      description:
        'Mises à jour, nouveaux iPhone, petits soucis : tu n’as rien à gérer.',
      icon: LifebuoyIcon,
      title: 'On s’en occupe',
    },
  ];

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

        <div className="grid gap-6 md:grid-cols-3">
          {items.map((item) => (
            <Surface key={item.title}>
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
                <item.icon className="h-5 w-5 text-accent" />
              </div>
              <Text variant="h4" as="h3" className="mb-2">
                {item.title}
              </Text>
              <Text variant="small" tone="muted" className="leading-relaxed">
                {item.description}
              </Text>
            </Surface>
          ))}
        </div>
      </Container>
    </Section>
  );
}

type RoiField = {
  format: (v: number) => string;
  id: 'n' | 'r' | 'v' | 'c' | 'd' | 'm';
  label: string;
  max: number;
  min: number;
  step: number;
};

const roiFields: RoiField[] = [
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

function RoiSection() {
  const [values, setValues] = useState({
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

  const lines = [
    ['Ressaisie du soir supprimée', resaisie],
    ['Rendez-vous préparés plus vite', preparation],
    ['Deals sauvés (relance pas oubliée)', deals],
  ] as const;

  return (
    <Section id="roi">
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

        <div className="grid gap-6 lg:grid-cols-2">
          <Surface>
            <div className="space-y-6">
              {roiFields.map((field) => (
                <div key={field.id}>
                  <label
                    htmlFor={`roi-${field.id}`}
                    className="mb-2 flex justify-between text-sm font-medium text-neutral-950 dark:text-neutral-100"
                  >
                    {field.label}
                    <output htmlFor={`roi-${field.id}`} className="text-accent">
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
                    className="w-full accent-accent"
                  />
                </div>
              ))}
            </div>
          </Surface>

          <div
            className="flex flex-col gap-4 rounded-2xl bg-neutral-950 p-8 text-white"
            aria-live="polite"
          >
            <div className="text-sm text-neutral-400">
              Ce que l’app te rapporte chaque mois
            </div>
            <div className="font-display text-5xl font-bold md:text-6xl">
              {eur(total)}
            </div>
            <dl className="space-y-3">
              {lines.map(([label, value]) => (
                <div key={label} className="flex justify-between text-sm">
                  <dt className="text-neutral-300">{label}</dt>
                  <dd className="font-semibold">{eur(value)}</dd>
                </div>
              ))}
            </dl>
            <div className="rounded-lg bg-green-500/15 px-4 py-3 font-semibold text-green-400">
              {days > 0
                ? `Lancement à ${eur(LAUNCH_PRICE)} remboursé en ${days} jour${
                    days > 1 ? 's' : ''
                  } ouvré${days > 1 ? 's' : ''}`
                : 'Ajuste les curseurs'}
            </div>
            <div className="text-xs text-neutral-400">
              Pour comparer&nbsp;: {n} sièges dans un CRM du marché ≈{' '}
              {eur(n * 100 * 12)} par an, chaque année. Ici&nbsp;: 0 € par
              utilisateur.
            </div>
            <Button
              href={CTA_URL}
              as="a"
              size="lg"
              variant="primary"
              isExternalLink
              withExternalLinkIcon={false}
              className="self-start"
            >
              Refaire ce calcul avec mes chiffres
            </Button>
          </div>
        </div>
      </Container>
    </Section>
  );
}

function ProprieteSection() {
  const items = [
    {
      description: 'Ton nom, ton icône, tes couleurs sur l’écran d’accueil.',
      icon: SwatchIcon,
      title: 'Ta marque',
    },
    {
      description: 'Publiée sur ton compte Apple et ton compte Google.',
      icon: KeyIcon,
      title: 'Tes comptes',
    },
    {
      description: 'Les mêmes que ton CRM. Rien à migrer, rien à ressaisir.',
      icon: CircleStackIcon,
      title: 'Tes données',
    },
    {
      description: 'On ne touche pas à ce que tu as construit.',
      icon: WrenchScrewdriverIcon,
      title: 'Ton CRM intact',
    },
  ];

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

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <Surface key={item.title}>
              <item.icon className="mb-3 h-6 w-6 text-accent" />
              <Text variant="h4" as="h3" className="mb-2">
                {item.title}
              </Text>
              <Text variant="small" tone="muted" className="leading-relaxed">
                {item.description}
              </Text>
            </Surface>
          ))}
        </div>
      </Container>
    </Section>
  );
}

function CommentSection() {
  const steps = [
    {
      description:
        'On regarde ton CRM et ton équipe, on calcule ce que tu vas gagner. Réponse franche : on y va, ou pas.',
      title: 'Diagnostic de 20 min',
      when: 'Avant de signer',
    },
    {
      description:
        '30 min de visio pour ouvrir tes comptes Apple et Google à ton nom. On te guide.',
      title: 'Tes comptes, ensemble',
      when: 'Jour 1',
    },
    {
      description:
        'On vérifie que chacun ne voit que ses clients, puis l’app prend forme avec tes vraies données.',
      title: 'On construit',
      when: 'Semaine 1',
    },
    {
      description:
        'Toute l’équipe l’installe via un simple lien et l’utilise en vrai.',
      title: 'L’équipe a l’app',
      when: 'Semaine 2',
    },
    {
      description:
        'On écoute les retours du terrain, on peaufine, et l’app est là pour durer.',
      title: 'On ajuste',
      when: 'Semaines 3–4',
    },
  ];

  const needs = [
    'ton SIRET',
    '~125 € de frais Apple et Google',
    'un accès à ton CRM',
    '2–3 commerciaux pour tester',
  ];

  return (
    <Section id="comment">
      <Container size="lg">
        <SectionHeader
          eyebrow="Comment ça se passe"
          title="De l’appel à l’équipe équipée."
        />

        <ol className="space-y-4">
          {steps.map((step, index) => (
            <Surface
              as="li"
              interactive
              key={step.title}
              className="grid gap-4 md:grid-cols-[180px_1fr]"
            >
              <div className="flex items-center gap-3 md:items-start">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-white">
                  {index + 1}
                </span>
                <span className="font-semibold text-accent">{step.when}</span>
              </div>
              <div>
                <Text variant="h4" as="h3" className="mb-2">
                  {step.title}
                </Text>
                <Text variant="small" tone="muted" className="leading-relaxed">
                  {step.description}
                </Text>
              </div>
            </Surface>
          ))}
        </ol>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <Surface padding="sm" className="flex items-start gap-4">
            <LockClosedIcon className="h-6 w-6 shrink-0 text-accent" />
            <div>
              <Text variant="h4" as="h3" className="mb-1">
                Privée, pas publique
              </Text>
              <Text variant="small" tone="muted">
                Ton app n’apparaît pas dans les recherches de l’App Store&nbsp;:
                seule ton équipe peut l’installer.
              </Text>
            </div>
          </Surface>
          <Surface padding="sm" className="flex items-start gap-4">
            <DevicePhoneMobileIcon className="h-6 w-6 shrink-0 text-accent" />
            <div>
              <Text variant="h4" as="h3" className="mb-1">
                iPhone et Android
              </Text>
              <Text variant="small" tone="muted">
                Tout le monde est équipé, quel que soit son téléphone.
              </Text>
            </div>
          </Surface>
        </div>

        <Text
          as="div"
          variant="small"
          tone="muted"
          className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2"
        >
          <strong className="text-neutral-950 dark:text-neutral-100">
            Ce qu’il te faut&nbsp;:
          </strong>
          {needs.map((need) => (
            <span key={need} className="flex items-center gap-2">
              <CheckIcon className="h-4 w-4 text-accent" />
              {need}
            </span>
          ))}
        </Text>
      </Container>
    </Section>
  );
}

function TarifSection() {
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
      <Container size="lg">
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

        <div className="grid gap-6 md:grid-cols-2">
          <Surface tone="accent" radius="2xl" className="p-8">
            <div className="mb-2 text-sm font-semibold text-accent">
              Lancement
            </div>
            <div className="mb-1 text-4xl font-bold text-neutral-950 dark:text-neutral-100">
              {eur(LAUNCH_PRICE)}{' '}
              <span className="text-lg font-normal">HT · une fois</span>
            </div>
            <Text variant="small" tone="muted" className="mb-6">
              Ton app compagnon, dans la poche de toute ton équipe, en 2
              semaines.
            </Text>
            <ul className="mb-8 space-y-3">
              {launch.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm text-neutral-950 dark:text-neutral-200"
                >
                  <CheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                  {item}
                </li>
              ))}
            </ul>
            <Button
              href={CTA_URL}
              as="a"
              size="lg"
              variant="primary"
              isExternalLink
              withExternalLinkIcon={false}
              className="w-full justify-center"
            >
              Réserver mon diagnostic
              <ArrowRightIcon className="ml-2 h-4 w-4" />
            </Button>
          </Surface>

          <Surface radius="2xl" className="p-8">
            <div className="mb-2 text-sm font-semibold text-neutral-500">
              Exploitation · optionnel
            </div>
            <div className="mb-1 text-4xl font-bold text-neutral-950 dark:text-neutral-100">
              2 500 € <span className="text-lg font-normal">HT / mois</span>
            </div>
            <Text variant="small" tone="muted" className="mb-6">
              Sans engagement. Tu arrêtes quand tu veux, l’app reste à toi.
            </Text>
            <ul className="space-y-3">
              {run.map((item) => (
                <Text
                  as="li"
                  variant="small"
                  tone="muted"
                  key={item}
                  className="flex items-start gap-3"
                >
                  <CheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                  {item}
                </Text>
              ))}
            </ul>
          </Surface>
        </div>

        <Surface
          padding="sm"
          className="mt-6 flex items-start gap-4 md:items-center"
        >
          <ShieldCheckIcon className="h-8 w-8 shrink-0 text-accent" />
          <Text variant="inherit">
            <strong>Garantie 2 semaines.</strong> Ton équipe n’a pas l’app dans
            les mains en 2 semaines&nbsp;? Tu ne paies pas le lancement.
          </Text>
        </Surface>
      </Container>
    </Section>
  );
}

function CitationSection() {
  return (
    <Section>
      <Container size="md">
        <figure className="text-center">
          <span className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-blue-700 font-bold text-white">
            DL
          </span>
          <blockquote className="mx-auto mb-6 max-w-2xl text-balance font-display text-2xl font-bold text-neutral-950 dark:text-neutral-100 md:text-3xl">
            « Tu as fait le plus dur&nbsp;: un CRM taillé pour ton métier. Moi,
            je le mets dans la poche de ton équipe, là où se signent les deals.
            »
          </blockquote>
          <Text as="figcaption" variant="small" tone="muted">
            David Leuliette · fondateur de weshipit.today · 10 ans à créer des
            apps mobiles
          </Text>
        </figure>
      </Container>
    </Section>
  );
}

function CtaFinalSection() {
  return (
    <Section id="cta">
      <Container>
        <Surface
          padding="none"
          radius="2xl"
          className="relative overflow-hidden"
        >
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border))_1px,transparent_1px)] bg-[size:2rem_2rem] opacity-30" />
          </div>

          <div className="relative px-8 py-16 text-center md:py-24">
            <Badge variant="accent" className="mb-6">
              <ShieldCheckIcon className="h-4 w-4" />
              Garantie 2 semaines
            </Badge>
            <Text variant="h2" as="h2" className="mb-6 text-balance">
              Ton CRM, tu l’as.{' '}
              <span className="text-accent">
                L’app compagnon, c’est dans 2 semaines.
              </span>
            </Text>
            <Text
              variant="lead"
              tone="muted"
              className="mx-auto mb-10 max-w-xl"
            >
              20 minutes pour voir ce que ton équipe y gagnerait. Réponse
              franche, même si c’est non.
            </Text>

            <Button
              href={CTA_URL}
              as="a"
              size="xxl"
              variant="primary"
              isExternalLink
              withExternalLinkIcon={false}
              className="mx-auto justify-center"
            >
              {CTA_LABEL}
              <ArrowRightIcon className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </Surface>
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
        seoDescription="Tu as vibe codé ton CRM avec Lovable, Bolt ou Cursor ? Je fais l'app compagnon iPhone et Android de ton équipe terrain, à ton nom, en 2 semaines. 5 000 € HT une fois, garantie 2 semaines."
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
        <HeroSection />
        <ProblemeSection />
        <JourneeSection />
        <BeneficesSection />
        <ComparaisonSection />
        <AdoptionSection />
        <RoiSection />
        <ProprieteSection />
        <CommentSection />
        <TarifSection />
        <CitationSection />

        <Section id="faq">
          <Container size="sm">
            <div className="mb-12 text-center">
              <Eyebrow>Questions</Eyebrow>
              <Text variant="h2" as="h2" className="text-balance">
                Les vraies questions.
              </Text>
            </div>
            <Faq faqs={faqs} title="" headingId="faq-crm-heading" />
          </Container>
        </Section>

        <CtaFinalSection />
      </Layout>
    </>
  );
}
