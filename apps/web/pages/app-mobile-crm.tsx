import {
  AuthorDisclosure,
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
  DevicePhoneMobileIcon,
  KeyIcon,
  MagnifyingGlassIcon,
  PencilSquareIcon,
  RocketLaunchIcon,
  ShieldCheckIcon,
  UserCircleIcon,
  ClipboardDocumentListIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import { Layout } from '../components/layout';
import { linksApi } from '../utils/links';

const CTA_LABEL = 'Réserver un diagnostic de 20 min';
const CTA_LABEL_SHORT = 'Réserver un diagnostic';
const CTA_URL = linksApi.cal.APP_CRM;

const PRICE_MONTHLY = '5 000 €';
const PRICE_ESSENTIAL = '2 500 €';
const PAGE_URL = 'https://weshipit.today/app-mobile-crm';

const faqs = [
  {
    answer:
      'Parce que le premier mois livre ton app : elle est dans les mains de ton équipe en 2 semaines, et le reste du mois sert aux retours du terrain et à la publication. Tu peux arrêter juste après et tout garder. Tu continues seulement si tu veux de nouvelles fonctionnalités.',
    id: 'faq-crm-0',
    question: 'Pourquoi un abonnement et pas un prix fixe ?',
  },
  {
    answer:
      "Oui. Lovable, Bolt, Replit ou Cursor génèrent presque tous une app web branchée sur Supabase. L'app mobile se connecte à la même base et au même Supabase Auth : tes équipes gardent leurs identifiants, tes données restent au même endroit.",
    id: 'faq-crm-1',
    question: 'Mon CRM est fait avec Lovable ou Bolt, ça marche ?',
  },
  {
    answer:
      "Supabase, c'est le cas idéal. Si ton CRM tourne sur Firebase, Airtable ou une API REST maison, on en parle pendant le diagnostic : je te dis franchement si c'est faisable en 2 semaines ou pas.",
    id: 'faq-crm-2',
    question: "Mon CRM n'est pas sur Supabase ?",
  },
  {
    answer:
      "Non. L'app mobile est un projet séparé qui lit et écrit dans ta base existante. Ton app web continue de tourner exactement comme aujourd'hui.",
    id: 'faq-crm-3',
    question: 'Tu touches à mon code web ?',
  },
  {
    answer:
      "Pas dans la première version : le hors-ligne demande d'adapter ta base de données, et les notifications ont besoin de règles métier claires. Les deux sont possibles les mois suivants, dans le même abonnement.",
    id: 'faq-crm-4',
    question: 'Et le mode hors-ligne, les notifications ?',
  },
  {
    answer:
      "En 2 semaines, l'app est dans les mains de ton équipe via TestFlight (iOS) et Google Play en test interne. La publication publique dépend ensuite de la review d'Apple et de Google, en général quelques jours. Je gère la soumission, mais je ne promets pas le calendrier d'Apple.",
    id: 'faq-crm-5',
    question: "Combien de temps pour être sur l'App Store ?",
  },
  {
    answer:
      "Un compte Apple Developer (99 $/an) et un compte Google Play Console (25 $, une seule fois), au nom de ta société. Côté Apple, une entreprise a besoin d'un numéro D-U-N-S, qui peut prendre plusieurs jours : on lance la création des comptes dès le diagnostic pour ne pas perdre de temps. Il me faut aussi un accès à ton projet Supabase.",
    id: 'faq-crm-5b',
    question: 'De quoi tu as besoin de mon côté ?',
  },
  {
    answer:
      "À toi. Le repo, les comptes Apple et Google, le projet Expo : tout est à ton nom dès le premier jour. Si tu arrêtes l'abonnement, tu repars avec tout.",
    id: 'faq-crm-6',
    question: 'À qui appartient le code ?',
  },
  {
    answer: `Quand tu veux. L'abonnement est mensuel, sans engagement. Tu peux aussi passer à Essential (${PRICE_ESSENTIAL}/mois) pour la maintenance seule, une fois l'app livrée.`,
    id: 'faq-crm-7',
    question: 'Je peux arrêter quand ?',
  },
  {
    answer:
      "C'est la première chose que je vérifie. Beaucoup de CRM générés par IA ont des règles Row Level Security (RLS) incomplètes : sur le web ça passe inaperçu, dans une app installée sur les téléphones de toute ton équipe ça devient un vrai risque. La semaine 1 commence par un contrôle de tes règles d'accès, et je corrige ce qui doit l'être avant de livrer.",
    id: 'faq-crm-8',
    question: 'Mes données sont-elles en sécurité ?',
  },
];

function HeroSection() {
  const proofs = [
    'React Native depuis 2016',
    'J’ai audité les apps terrain de Kizeo Forms et GAC Technology',
    'Ton code web reste intact',
  ];

  return (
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
            App iOS & Android · livrée en 2 semaines
          </Badge>

          <Text variant="h1" as="h1" className="mb-6 text-balance">
            Ton CRM maison,{' '}
            <span className="text-accent">
              dans la poche de tes commerciaux
            </span>
          </Text>

          <Text
            variant="lead"
            tone="muted"
            className="mx-auto mb-10 max-w-2xl text-pretty leading-relaxed lg:mx-0"
          >
            Tu as codé ton propre CRM avec Lovable, Bolt ou Cursor. Ton équipe
            terrain l&apos;utilise depuis le navigateur de son téléphone. Je
            crée la vraie app mobile iOS et Android, branchée sur ton Supabase,
            sans toucher à ton code web.
          </Text>

          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start">
            <Button
              href={CTA_URL}
              as="a"
              size="xl"
              variant="primary"
              isExternalLink
              withExternalLinkIcon={false}
            >
              {CTA_LABEL}
              <ArrowRightIcon className="ml-2 h-4 w-4" />
            </Button>
            <Button as="a" href="#comment" size="xl" variant="outline">
              Comment ça marche
            </Button>
          </div>

          <Text as="div" variant="small" tone="muted" className="mt-4">
            {PRICE_MONTHLY} HT/mois · tu peux arrêter après le 1er mois · le
            code est à toi
          </Text>

          <Text
            as="ul"
            variant="small"
            tone="muted"
            className="mt-8 flex flex-col items-center gap-2 lg:items-start"
          >
            {proofs.map((proof) => (
              <li key={proof} className="flex items-center gap-2">
                <CheckIcon className="h-4 w-4 shrink-0 text-accent" />
                {proof}
              </li>
            ))}
          </Text>
        </div>

        <Image
          src="/images/app-mobile-crm-phone.webp"
          alt="Une main tient un téléphone : l’emplacement de ta future app mobile"
          width={800}
          height={1148}
          priority
          sizes="(min-width: 1024px) 420px, 320px"
          className="mx-auto h-auto w-[320px] lg:w-[420px]"
        />
      </Container>
    </Section>
  );
}

function ProblemeSection() {
  const pains = [
    {
      description:
        'Ils zooment, ils perdent leur session, ils retapent leur mot de passe entre deux rendez-vous.',
      icon: DevicePhoneMobileIcon,
      title: 'Ton CRM sur mobile, c’est un site rétréci',
    },
    {
      description:
        'Les notes de rendez-vous attendent le retour au bureau. Ou disparaissent.',
      icon: PencilSquareIcon,
      title: 'Les infos arrivent le soir, ou jamais',
    },
    {
      description:
        'Une app mobile, c’est un autre métier : Expo, builds natifs, App Store Connect, review Apple.',
      icon: RocketLaunchIcon,
      title: 'Le vibe coding s’arrête aux stores',
    },
  ];

  return (
    <Section>
      <Container size="md">
        <Text variant="h2" as="h2" className="mb-6 text-balance text-center">
          Ton CRM est taillé pour ton métier. Sur le terrain, il ne suit pas.
        </Text>
        <Text
          variant="inherit"
          tone="muted"
          className="mx-auto mb-12 max-w-2xl text-center text-pretty leading-relaxed"
        >
          Tu as fait baisser la facture HubSpot et construit l&apos;outil de tes
          rêves. Mais tes commerciaux, tes agents et tes techniciens vivent sur
          leur téléphone&nbsp;:
        </Text>

        <div className="grid gap-4 md:grid-cols-3">
          {pains.map((pain) => (
            <Surface padding="sm" key={pain.title}>
              <pain.icon className="mb-3 h-6 w-6 text-accent" />
              <div className="mb-1 text-sm font-semibold text-neutral-950 dark:text-neutral-100">
                {pain.title}
              </div>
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

function CommentSection() {
  const steps = [
    {
      description:
        'On regarde ton CRM, ta base Supabase et ce que ton équipe fait sur le terrain. Je te dis si ça rentre en 2 semaines.',
      title: 'Diagnostic de 20 min',
      when: 'Avant de signer',
    },
    {
      description:
        'Vérification de qui peut voir quelles données dans ton Supabase, choix des écrans avec toi, premiers écrans branchés sur tes vraies données.',
      title: 'Sécurité et premiers écrans',
      when: 'Semaine 1',
    },
    {
      description:
        'Les écrans restants, les tests avec 2-3 personnes de ton équipe, puis l’app dans leurs mains via TestFlight et Google Play.',
      title: 'L’app dans les mains de ton équipe',
      when: 'Semaine 2',
    },
    {
      description:
        'Corrections après les retours du terrain, soumission sur l’App Store et le Play Store. Ensuite, tu continues ou tu arrêtes.',
      title: 'Retours terrain et publication',
      when: 'Fin du mois',
    },
  ];

  return (
    <Section id="comment">
      <Container size="lg">
        <div className="mb-16 text-center">
          <Text variant="h2" as="h2" className="mb-4 text-balance">
            Ton app mobile en 2 semaines, branchée sur ton CRM
          </Text>
          <Text variant="inherit" tone="muted" className="mx-auto max-w-2xl">
            L&apos;app parle directement à ton Supabase. Pas de nouveau backend,
            pas de migration, pas de double saisie.
          </Text>
        </div>

        <div className="space-y-4">
          {steps.map((step) => (
            <Surface
              interactive
              key={step.title}
              className="grid gap-4 md:grid-cols-[180px_1fr]"
            >
              <div className="font-semibold text-accent">{step.when}</div>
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
        </div>
      </Container>
    </Section>
  );
}

function EcransSection() {
  const screens = [
    {
      description: 'Avec tes identifiants Supabase existants.',
      icon: KeyIcon,
      title: 'Connexion',
    },
    {
      description: 'Tous tes contacts, avec une recherche.',
      icon: MagnifyingGlassIcon,
      title: 'Contacts',
    },
    {
      description: 'Historique, coordonnées, un tap pour appeler.',
      icon: UserCircleIcon,
      title: 'Fiche contact',
    },
    {
      description:
        'Une note de rendez-vous ou d’appel, juste après le rendez-vous.',
      icon: PencilSquareIcon,
      title: 'Ajouter une note',
    },
    {
      description: 'Les rappels et rendez-vous du jour.',
      icon: ClipboardDocumentListIcon,
      title: 'Mes tâches du jour',
    },
  ];

  return (
    <Section>
      <Container>
        <div className="mb-16 text-center">
          <Text variant="h2" as="h2" className="mb-4 text-balance">
            Ce que ton équipe a dans la poche
          </Text>
          <Text variant="inherit" tone="muted" className="mx-auto max-w-2xl">
            Une première version volontairement courte&nbsp;: les 5 écrans que
            ton équipe ouvre 20 fois par jour. On les adapte à ton CRM pendant
            la semaine 1.
          </Text>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {screens.map((screen) => (
            <Surface interactive key={screen.title}>
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
                <screen.icon className="h-5 w-5 text-accent" />
              </div>
              <Text variant="h4" as="h3" className="mb-2">
                {screen.title}
              </Text>
              <Text variant="small" tone="muted" className="leading-relaxed">
                {screen.description}
              </Text>
            </Surface>
          ))}
          <Surface tone="accent">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
              <ShieldCheckIcon className="h-5 w-5 text-accent" />
            </div>
            <Text variant="h4" as="h3" className="mb-2">
              Contrôle sécurité inclus
            </Text>
            <Text variant="small" tone="muted" className="leading-relaxed">
              Je vérifie que tes données sont protégées avant de les mettre dans
              la poche de toute ton équipe terrain.
            </Text>
          </Surface>
        </div>

        <Text variant="small" tone="muted" className="mt-8 text-center">
          Pas dans la première version, dit franchement&nbsp;: le mode
          hors-ligne et les notifications push. Possibles les mois suivants.
        </Text>
      </Container>
    </Section>
  );
}

function PourQuiSection() {
  const yes = [
    'Tu as construit ton propre CRM (Lovable, Bolt, Replit, Cursor…) et ton équipe s’en sert tous les jours.',
    'Ta base tourne sur Supabase. Sinon, on en parle pendant le diagnostic.',
    'Tes commerciaux, agents ou techniciens passent leurs journées en déplacement.',
    'Tu veux une app à ton nom sur les stores, et garder la main sur le code.',
  ];

  const no = [
    'Ton CRM est encore un prototype que personne n’utilise.',
    'Tu cherches à remplacer ton app web. Ici on la complète.',
    'Tu as besoin du hors-ligne dès le premier jour.',
  ];

  return (
    <Section>
      <Container size="lg">
        <div className="mb-12 text-center">
          <Text variant="h2" as="h2" className="mb-4 text-balance">
            C&apos;est pour toi si…
          </Text>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <Surface tone="accent">
            <Text tone="accent" variant="h4" as="h3" className="mb-4">
              ✅ Oui, parlons-en
            </Text>
            <ul className="space-y-3">
              {yes.map((item) => (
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

          <Surface>
            <Text tone="muted" variant="h4" as="h3" className="mb-4">
              ❌ Pas encore
            </Text>
            <ul className="space-y-3">
              {no.map((item) => (
                <Text
                  as="li"
                  variant="small"
                  tone="muted"
                  key={item}
                  className="flex items-start gap-3"
                >
                  <XMarkIcon className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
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

function PrixSection() {
  const included = [
    'App iOS et Android (Expo), à ton nom',
    'Connexion avec ton Supabase Auth existant',
    '5 écrans adaptés à ton CRM',
    'Vérification de qui peut voir quelles données',
    'Distribution TestFlight et Google Play, puis soumission aux stores',
    'Le code, le repo et les comptes t’appartiennent',
  ];

  return (
    <Section id="prix">
      <Container size="md">
        <div className="mb-12 text-center">
          <Text variant="h2" as="h2" className="mb-4 text-balance">
            {PRICE_MONTHLY} HT par mois. Sans engagement.
          </Text>
          <Text variant="inherit" tone="muted" className="mx-auto max-w-2xl">
            Un abonnement, pas un devis. Le premier mois, ton app est livrée en
            2 semaines. Les mois suivants, on ajoute ce dont ton équipe a
            besoin&nbsp;: notifications, hors-ligne, nouveaux écrans.
          </Text>
        </div>

        <Surface padding="none" radius="2xl" className="overflow-hidden">
          <div className="grid md:grid-cols-2">
            <div className="border-b border-border p-8 md:border-b-0 md:border-r">
              <div className="mb-2 text-sm font-medium text-accent">
                Ton app mobile, puis la suite
              </div>
              <div className="mb-1 text-4xl font-bold text-neutral-950 dark:text-neutral-100">
                {PRICE_MONTHLY}{' '}
                <span className="text-lg font-normal">HT/mois</span>
              </div>
              <Text as="div" variant="small" tone="muted" className="mb-6">
                le 1er mois livre ton app · arrête juste après si tu veux
              </Text>
              <Button
                href={CTA_URL}
                as="a"
                size="lg"
                variant="primary"
                isExternalLink
                withExternalLinkIcon={false}
                className="w-full justify-center"
              >
                {CTA_LABEL_SHORT}
                <ArrowRightIcon className="ml-2 h-4 w-4" />
              </Button>
              <Text as="div" variant="small" tone="muted" className="mt-4">
                App livrée, tu veux juste la maintenance&nbsp;? Passe à{' '}
                <Link
                  href="/pricing"
                  className="font-medium text-accent underline-offset-2 hover:underline"
                >
                  Essential
                </Link>{' '}
                à {PRICE_ESSENTIAL} HT/mois.
              </Text>
            </div>
            <div className="p-8">
              <div className="mb-4 text-sm font-medium text-neutral-950 dark:text-neutral-200">
                Le premier mois&nbsp;:
              </div>
              <ul className="space-y-3">
                {included.map((item) => (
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
            </div>
          </div>
        </Surface>
      </Container>
    </Section>
  );
}

function QuiSection() {
  return (
    <AuthorDisclosure title="Qui va construire ton app">
      <p>
        Je suis David Leuliette, fondateur de weshipit.today. Depuis 2016, je
        conçois, répare et ship des apps React Native pour des équipes qui ne
        peuvent pas se permettre un crash de plus. J&apos;ai notamment audité
        les apps terrain de Kizeo Forms et GAC Technology.
      </p>
      <p>
        Je publie aussi{' '}
        <Link
          href="/podcast"
          className="font-semibold text-accent underline-offset-2 hover:underline"
        >
          Le Cross Platform Show
        </Link>
        , le podcast où les équipes mobile d&apos;Alan, Cdiscount ou Swan
        racontent comment elles travaillent.
      </p>
      <p>
        Tu as fait le plus dur&nbsp;: construire un outil que ton équipe
        utilise. Je m&apos;occupe de la partie que le vibe coding ne couvre pas
        encore&nbsp;: Expo, les builds natifs et les stores.
      </p>
    </AuthorDisclosure>
  );
}

function CtaFinalSection() {
  return (
    <Section>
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
              <CalendarDaysIcon className="h-4 w-4" />
              20 minutes · gratuit · sans engagement
            </Badge>
            <Text variant="h2" as="h2" className="mb-6 text-balance">
              Dans 2 semaines, ton équipe ouvre ton CRM{' '}
              <span className="text-accent">
                depuis son écran d&apos;accueil.
              </span>
            </Text>
            <Text
              variant="lead"
              tone="muted"
              className="mx-auto mb-10 max-w-xl"
            >
              On regarde ton CRM ensemble, et je te dis en 20 minutes si ton app
              mobile tient en 2 semaines.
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
        name: 'App mobile pour ton CRM maison',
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
        seoTitle="App mobile pour ton CRM maison"
        seoDescription="Tu as codé ton propre CRM ? Je crée l'app iOS et Android de tes équipes terrain en 2 semaines, branchée sur ton Supabase. 5 000 € HT/mois, sans engagement."
        ogImageTitle="Ton CRM maison, dans la poche de tes commerciaux"
        ogImageKicker="App iOS & Android en 2 semaines"
        ogImageAlt="weshipit.today — l'app mobile iOS et Android de ton CRM maison, branchée sur ton Supabase, en 2 semaines"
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
        <CommentSection />
        <EcransSection />
        <PourQuiSection />
        <PrixSection />

        <Section id="faq">
          <Container size="sm">
            <div className="mb-12 text-center">
              <Text variant="h3" as="h2" className="mb-4 text-balance">
                Questions fréquentes
              </Text>
            </div>
            <Faq faqs={faqs} title="" headingId="faq-crm-heading" />
          </Container>
        </Section>

        <QuiSection />
        <CtaFinalSection />
      </Layout>
    </>
  );
}
