import {
  AuthorDisclosure,
  Badge,
  Button,
  Container,
  Faq,
  Icon,
  LinkButton,
  Section,
  Surface,
  Text,
} from '@weshipit/ui';

import {
  CheckCircleIcon,
  CheckIcon,
  ShieldCheckIcon,
  UserCircleIcon,
} from '@heroicons/react/24/outline';
import Head from 'next/head';
import Link from 'next/link';
import { Layout } from '../components/layout';
import { linksApi } from '../utils/links';
import { AnimatedIcon } from '@weshipit/ui/icon/animated-icon';
import { BookOpenIcon as AnimatedBookOpenIcon } from '@heroicons-animated/react/book-open';
import { BuildingOffice2Icon as AnimatedBuildingOffice2Icon } from '@heroicons-animated/react/building-office-2';
import { MicrophoneIcon as AnimatedMicrophoneIcon } from '@heroicons-animated/react/microphone';
import { NewspaperIcon as AnimatedNewspaperIcon } from '@heroicons-animated/react/newspaper';
import { RocketLaunchIcon as AnimatedRocketLaunchIcon } from '@heroicons-animated/react/rocket-launch';
import { ScaleIcon as AnimatedScaleIcon } from '@heroicons-animated/react/scale';
import { SparklesIcon as AnimatedSparklesIcon } from '@heroicons-animated/react/sparkles';
import { UsersIcon as AnimatedUsersIcon } from '@heroicons-animated/react/users';
import { ArrowRightIcon } from '@heroicons-animated/react/arrow-right';

const AFFILIATE_URL = linksApi.affiliate.INCUBATEUR_SOLOPRENEUR;
const AVIS_URL = '/avis-incubateur-solopreneur';
const CODE_REDUCTION_URL = '/code-reduction-solopreneur';

const CTA_LABEL_SHORT = 'Lire l’avis Incubateur';

const faqs = [
  {
    answer:
      "Flavie Prevot est une entrepreneure française spécialisée dans l'accompagnement des solopreneurs. Elle a construit plusieurs business avant de lancer l'Incubateur Solopreneur en 2023. Son écosystème actuel repose sur trois piliers : une newsletter hebdomadaire (30 000+ abonnés), un podcast interviewant des solopreneurs francophones, et l'Incubateur Solopreneur (communauté payante + Sprints mensuels).",
    id: 'faq-flavie-1',
    question: 'Qui est Flavie Prevot ?',
  },
  {
    answer:
      "Non. Rien dans son parcours public ne pointe vers une arnaque : aucune promesse de revenus irréalistes, aucun upsell caché à 5 000 €, aucun avis Trustpilot négatif significatif, paiements gérés sur incubateursolopreneur.fr avec un programme de parrainage officiel et traçable. Le terme « arnaque » revient dans les recherches simplement parce que le tarif de l'Incubateur (2 400 € HT) déclenche une vérification réflexe — c'est sain. Ma propre expérience après 6 mois d'incubation confirme : le programme livre ce qu'il annonce.",
    id: 'faq-flavie-2',
    question: 'Flavie Prevot, arnaque ou pas ?',
  },
  {
    answer:
      "Flavie a occupé des postes dans le retail et le marketing digital avant de basculer dans l'entrepreneuriat. Elle a lancé et développé plusieurs activités (conseil, formation, communauté) avant de structurer l'Incubateur Solopreneur en 2023. Sa légitimité vient à la fois de son expérience personnelle (elle a été solopreneur avant d'accompagner d'autres solopreneurs) et de la traction de sa newsletter et de son podcast.",
    id: 'faq-flavie-3',
    question: 'Quel est le parcours de Flavie Prevot avant l’Incubateur ?',
  },
  {
    answer:
      "Trois canaux gratuits pour découvrir son approche avant de payer : (1) sa newsletter hebdomadaire (études de cas de solopreneurs, tactiques concrètes), (2) son podcast (interviews longues de solopreneurs francophones), (3) ses posts LinkedIn (réflexions courtes, format hebdo). C'est le meilleur point d'entrée si tu hésites à rejoindre l'Incubateur payant.",
    id: 'faq-flavie-4',
    question: 'Que propose Flavie Prevot en gratuit ?',
  },
  {
    answer:
      "Deux formules payantes principales. Le Sprint mensuel : autour de 1 490 € HT pour 1 mois seul, ou 1 990 € HT avec les 12 mois d'Incubateur. L'Incubateur Solopreneur annuel : 2 400 € HT au tarif public, 1 900 € HT en remise VSL (3-4 jours après la vidéo), 1 490 € HT via lien affilié (le tarif plancher). Le tarif affilié à 1 490 € HT est verrouillé par Flavie : aucune promo publique ne descend en-dessous.",
    id: 'faq-flavie-5',
    question: 'Combien coûtent les programmes de Flavie Prevot ?',
  },
  {
    answer:
      "Oui pour les solopreneurs déjà en activité qui veulent construire des actifs (newsletter, podcast, offre, sponsoring, SaaS solo) avec un cercle de pairs. Le format « atelier » du vendredi et les Sprints mensuels poussent au shipping. À éviter si tu cherches un cours vidéo passif ou si tu n'as pas 1h/semaine garantie. Mon avis détaillé après 6 mois d'incubation est disponible sur la page dédiée.",
    id: 'faq-flavie-6',
    question: 'L’Incubateur Solopreneur de Flavie Prevot, ça vaut le coup ?',
  },
  {
    answer:
      "LinkedIn est son canal principal (posts hebdomadaires, threads sur le solopreneuriat). Elle publie aussi sur Instagram et sa newsletter est le point d'entrée le plus dense en valeur. Son podcast est disponible sur toutes les plateformes (Spotify, Apple Podcasts, YouTube). Elle est peu active sur X/Twitter.",
    id: 'faq-flavie-7',
    question: 'Où trouver Flavie Prevot sur les réseaux ?',
  },
  {
    answer:
      "Suivre en gratuit d'abord : newsletter + podcast pendant 2-3 mois. Ça te donne une vraie idée de son style et de son approche. Rejoindre la communauté payante si tu veux passer du contenu passif à la construction active d'actifs avec un cercle de pairs. La bascule gratuit → payant est plus efficace que l'inverse.",
    id: 'faq-flavie-8',
    question: 'Faut-il rejoindre la communauté payante ou suivre en gratuit ?',
  },
];

function HeroSection() {
  return (
    <Section
      variant="plain"
      spacing="hero"
      className="relative overflow-hidden"
    >
      <Container size="lg" className="relative text-center">
        <Badge variant="accent" className="mb-6">
          <UserCircleIcon className="h-4 w-4" />
          Profil vérifié — Fondatrice de l’Incubateur Solopreneur
        </Badge>

        <Text variant="h1" as="h1" className="mb-6 text-balance">
          <span className="text-accent">Flavie Prevot</span>&nbsp;: avis,
          parcours et projets (2026)
        </Text>

        <Text
          variant="lead"
          tone="muted"
          className="mx-auto mb-10 max-w-2xl text-pretty leading-relaxed"
        >
          Entrepreneure française, fondatrice de l’Incubateur Solopreneur, hôte
          d’un podcast à forte traction et d’une newsletter de 30&nbsp;000+
          abonnés. Résumé neutre de son parcours, de sa réputation et de son
          écosystème pour décider si son approche te correspond.
        </Text>

        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button
            iconRight={ArrowRightIcon}
            as="a"
            href="#en-bref"
            size="xl"
            variant="primary"
          >
            Le profil en 30 secondes
          </Button>
          <Button as="a" href="#reputation" size="xl" variant="outline">
            Avis et réputation
          </Button>
        </div>

        <Text
          as="div"
          variant="small"
          tone="muted"
          className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2"
        >
          <span className="flex items-center gap-2">
            <Icon icon={CheckIcon} size="sm" />
            Analyse par un incubé actif
          </span>
          <span className="flex items-center gap-2">
            <Icon icon={CheckIcon} size="sm" />
            Sources publiques uniquement
          </span>
          <span className="flex items-center gap-2">
            <Icon icon={CheckIcon} size="sm" />
            Mise à jour 2026
          </span>
        </Text>
      </Container>
    </Section>
  );
}

function EnBrefSection() {
  const facts = [
    {
      label: 'Rôle actuel',
      value: 'Fondatrice de l’Incubateur Solopreneur',
    },
    {
      label: 'Nationalité',
      value: 'Française',
    },
    {
      label: 'Newsletter',
      value: '30 000+ abonnés (hebdomadaire)',
    },
    {
      label: 'Podcast',
      value: 'Interviews de solopreneurs francophones',
    },
    {
      label: 'Communauté payante',
      value: '300+ incubés actifs (app de l’Incubateur)',
    },
    {
      label: 'Satisfaction',
      value: '4,85/5 · +50 experts · 50+ templates',
    },
    {
      label: 'Prix Incubateur',
      value: '1 490 € HT (affilié) / 2 400 € HT (public)',
    },
  ];

  return (
    <Section id="en-bref">
      <Container size="md">
        <div className="mb-12 text-center">
          <Text variant="h3" as="h2" className="mb-4 text-balance">
            Flavie Prevot en 30 secondes
          </Text>
          <Text variant="inherit" tone="muted">
            Les faits vérifiables sur son écosystème actuel.
          </Text>
        </div>

        <div className="overflow-hidden rounded-xl border border-border">
          {facts.map((f, i) => (
            <div
              key={f.label}
              className={`grid grid-cols-1 gap-1 p-5 md:grid-cols-3 md:gap-4 ${
                i !== facts.length - 1 ? 'border-b border-border' : ''
              } bg-card`}
            >
              <Text as="div" variant="eyebrow" tone="muted">
                {f.label}
              </Text>
              <div className="text-sm text-neutral-950 dark:text-neutral-100 md:col-span-2">
                {f.value}
              </div>
            </div>
          ))}
        </div>
      </Container>
    </Section>
  );
}

function ParcoursSection() {
  const stages = [
    {
      description:
        'Postes en entreprise dans le retail et le marketing digital. Premières activités entrepreneuriales en parallèle : conseil, formation, communauté. C’est là qu’elle construit son terrain de jeu autour de l’indépendance et du business creator.',
      period: 'Avant 2020',
      title: 'Retail, marketing digital et premiers business',
    },
    {
      description:
        'Structuration de sa présence publique via une newsletter hebdomadaire et un podcast d’interviews de solopreneurs francophones. La ligne éditoriale se précise : études de cas concrètes, tactiques applicables, pas de blabla motivationnel.',
      period: '2020–2022',
      title: 'Lancement newsletter + podcast',
    },
    {
      description:
        'Passage de la communauté gratuite à un format payant structuré. Prix initial très bas (90 € puis 200 €), montées progressives jusqu’à 2 400 € HT pour la cohorte 2026. Logique : filtrer les solopreneurs investis, améliorer le rythme d’action des cohortes.',
      period: '2023',
      title: 'Fondation de l’Incubateur Solopreneur',
    },
    {
      description:
        'Format Sprints mensuels installé (IA, sponsoring, offre, podcast vidéo, automation). Programme d’affiliation ouvert aux incubés actifs pour recruter des solopreneurs recommandés par leurs pairs. Tarif affilié verrouillé à 1 490 € HT.',
      period: '2024–2025',
      title: 'Consolidation et affiliation',
    },
    {
      description:
        'Newsletter et podcast toujours actifs. Incubateur en régime de croisière avec 300+ incubés. Focus sur la qualité communautaire (cercle actif, pair pression, construction d’actifs) plutôt que la course au volume. En décembre, l’Incubateur quitte Mighty Networks pour sa propre app, conçue par Flavie : diagnostic de scalabilité, feuille de route, bilan mensuel des chiffres clés et Scali, un agent IA intégré.',
      period: '2026',
      title: 'Écosystème mature',
    },
  ];

  return (
    <Section>
      <Container size="lg">
        <div className="mb-12 text-center">
          <Text variant="h3" as="h2" className="mb-4 text-balance">
            Parcours de Flavie Prevot
          </Text>
          <Text variant="inherit" tone="muted" className="mx-auto max-w-2xl">
            Reconstitution à partir de sources publiques (LinkedIn, newsletter,
            podcast, contenus de vente).
          </Text>
        </div>

        <div className="space-y-4">
          {stages.map((s, i) => (
            <Surface key={s.period} className="relative md:pl-24">
              <div className="mb-2 flex items-center gap-3 md:absolute md:left-6 md:top-6 md:mb-0">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-sm font-bold text-neutral-950 dark:text-neutral-200">
                  {i + 1}
                </div>
              </div>
              <Text as="div" variant="eyebrow" className="mb-1">
                {s.period}
              </Text>
              <Text variant="h4" as="h3" className="mb-3">
                {s.title}
              </Text>
              <Text variant="small" tone="muted" className="leading-relaxed">
                {s.description}
              </Text>
            </Surface>
          ))}
        </div>
      </Container>
    </Section>
  );
}

function EcosystemeSection() {
  const pillars = [
    {
      access: 'Gratuit',
      description:
        'Le canal éditorial principal : 30 000+ abonnés, un envoi par semaine, format études de cas et tactiques. C’est le meilleur point d’entrée pour goûter à son style avant de payer quoi que ce soit.',
      icon: AnimatedNewspaperIcon,
      title: 'Newsletter hebdomadaire',
    },
    {
      access: 'Gratuit',
      description:
        'Interviews longues de solopreneurs francophones. Format conversation, pas format promo. Idéal pour comprendre la diversité des modèles couverts par sa communauté.',
      icon: AnimatedMicrophoneIcon,
      title: 'Podcast solopreneurs',
    },
    {
      access: '~1 490 € HT',
      description:
        '1 mois d’accès à un bootcamp thématique (SaaS, clients, IA, sponsoring, podcast…). Vendu seul ou couplé aux 12 mois d’Incubateur pour 500 € de plus. Au tarif parrainage, l’année coûte le prix du Sprint seul.',
      icon: AnimatedSparklesIcon,
      title: 'Sprint (bootcamp) mensuel',
    },
    {
      access: '1 490 € HT (affilié)',
      description:
        'Programme phare : 12 mois d’incubation, communauté de 300+ solopreneurs, 10 bootcamps (Sprints) par an, lives du vendredi, +50 experts invités, 50+ templates, le tout dans une app maison. C’est le cœur de son business.',
      icon: AnimatedUsersIcon,
      title: 'Incubateur Solopreneur (annuel)',
    },
    {
      access: 'Gratuit',
      description:
        'Canal social principal. Posts hebdomadaires sur le solopreneuriat, threads sur les mécaniques business. Rythme régulier, ton direct.',
      icon: AnimatedBookOpenIcon,
      title: 'LinkedIn',
    },
    {
      access: 'Variable',
      description:
        'Interventions ponctuelles sur des événements solopreneurs francophones (conférences, retreats). Partenariats occasionnels avec d’autres créateurs FR.',
      icon: AnimatedBuildingOffice2Icon,
      title: 'Événements et partenariats',
    },
  ];

  return (
    <Section>
      <Container>
        <div className="mb-16 text-center">
          <Text variant="h3" as="h2" className="mb-4 text-balance">
            L’écosystème Flavie Prevot en 2026
          </Text>
          <Text variant="inherit" tone="muted" className="mx-auto max-w-2xl">
            Six points d’entrée pour découvrir son travail, du gratuit au
            payant. Aucune obligation de passer par la formule annuelle.
          </Text>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {pillars.map((p) => (
            <Surface interactive key={p.title}>
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
                  <AnimatedIcon icon={p.icon} tone="accent" />
                </div>
                <Text
                  as="span"
                  variant="caption"
                  tone="muted"
                  className="rounded-full border border-border bg-secondary px-3 py-1 font-medium"
                >
                  {p.access}
                </Text>
              </div>
              <Text variant="h4" as="h3" className="mb-2">
                {p.title}
              </Text>
              <Text variant="small" tone="muted" className="leading-relaxed">
                {p.description}
              </Text>
            </Surface>
          ))}
        </div>
      </Container>
    </Section>
  );
}

function ReputationSection() {
  const signals = [
    {
      note: '4,5+ / 5',
      source: 'Trustpilot',
      summary:
        'Avis vérifiés majoritairement positifs. Les points cités : qualité de l’animation, dynamique de la communauté, format Sprint concret.',
    },
    {
      note: 'Engagement soutenu',
      source: 'LinkedIn',
      summary:
        'Posts hebdomadaires avec des commentaires nombreux et argumentés. Peu de trolls, communauté qualitative.',
    },
    {
      note: 'Écoutes régulières',
      source: 'Podcast',
      summary:
        'Invités sérieux, format long, pas de promo déguisée. Bon signal sur la ligne éditoriale.',
    },
    {
      note: 'Activité soutenue',
      source: 'Communauté (app de l’Incubateur)',
      summary:
        'Noyau de 50 à 80 incubés très actifs sur ~300 membres. Ratio cohérent avec les communautés payantes qui fonctionnent.',
    },
  ];

  return (
    <Section id="reputation">
      <Container size="lg">
        <div className="mb-12 text-center">
          <Text variant="h3" as="h2" className="mb-4 text-balance">
            Réputation et avis publics
          </Text>
          <Text variant="inherit" tone="muted" className="mx-auto max-w-2xl">
            Signaux vérifiables sur les canaux publics — sans reprendre les
            arguments de sa propre page de vente.
          </Text>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {signals.map((s) => (
            <Surface key={s.source}>
              <div className="mb-3 flex items-center justify-between">
                <Text
                  variant="h4"
                  as="h3"
                  className="text-neutral-950 dark:text-neutral-100"
                >
                  {s.source}
                </Text>
                <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
                  {s.note}
                </span>
              </div>
              <Text variant="small" tone="muted" className="leading-relaxed">
                {s.summary}
              </Text>
            </Surface>
          ))}
        </div>

        <Surface variant="accent" className="mt-8">
          <div className="mb-2 flex items-center gap-2">
            <ShieldCheckIcon className="h-5 w-5 text-accent" />
            <Text tone="accent" variant="h4" as="h3">
              Verdict sur la réputation
            </Text>
          </div>
          <p className="text-pretty text-sm leading-relaxed text-neutral-950 dark:text-neutral-200">
            Aucun signal d’arnaque. Pas de promesse irréaliste, pas d’upsell
            caché, parrainage officiel et traçable sur incubateursolopreneur.fr,
            avis Trustpilot cohérents avec l’expérience réelle en incubation.
            Flavie Prevot est un profil sérieux du paysage solopreneur FR. Reste
            à savoir si son approche te correspond — c’est l’objet des sections
            ci-dessous.
          </p>
        </Surface>
      </Container>
    </Section>
  );
}

function PourAllerPlusLoinSection() {
  const routes = [
    {
      cta: null,
      description:
        'Sa newsletter et son podcast sont les meilleurs points d’entrée. Compte 2 à 3 mois de lecture pour te faire un avis solide avant de payer quoi que ce soit.',
      icon: AnimatedNewspaperIcon,
      title: 'Découvrir en gratuit',
    },
    {
      cta: {
        href: AVIS_URL,
        label: 'Lire l’avis Incubateur Solopreneur',
      },
      description:
        'Retour d’expérience de 6 mois en tant qu’incubé actif : points forts, points faibles, résultats concrets. Utile si tu veux savoir à quoi t’attendre avant de rejoindre.',
      icon: AnimatedSparklesIcon,
      title: 'Lire mon avis détaillé sur l’Incubateur',
    },
    {
      cta: {
        href: CODE_REDUCTION_URL,
        label: 'Voir le code réduction Solopreneur',
      },
      description:
        'Si tu es déjà convaincu, le tarif affilié à 1 490 € HT (au lieu de 2 400 €) est le prix le plus bas verrouillé par Flavie. 910 € d’économie immédiate.',
      icon: AnimatedRocketLaunchIcon,
      title: 'Rejoindre avec le code réduction (-910 €)',
    },
    {
      cta: {
        href: '/incubateur-solopreneur-vs-marketing-mania',
        label: 'Lire le comparatif',
      },
      description:
        'Comparaison indépendante entre l’Incubateur Solopreneur de Flavie et le Bootcamp Marketing Mania de Stan Leloup. Recommandation par cas d’usage — utile si tu hésites.',
      icon: AnimatedScaleIcon,
      title: 'Comparer avec Marketing Mania',
    },
  ];

  return (
    <Section>
      <Container>
        <div className="mb-16 text-center">
          <Text variant="h3" as="h2" className="mb-4 text-balance">
            Pour aller plus loin
          </Text>
          <Text variant="inherit" tone="muted" className="mx-auto max-w-2xl">
            Quatre chemins possibles selon où tu en es dans ta réflexion.
          </Text>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {routes.map((r) => (
            <Surface key={r.title} className="flex flex-col">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
                <AnimatedIcon icon={r.icon} tone="accent" />
              </div>
              <Text variant="h4" as="h3" className="mb-2">
                {r.title}
              </Text>
              <Text
                variant="small"
                tone="muted"
                className="mb-6 flex-1 leading-relaxed"
              >
                {r.description}
              </Text>
              {r.cta && (
                <LinkButton
                  iconRight={ArrowRightIcon}
                  href={r.cta.href}
                  size="md"
                  variant="outline"
                >
                  {r.cta.label}
                </LinkButton>
              )}
            </Surface>
          ))}
        </div>
      </Container>
    </Section>
  );
}

function DisclosureSection() {
  return (
    <AuthorDisclosure title="Pourquoi je publie ce profil">
      <p>
        Je m’appelle David Leuliette, je suis solopreneur depuis 2016 et incubé
        chez Flavie Prevot depuis 2025. Cette page synthétise mon observation
        directe et les sources publiques disponibles sur elle (newsletter,
        podcast, LinkedIn, pages de vente, avis Trustpilot).
      </p>
      <p>
        Je suis{' '}
        <span className="font-semibold text-neutral-950 dark:text-neutral-200">
          ambassadeur affilié
        </span>{' '}
        de son Incubateur. Concrètement&nbsp;: si tu rejoins l’Incubateur via{' '}
        <Link
          href={CODE_REDUCTION_URL}
          className="font-semibold text-accent underline-offset-2 hover:underline"
        >
          mon lien
        </Link>{' '}
        (au tarif plancher de 1 490 € HT), je touche une commission — sans coût
        supplémentaire pour toi, tu paies le prix le plus bas du marché.
      </p>
      <p>
        Cette page n’est pas une vitrine promotionnelle&nbsp;: j’ai
        volontairement inclus les canaux gratuits (newsletter, podcast) en
        premier, et j’encourage la découverte en gratuit avant tout engagement
        payant. L’objectif&nbsp;: te donner une base factuelle pour décider, pas
        te pousser à acheter.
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
              <Icon icon={CheckCircleIcon} size="sm" />
              Profil sérieux, approche vérifiée
            </Badge>
            <Text variant="h2" as="h2" className="mb-6 text-balance">
              L’étape suivante&nbsp;: lire mon avis complet sur son
              <span className="text-accent"> Incubateur</span>
            </Text>
            <Text
              variant="lead"
              tone="muted"
              className="mx-auto mb-10 max-w-xl"
            >
              6 mois d’incubation, notes par critères, points forts, limites,
              comparatif avec les alternatives françaises. Pour décider en
              connaissance de cause.
            </Text>

            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <LinkButton
                iconRight={ArrowRightIcon}
                href={AVIS_URL}
                size="xxl"
                variant="primary"
              >
                {CTA_LABEL_SHORT}
              </LinkButton>
              <LinkButton
                href={CODE_REDUCTION_URL}
                size="xxl"
                variant="outline"
              >
                Voir le code réduction
              </LinkButton>
            </div>
          </div>
        </Surface>
      </Container>
    </Section>
  );
}

export default function FlaviePrevotAvisPage() {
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
        item: 'https://weshipit.today/flavie-prevot-avis',
        name: 'Flavie Prevot — avis et parcours',
        position: 2,
      },
    ],
  };

  const personSchema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    description:
      'Entrepreneure française, fondatrice de l’Incubateur Solopreneur. Newsletter hebdomadaire (30 000+ abonnés), podcast d’interviews de solopreneurs francophones et communauté payante de 300+ incubés.',
    jobTitle: 'Fondatrice de l’Incubateur Solopreneur',
    knowsAbout: [
      'Solopreneuriat',
      'Marketing digital',
      'Newsletter',
      'Podcasting',
      'Communautés payantes',
      'Sponsoring',
      'Offres productisées',
    ],
    name: 'Flavie Prevot',
    nationality: 'French',
    worksFor: {
      '@type': 'Organization',
      name: 'Incubateur Solopreneur',
    },
  };

  return (
    <>
      <Head>
        <link
          rel="alternate"
          hrefLang="fr"
          href="https://weshipit.today/flavie-prevot-avis"
        />
        <link
          rel="alternate"
          hrefLang="x-default"
          href="https://weshipit.today/flavie-prevot-avis"
        />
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
      </Head>
      <Layout
        seoTitle="Flavie Prevot : avis et parcours (2026)"
        seoDescription="Qui est Flavie Prevot ? Parcours, écosystème (newsletter 30k+ abonnés, podcast, Incubateur Solopreneur), avis publics, réputation Trustpilot et LinkedIn. Analyse neutre par un incubé actif."
        ogImageTitle="Flavie Prevot : avis et parcours"
        ogImageKicker="Incubateur Solopreneur"
        ogImageAlt="Profil de Flavie Prevot, fondatrice de l’Incubateur Solopreneur"
        locale="fr_FR"
        withHeader
        withFooter
        callToActionButton={{
          href: AVIS_URL,
          name: CTA_LABEL_SHORT,
        }}
      >
        <HeroSection />
        <EnBrefSection />
        <ParcoursSection />
        <EcosystemeSection />
        <ReputationSection />
        <PourAllerPlusLoinSection />
        <DisclosureSection />

        <Section id="faq">
          <Container size="sm">
            <div className="mb-12 text-center">
              <Text variant="h3" as="h2" className="mb-4 text-balance">
                FAQ — Flavie Prevot
              </Text>
              <Text variant="inherit" tone="muted">
                Les questions qui reviennent le plus souvent la concernant.
              </Text>
            </div>
            <Faq faqs={faqs} title="" headingId="faq-flavie-heading" />
          </Container>
        </Section>

        <CtaFinalSection />
      </Layout>
    </>
  );
}
