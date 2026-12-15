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
  CalendarDaysIcon,
  CheckCircleIcon,
  CheckIcon,
  SparklesIcon,
  TagIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import Head from 'next/head';
import Link from 'next/link';
import { Layout } from '../components/layout';
import { linksApi } from '../utils/links';
import { AnimatedIcon } from '@weshipit/ui/icon/animated-icon';
import { ClipboardDocumentCheckIcon as AnimatedClipboardDocumentCheckIcon } from '@heroicons-animated/react/clipboard-document-check';
import { CurrencyEuroIcon as AnimatedCurrencyEuroIcon } from '@heroicons-animated/react/currency-euro';
import { RocketLaunchIcon as AnimatedRocketLaunchIcon } from '@heroicons-animated/react/rocket-launch';
import { ShieldCheckIcon as AnimatedShieldCheckIcon } from '@heroicons-animated/react/shield-check';
import { SparklesIcon as AnimatedSparklesIcon } from '@heroicons-animated/react/sparkles';
import { TagIcon as AnimatedTagIcon } from '@heroicons-animated/react/tag';
import { UsersIcon as AnimatedUsersIcon } from '@heroicons-animated/react/users';
import { ArrowRightIcon } from '@heroicons-animated/react/arrow-right';

const CTA_LABEL = 'Activer mon code réduction (-910 €)';
const CTA_LABEL_SHORT = 'Activer le code réduction';

const PRICE_PUBLIC = 2400;
const PRICE_AFFILIATE = 1490;

const AFFILIATE_URL = linksApi.affiliate.INCUBATEUR_SOLOPRENEUR;

const faqs = [
  {
    answer:
      "Le code réduction le plus avantageux pour l'Incubateur Solopreneur de Flavie Prevot est appliqué automatiquement quand tu passes par le lien d'affilié d'un incubé actif. Tu paies 1 490 € HT au lieu de 2 400 € HT, soit 910 € d'économie sur la première année. Aucun code à saisir, la remise est appliquée à l'inscription.",
    id: 'faq-cr-1',
    question: 'Comment obtenir le code réduction Solopreneur ?',
  },
  {
    answer:
      "Oui. Flavie Prevot a mis en place un programme d'affiliation officiel pour ses incubés actifs. Le tarif affilié à 1 490 € HT est le prix le plus bas du marché : aucune remise publique, soldes ou code promo Black Friday ne descend en dessous de ce prix. C'est la condition imposée par la fondatrice pour récompenser ses ambassadeurs.",
    id: 'faq-cr-2',
    question: 'Est-ce que le code réduction Solopreneur est officiel ?',
  },
  {
    answer:
      "Le prix public sur la page de vente (VSL) est de 2 400 € HT pour un an d'accompagnement. Une remise de 500 € est proposée pendant 3-4 jours après le visionnage de la vidéo, ramenant le tarif à 1 900 € HT. Le code réduction d'affiliation reste plus avantageux à 1 490 € HT.",
    id: 'faq-cr-3',
    question:
      "Quel est le prix de l'Incubateur Solopreneur sans code de réduction ?",
  },
  {
    answer:
      "Tu économises 910 € HT par rapport au tarif public de 2 400 € HT, et 410 € HT par rapport à la remise VSL temporaire de 1 900 € HT. Autre façon de le voir : un Sprint seul (1 mois) coûte 1 490 € HT. Avec le lien affilié, tu as les 12 mois et les 12 Sprints pour le prix d'un seul.",
    id: 'faq-cr-4',
    question: "Combien d'économies avec le code réduction Solopreneur ?",
  },
  {
    answer:
      "12 mois d'accès à la communauté de 300+ solopreneurs, 10 bootcamps (Sprints) thématiques par an (IA, automation, podcasting, sponsoring, offre, design…), des lives pratico-pratiques chaque vendredi, l'accès aux replays, +50 experts invités, 50+ templates et un canal #mes-réussites pour partager tes wins. Tout se passe dans l'app de l'Incubateur : diagnostic de scalabilité avec feuille de route personnalisée, bilan mensuel de tes chiffres clés, formation « De freelance à solopreneur » (42 vidéos) et Scali, l'agent IA de l'app. L'Incubateur est orienté passage à l'action et construction d'actifs, pas formation passive.",
    id: 'faq-cr-5',
    question: "Qu'est-ce qui est inclus dans l'Incubateur Solopreneur ?",
  },
  {
    answer:
      "Chaque Sprint est vendu à deux prix : le Sprint seul (1 mois) autour de 1 490 € HT, ou le Sprint + 12 mois d'Incubateur autour de 1 990 € HT. Le tarif affilié est plus simple : 1 490 € HT pour les 12 mois, Sprint en cours inclus. Autrement dit, tu paies le prix du Sprint seul et tu obtiens l'année entière. C'est le prix « sous le manteau » que Flavie réserve aux personnes recommandées par un incubé, et qu'elle n'affiche nulle part.",
    id: 'faq-cr-6',
    question:
      'Le code réduction Solopreneur fonctionne aussi sur le Sprint mensuel ?',
  },
  {
    answer:
      "Pour les solopreneurs qui ont déjà consommé du contenu (formations, bootcamps, livres) sans passer à l'action. Pour ceux qui veulent une heure par semaine vraiment dédiée à leur business plutôt qu'à leurs clients. Et pour celles et ceux qui veulent construire des actifs (newsletter, podcast, offre, SaaS, sponsoring) brique après brique, dans une communauté qui pousse au shipping.",
    id: 'faq-cr-7',
    question: "L'Incubateur Solopreneur, c'est pour qui ?",
  },
  {
    answer:
      "Aucun. Le lien ouvre ma page de parrainage officielle sur incubateursolopreneur.fr (avec ma photo et ma recommandation), puis la page de paiement de l'Incubateur où le « tarif parrainage » est déjà appliqué. Tu obtiens exactement le même accès (mêmes lives, mêmes Sprints, même app, mêmes experts) qu'un client direct, simplement à un meilleur prix. Le seul effet : un incubé existant touche une commission d'apporteur d'affaires, ce qui permet à la communauté de grandir.",
    id: 'faq-cr-8',
    question: 'Y a-t-il un risque à utiliser le lien de réduction ?',
  },
  {
    answer:
      "Flavie a progressivement augmenté les prix : 90 €, 200 €, 400 €, 800 € puis 2 400 € HT pour la cohorte actuelle. La logique : attirer des solopreneurs investis, qui se présentent aux lives et passent vraiment à l'action. Le tarif est verrouillé sur la première année, sans engagement de reconduction.",
    id: 'faq-cr-9',
    question:
      "Quand l'augmentation de prix de l'Incubateur Solopreneur a-t-elle eu lieu ?",
  },
  {
    answer:
      "Il n'y a pas de période d'essai ni de remboursement. Deux façons de réduire le risque : assister à la masterclass gratuite que Flavie anime avant chaque Sprint (ouverte à tous, replay disponible) pour voir sa façon de travailler, ou réserver un Sprint seul (1 mois, autour de 1 490 € HT). Mais à ce prix-là, le tarif affilié te donne l'année entière, donc le Sprint seul n'a d'intérêt que si tu es sûr de ne pas vouloir continuer.",
    id: 'faq-cr-10',
    question: 'Puis-je avoir un essai ou un remboursement ?',
  },
  {
    answer:
      "Le Sprint « Solo SaaS : construire un SaaS qui bosse à ta place » du 9 au 30 octobre 2026, animé avec Pierre Thomassina (développeur agentique). 4 lives : trouver la bonne idée de SaaS, installer son environnement de vibe coding (base de données, déploiement, sécurité), construire les premières features, puis organiser un bêta-test pour trouver ses premiers utilisateurs. Ensuite : « Client Express » (4 semaines pour trouver 10 clients) en novembre, puis « Indé blindé » (optimisation fiscale, financière et rémunération) en fin d'année. Il y a 12 Sprints par an : tu rejoins pour un Sprint, les 11 autres sont inclus. Voir le détail sur /sprint-solo-saas.",
    id: 'faq-cr-11',
    question: 'Quel est le prochain Sprint de l’Incubateur Solopreneur ?',
  },
  {
    answer:
      "Oui, c'est le vrai critère de filtrage. L'Incubateur va vite : l'app de l'Incubateur (tableau de bord, diagnostic, agent IA Scali), des prompts à copier-coller, des outils comme Claude, Codex, Notion ou n8n manipulés en live. Ce n'est pas un programme materné : si tu as besoin qu'on te tienne la main sur chaque clic, tu vas te sentir perdu. Si tu utilises déjà un peu l'IA au quotidien et que tu aimes apprendre en faisant, tu es dans la cible.",
    id: 'faq-cr-12',
    question: 'Faut-il être à l’aise avec les outils digitaux et l’IA ?',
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
          <TagIcon className="h-4 w-4" />
          Mis à jour décembre 2026 — Tarif parrainage vérifié
        </Badge>

        <Text variant="h1" as="h1" className="mb-6 text-balance">
          Code réduction{' '}
          <span className="text-accent">Incubateur Solopreneur</span>&nbsp;:
          1&nbsp;490 € au lieu de 2&nbsp;400 €
        </Text>

        <Text
          variant="lead"
          tone="muted"
          className="mx-auto mb-10 max-w-2xl text-pretty leading-relaxed"
        >
          L&apos;Incubateur Solopreneur, c&apos;est le programme annuel de{' '}
          <Link
            href="/flavie-prevot-avis"
            className="font-semibold text-neutral-950 underline-offset-2 hover:underline dark:text-neutral-100"
          >
            Flavie Prevot
          </Link>{' '}
          pour construire des actifs (newsletter, podcast, offre, sponsoring,
          SaaS solo) avec 300+ solopreneurs&nbsp;: 10 bootcamps (Sprints)
          thématiques dans l&apos;année, un live-atelier le vendredi, +50
          experts invités et 50+ templates. Ici, tu obtiens le tarif affilié —
          910 € d&apos;économie, sans code à saisir.
        </Text>

        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button
            iconRight={ArrowRightIcon}
            href={AFFILIATE_URL}
            as="a"
            size="xl"
            variant="primary"
            isExternalLink
            withExternalLinkIcon={false}
          >
            {CTA_LABEL}
          </Button>
          <Button as="a" href="#comparatif" size="xl" variant="outline">
            Voir le comparatif des prix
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
            300+ solopreneurs déjà incubés
          </span>
          <span className="flex items-center gap-2">
            <Icon icon={CheckIcon} size="sm" />
            4,85/5 de satisfaction
          </span>
          <span className="flex items-center gap-2">
            <Icon icon={CheckIcon} size="sm" />
            Page de parrainage officielle
          </span>
        </Text>
      </Container>
    </Section>
  );
}

function CestQuoiSection() {
  const bullets = [
    {
      description:
        '300+ solopreneurs francophones (freelances, créateurs, SaaS solo, consultants), noyau très actif dans l’app de l’Incubateur.',
      icon: AnimatedUsersIcon,
      title: 'Une communauté active',
    },
    {
      description:
        '10 bootcamps thématiques par an : IA/Claude, Custom GPT’s, automation, SaaS solo côté tech ; sponsoring, offre productisée, podcast, newsletter côté business. Cadre, deadlines, livrables (50+ templates) — pas de théorie.',
      icon: AnimatedSparklesIcon,
      title: 'Un bootcamp (Sprint) par mois — tech + business',
    },
    {
      description:
        'Format « on monte un meuble Ikea ensemble » : tu arrives avec ton projet, tu repars avec un livrable. Replays disponibles.',
      icon: AnimatedRocketLaunchIcon,
      title: 'Un live-atelier chaque vendredi',
    },
  ];

  return (
    <Section spacing="md">
      <Container size="md">
        <Surface padding="xl" radius="2xl">
          <Badge variant="neutral" size="sm" className="mb-4">
            <Icon icon={SparklesIcon} size="xs" />
            Tu découvres ? L&apos;essentiel en 3 points
          </Badge>
          <Text variant="h3" as="h2" className="mb-3">
            C&apos;est quoi l&apos;Incubateur Solopreneur&nbsp;?
          </Text>
          <Text
            variant="inherit"
            tone="muted"
            className="mb-8 max-w-2xl text-pretty leading-relaxed"
          >
            Un programme d&apos;accompagnement de 12 mois pour solopreneurs déjà
            en activité qui veulent construire des actifs (newsletter, podcast,
            offre productisée, sponsoring, SaaS solo) avec un cercle de pairs
            plutôt qu&apos;une formation vidéo passive. Prix public&nbsp;:
            2&nbsp;400&nbsp;€ HT. Tarif affilié via cette page&nbsp;:
            1&nbsp;490&nbsp;€ HT (le prix le plus bas verrouillé par Flavie).
          </Text>

          <div className="grid gap-4 md:grid-cols-3">
            {bullets.map((b) => (
              <Surface variant="muted" key={b.title} className="p-4">
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-card">
                  <AnimatedIcon icon={b.icon} tone="accent" />
                </div>
                <div className="mb-1 text-sm font-semibold text-neutral-950 dark:text-neutral-100">
                  {b.title}
                </div>
                <Text variant="small" tone="muted" className="leading-relaxed">
                  {b.description}
                </Text>
              </Surface>
            ))}
          </div>

          <Link
            href="/avis-incubateur-solopreneur"
            data-animate-icons=""
            className="mt-8 inline-flex items-center gap-1 text-sm font-medium text-accent underline-offset-2 hover:underline"
          >
            Lire mon avis détaillé après 6 mois d&apos;incubation
            <AnimatedIcon
              icon={ArrowRightIcon}
              size="xs"
              className="[&_svg]:stroke-2"
            />
          </Link>
        </Surface>
      </Container>
    </Section>
  );
}

function ComparatifSection() {
  const rows = [
    {
      best: false,
      label: 'Prix public sur la page de vente (VSL)',
      price: '2 400 € HT',
      saving: '0 €',
    },
    {
      best: false,
      label: 'Remise VSL (3-4 jours après la vidéo)',
      price: '1 900 € HT',
      saving: '500 €',
    },
    {
      best: true,
      label: 'Code réduction Solopreneur (lien affilié)',
      price: '1 490 € HT',
      saving: '910 €',
    },
  ];

  return (
    <Section id="comparatif">
      <Container size="lg">
        <div className="mb-12 text-center">
          <Text variant="h3" as="h2" className="mb-4 text-balance">
            Comparatif des tarifs de l&apos;Incubateur Solopreneur
          </Text>
          <Text variant="inherit" tone="muted" className="mx-auto max-w-2xl">
            Les 3 manières de payer l&apos;Incubateur Solopreneur en 2026, du
            plus cher au plus avantageux. Le code réduction via lien affilié est
            le tarif plancher imposé par Flavie : aucune promo publique ne
            descend en dessous.
          </Text>
        </div>

        <div className="overflow-hidden rounded-xl border border-border">
          <div className="grid grid-cols-3 border-b border-border bg-secondary">
            <div className="p-4 text-sm font-medium text-neutral-950 dark:text-neutral-200">
              Type d&apos;accès
            </div>
            <div className="border-l border-border p-4 text-center text-sm font-medium text-neutral-950 dark:text-neutral-200">
              Prix HT
            </div>
            <div className="border-l border-border p-4 text-center text-sm font-medium text-neutral-950 dark:text-neutral-200">
              Économie
            </div>
          </div>
          {rows.map((row, i) => (
            <div
              key={row.label}
              className={`grid grid-cols-3 ${
                i !== rows.length - 1 ? 'border-b border-border' : ''
              } ${row.best ? 'bg-accent/10' : 'bg-card'}`}
            >
              <div className="flex items-center gap-2 p-4 text-sm text-neutral-950 dark:text-neutral-200">
                {row.best && <Icon icon={CheckCircleIcon} />}
                <span className={row.best ? 'font-semibold' : ''}>
                  {row.label}
                </span>
              </div>
              <div
                className={`border-l border-border p-4 text-center ${
                  row.best
                    ? 'text-lg font-bold text-accent'
                    : 'text-sm text-neutral-500 dark:text-neutral-400 line-through'
                }`}
              >
                {row.price}
              </div>
              <div
                className={`border-l border-border p-4 text-center ${
                  row.best
                    ? 'font-semibold text-accent'
                    : 'text-sm text-neutral-500 dark:text-neutral-400'
                }`}
              >
                {row.saving}
              </div>
            </div>
          ))}
        </div>

        <Surface
          variant="accent"
          padding="sm"
          className="mx-auto mt-8 max-w-2xl text-sm leading-relaxed text-neutral-950 dark:text-neutral-200"
        >
          <span className="font-semibold text-accent">
            Le calcul qui change tout&nbsp;:
          </span>{' '}
          chaque Sprint est aussi vendu seul, autour de 1&nbsp;490&nbsp;€ HT le
          mois (ou 1&nbsp;990&nbsp;€ HT avec l&apos;année). Avec le tarif
          parrainage, tu paies le prix d&apos;un Sprint et tu as les 12.
        </Surface>

        <div className="mt-10 flex justify-center">
          <Button
            iconRight={ArrowRightIcon}
            href={AFFILIATE_URL}
            as="a"
            size="lg"
            variant="primary"
            isExternalLink
            withExternalLinkIcon={false}
          >
            {CTA_LABEL_SHORT}
          </Button>
        </div>
      </Container>
    </Section>
  );
}

function ProchainSprintSection() {
  const lives = [
    'Trouver la bonne idée de SaaS (back-office ou produit à vendre)',
    'Installer ton setup technique : base de données, déploiement, environnement de vibe coding sécurisé',
    'Construire tes premières features avec Claude ou Codex',
    'Organiser ton bêta-test et trouver tes premiers utilisateurs',
  ];

  const roadmap = [
    {
      name: 'Solo SaaS',
      pitch: 'Construire un SaaS qui bosse à ta place, avec Pierre Thomassina.',
      when: 'Octobre 2026',
    },
    {
      name: 'Client Express',
      pitch:
        '4 semaines pour trouver 10 clients : relances, setting, prospection sans forcer.',
      when: 'Novembre 2026',
    },
    {
      name: 'Indé blindé',
      pitch:
        'Optimisation fiscale, financière et rémunération : capter plus de valeur sur ton entreprise.',
      when: 'Décembre 2026',
    },
  ];

  return (
    <Section id="prochain-sprint">
      <Container size="lg">
        <div className="mb-12 text-center">
          <Badge variant="accent" className="mb-4">
            <CalendarDaysIcon className="h-4 w-4" />
            Du 9 au 30 octobre 2026
          </Badge>
          <Text variant="h3" as="h2" className="mb-4 text-balance">
            Le prochain Sprint&nbsp;: construire un SaaS qui bosse à ta place
          </Text>
          <Text variant="inherit" tone="muted" className="mx-auto max-w-2xl">
            On rejoint l&apos;Incubateur pour un Sprint précis, puis les 11
            autres deviennent des bonus. Celui d&apos;octobre est animé avec
            Pierre Thomassina, développeur agentique et ancien incubé. Si tu
            arrives par cette page, tu commences par celui-là.
          </Text>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <Surface>
            <Text variant="h4" as="h3" className="mb-4">
              4 lives, de l&apos;idée aux premiers utilisateurs
            </Text>
            <ol className="space-y-3">
              {lives.map((live, i) => (
                <li
                  key={live}
                  className="flex items-start gap-3 text-sm text-neutral-950 dark:text-neutral-200"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-secondary text-xs font-bold">
                    {i + 1}
                  </span>
                  {live}
                </li>
              ))}
            </ol>
            <Text variant="small" tone="muted" className="mt-4 leading-relaxed">
              Pensé pour les freelances et solopreneurs qui refont la même chose
              chaque mois pour leurs clients et veulent un logiciel qui le fait
              à leur place. Pas réservé aux devs.
            </Text>
            <LinkButton
              iconRight={ArrowRightIcon}
              href="/sprint-solo-saas"
              size="md"
              variant="outline"
              className="mt-6"
            >
              Voir le programme complet du Sprint
            </LinkButton>
          </Surface>

          <Surface>
            <Text variant="h4" as="h3" className="mb-4">
              Et après&nbsp;? La suite du programme
            </Text>
            <ul className="space-y-4">
              {roadmap.map((item) => (
                <li key={item.name} className="flex items-start gap-3">
                  <CalendarDaysIcon className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                  <div>
                    <Text as="div" variant="eyebrow">
                      {item.when}
                    </Text>
                    <div className="font-medium text-neutral-950 dark:text-neutral-200">
                      {item.name}
                    </div>
                    <Text variant="small" tone="muted">
                      {item.pitch}
                    </Text>
                  </div>
                </li>
              ))}
            </ul>
            <Text variant="small" tone="muted" className="mt-4 leading-relaxed">
              12 Sprints par an. Tu n&apos;es pas obligé de tous les
              suivre&nbsp;: tu choisis ceux qui servent ton business, et les
              replays restent disponibles.
            </Text>
          </Surface>
        </div>
      </Container>
    </Section>
  );
}

function CommentCaMarcheSection() {
  const steps = [
    {
      description:
        "Tu arrives sur ma page de parrainage officielle sur incubateursolopreneur.fr : ma photo, pourquoi je recommande l'Incubateur, et le tarif parrainage à 1 490 € HT déjà affiché. Pas de code promo à saisir.",
      icon: AnimatedTagIcon,
      number: '1',
      title: 'Clique sur le lien de parrainage',
    },
    {
      description:
        "La page de paiement de l'Incubateur reprend le « tarif parrainage », le prix le plus bas pour toi puisque tu connais un incubé. Paiement en une fois ou en plusieurs mensualités selon les options affichées.",
      icon: AnimatedClipboardDocumentCheckIcon,
      number: '2',
      title: 'Passe sur la page de paiement',
    },
    {
      description:
        'Tu crées ton compte sur l’app de l’Incubateur, tu remplis le diagnostic de scalabilité et tu rejoins les 300+ solopreneurs incubés, les replays, les lives du vendredi et le Sprint en cours.',
      icon: AnimatedRocketLaunchIcon,
      number: '3',
      title: 'Accède à la communauté',
    },
  ];

  return (
    <Section>
      <Container>
        <div className="mb-16 text-center">
          <Text variant="h3" as="h2" className="mb-4 text-balance">
            Comment activer le code réduction en 3 étapes
          </Text>
          <Text variant="inherit" tone="muted">
            Aucun code à recopier. La remise est appliquée automatiquement.
          </Text>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {steps.map((step) => (
            <Surface
              transition="interactive"
              key={step.number}
              className="group relative"
            >
              <div className="mb-6 flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary text-xl font-bold text-neutral-950 dark:text-neutral-200">
                  {step.number}
                </div>
                <AnimatedIcon icon={step.icon} size="lg" tone="accent" />
              </div>
              <Text variant="h4" as="h3" className="mb-2">
                {step.title}
              </Text>
              <Text variant="small" tone="muted" className="leading-relaxed">
                {step.description}
              </Text>
            </Surface>
          ))}
        </div>
      </Container>
    </Section>
  );
}

function CeQuiEstInclusSection() {
  const items = [
    {
      description:
        "Dans l'app de l'Incubateur : chat par thématiques, café d'accueil, entraide pour tester une offre, annuaire des membres avec recherche et « membres qui te ressemblent ». Les vrais clients de tes futurs services sont déjà dedans.",
      icon: AnimatedUsersIcon,
      title: 'Communauté de 300+ solopreneurs',
    },
    {
      description:
        "IA & Claude, Cloud Designer, Bye Bye TJM, Sugar Daddy (sponsoring), Glow Up, podcasting vidéo, automation, SaaS solo… Un bootcamp par mois, tous orientés construction d'actifs.",
      icon: AnimatedSparklesIcon,
      title: '10 bootcamps (Sprints) thématiques par an',
    },
    {
      description:
        '« On monte un meuble Ikea ensemble. » Format atelier : tu repars avec un livrable. Replay disponible si tu rates le live.',
      icon: AnimatedRocketLaunchIcon,
      title: 'Lives pratico-pratiques chaque vendredi',
    },
    {
      description:
        "Un réseau de +50 spécialistes (Notion, IA, design, vente, copywriting, podcasting…). Tu peux les recruter en dehors si besoin, mais tu les rencontres d'abord en live.",
      icon: AnimatedShieldCheckIcon,
      title: '+50 experts invités sur tes problématiques',
    },
    {
      description:
        'Newsletter, podcast vidéo, agent IA documenté, offre productisée, sponsors trouvés, SaaS lancé. Sortir avec un truc concret, pas un PDF de plus.',
      icon: AnimatedClipboardDocumentCheckIcon,
      title: "Construction d'actifs concrets",
    },
    {
      description:
        "Le prix de 1 490 € HT couvre 12 mois pleins. Pas d'engagement de reconduction. À toi de décider en fin d'année si tu repars pour un tour.",
      icon: AnimatedCurrencyEuroIcon,
      title: 'Tarif verrouillé un an',
    },
  ];

  return (
    <Section>
      <Container>
        <div className="mb-16 text-center">
          <Text variant="h3" as="h2" className="mb-4 text-balance">
            Ce que tu obtiens avec le tarif réduit
          </Text>
          <Text variant="inherit" tone="muted" className="mx-auto max-w-2xl">
            Exactement le même accès qu&apos;un client au prix public. Aucune
            limitation, aucune brique en moins. Seul le prix change.
          </Text>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Surface transition="interactive" key={item.title}>
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
                <AnimatedIcon icon={item.icon} tone="accent" />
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

function PourQuiSection() {
  const yes = [
    "Tu as déjà consommé des formations sans jamais passer à l'action.",
    'Tu veux une heure par semaine dédiée à TON business, pas à tes clients.',
    'Tu veux construire des actifs (newsletter, podcast, SaaS, offre).',
    'Tu veux un cercle de solopreneurs qui shippent vraiment.',
    'Tu cherches des sponsors pour ton podcast, ta newsletter ou ta chaîne YouTube.',
    "Tu utilises déjà un peu l'IA (Claude, ChatGPT, Codex) et tu veux en mettre plus dans ton business.",
    'Tu aimes l’esprit « salle de sport » : chaque vendredi on construit un truc ensemble, imparfait mais livré.',
  ];

  const no = [
    'Tu cherches un cours vidéo passif à regarder le dimanche.',
    'Tu préfères travailler seul dans ton coin, sans communauté.',
    "Tu n'as pas 1 h/semaine à investir pour avancer.",
    "Tu attends qu'on te livre une activité clé en main.",
    "Tu débutes complètement ou tu n'es pas à l'aise avec les outils digitaux : le rythme va te perdre.",
  ];

  return (
    <Section>
      <Container size="lg">
        <div className="mb-12 text-center">
          <Text variant="h3" as="h2" className="mb-4 text-balance">
            L&apos;Incubateur Solopreneur, c&apos;est pour toi si…
          </Text>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <Surface variant="accent">
            <Text tone="accent" variant="h4" as="h3" className="mb-4">
              ✅ Oui, fonce
            </Text>
            <ul className="space-y-3">
              {yes.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm text-neutral-950 dark:text-neutral-200"
                >
                  <Icon icon={CheckIcon} className="mt-0.5" />
                  {item}
                </li>
              ))}
            </ul>
          </Surface>

          <Surface>
            <Text tone="muted" variant="h4" as="h3" className="mb-4">
              ❌ Passe ton chemin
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
                  <Icon
                    icon={XMarkIcon}
                    tone="destructive"
                    className="mt-0.5"
                  />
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

function PreuvesSection() {
  const proofs = [
    {
      quote:
        "C'est ma deuxième année et avec le concept des Sprints mensuels, ma marge de progression est encore plus impressionnante.",
      source: 'Trustpilot',
      title: "Marion — 2e année d'incubation",
    },
    {
      quote:
        "À 1 200 € je le prends. Le lien d'affilié m'a fait gagner encore 200 € — c'est ce qui a déclenché l'achat.",
      source: 'Témoignage prospect',
      title: 'Anne-Marie — vente conclue en vocal',
    },
    {
      link: {
        href: '/avis-incubateur-solopreneur',
        label: 'Lire mon avis détaillé après 6 mois d’incubation',
      },
      quote:
        "Je passe une heure le vendredi avec une vingtaine de solopreneurs. En 6 mois j'ai relancé mon podcast vidéo et structuré mon offre. Le tarif affilié rembourse l'investissement dès le premier Sprint.",
      source: 'weshipit.today',
      title: 'David Leuliette — incubé & ambassadeur',
    },
  ];

  return (
    <Section id="avis">
      <Container>
        <div className="mb-16 text-center">
          <Text variant="h3" as="h2" className="mb-4 text-balance">
            Ils sont passés à l&apos;action avec l&apos;Incubateur Solopreneur
          </Text>
          <Text variant="inherit" tone="muted">
            Témoignages publics extraits de Trustpilot, LinkedIn et des calls
            ambassadeurs de Flavie.
          </Text>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {proofs.map((p) => (
            <Surface key={p.title} className="flex flex-col">
              <svg
                className="mb-4 h-8 w-8 text-accent opacity-50"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
              </svg>
              <Text
                variant="small"
                tone="muted"
                className="mb-6 flex-1 leading-relaxed"
              >
                {p.quote}
              </Text>
              <div className="border-t border-border pt-4">
                <div className="font-medium text-neutral-950 dark:text-neutral-200">
                  {p.title}
                </div>
                <Text as="div" variant="small" tone="muted">
                  {p.source}
                </Text>
                {p.link && (
                  <Link
                    href={p.link.href}
                    data-animate-icons=""
                    className="mt-2 inline-block text-sm font-medium text-accent underline-offset-2 hover:underline"
                  >
                    {p.link.label}
                    <AnimatedIcon
                      icon={ArrowRightIcon}
                      size="xs"
                      className="ml-1 align-[-0.125em] [&_svg]:stroke-2"
                    />
                  </Link>
                )}
              </div>
            </Surface>
          ))}
        </div>
      </Container>
    </Section>
  );
}

function PourquoiCettePageSection() {
  return (
    <AuthorDisclosure title="Pourquoi je publie ce code réduction Solopreneur">
      <p>
        Je m&apos;appelle David Leuliette, je suis solopreneur depuis 2016 et
        incubé chez{' '}
        <Link
          href="/flavie-prevot-avis"
          className="font-semibold text-accent underline-offset-2 hover:underline"
        >
          Flavie Prevot
        </Link>
        . L&apos;Incubateur m&apos;a aidé à relancer mon podcast, structurer mon
        offre et trouver des sponsors — donc Flavie m&apos;a proposé de devenir
        ambassadeur.
      </p>
      <p>
        En passant par mon lien d&apos;affilié, tu paies{' '}
        <span className="font-semibold text-neutral-950 dark:text-neutral-200">
          le prix le plus bas du marché ({PRICE_AFFILIATE} € HT au lieu de{' '}
          {PRICE_PUBLIC} € HT)
        </span>
        . Tu n&apos;as accès à aucune fonctionnalité bonus secrète — simplement
        la meilleure remise possible, car Flavie a verrouillé son programme
        d&apos;affiliation : aucune promo publique ne descend en dessous de ce
        tarif.
      </p>
      <p>
        En contrepartie, je touche une commission d&apos;apporteur
        d&apos;affaires. C&apos;est gagnant-gagnant : tu paies moins,
        l&apos;Incubateur recrute des solopreneurs investis (recommandés par
        leurs pairs), et la communauté grandit avec des profils qualifiés.
      </p>
      <p className="text-sm">
        Si tu préfères payer le tarif public, la page officielle reste
        accessible directement sur incubateursolopreneur.fr. Le contenu et
        l&apos;accès sont strictement identiques.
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
              <TagIcon className="h-4 w-4" />
              Tarif plancher — 910 € d&apos;économie
            </Badge>
            <Text variant="h2" as="h2" className="mb-6 text-balance">
              Active ton code réduction{' '}
              <span className="text-accent">Solopreneur</span> en 1 clic
            </Text>
            <Text
              variant="lead"
              tone="muted"
              className="mx-auto mb-10 max-w-xl"
            >
              1 490 € HT pour 12 mois d&apos;incubation. Le prix le plus bas
              disponible. Aucun code à saisir.
            </Text>

            <Button
              iconRight={ArrowRightIcon}
              href={AFFILIATE_URL}
              as="a"
              size="xxl"
              variant="primary"
              isExternalLink
              withExternalLinkIcon={false}
              className="mx-auto justify-center"
            >
              {CTA_LABEL}
            </Button>

            <Text
              as="div"
              variant="small"
              tone="muted"
              className="mt-8 flex flex-wrap items-center justify-center gap-6"
            >
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                Page de parrainage officielle
              </span>
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                12 mois d&apos;accès complet
              </span>
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                Communauté de 300+ solopreneurs
              </span>
            </Text>
          </div>
        </Surface>
      </Container>
    </Section>
  );
}

export default function CodeReductionSolopreneurPage() {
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
        item: 'https://weshipit.today/code-reduction-solopreneur',
        name: 'Code réduction Solopreneur',
        position: 2,
      },
    ],
  };

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    aggregateRating: {
      '@type': 'AggregateRating',
      bestRating: '5',
      ratingValue: '4.85',
      reviewCount: '47',
      worstRating: '1',
    },
    brand: {
      '@type': 'Brand',
      name: 'Incubateur Solopreneur',
    },
    description:
      "Tarif affilié pour l'Incubateur Solopreneur de Flavie Prevot. 12 mois d'incubation avec Sprints mensuels, lives, communauté de 300+ solopreneurs et experts invités. Prix le plus bas du marché : 1 490 € HT au lieu de 2 400 € HT.",
    name: 'Incubateur Solopreneur — Code réduction (tarif affilié)',
    offers: {
      '@type': 'Offer',
      availability: 'https://schema.org/InStock',
      price: String(PRICE_AFFILIATE),
      priceCurrency: 'EUR',
      priceValidUntil: '2026-12-31',
      url: 'https://weshipit.today/code-reduction-solopreneur',
    },
  };

  return (
    <>
      <Head>
        <link
          rel="alternate"
          hrefLang="fr"
          href="https://weshipit.today/code-reduction-solopreneur"
        />
        <link
          rel="alternate"
          hrefLang="x-default"
          href="https://weshipit.today/code-reduction-solopreneur"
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
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
        />
      </Head>
      <Layout
        seoTitle="Code réduction Incubateur Solopreneur 2026"
        seoDescription="Code réduction Incubateur Solopreneur de Flavie Prevot : 1 490 € HT au lieu de 2 400 €. Le tarif le plus bas du marché via le lien affilié officiel. 910 € d'économie sur 12 mois d'incubation avec 300+ solopreneurs, Sprints mensuels et lives-ateliers."
        ogImageTitle="Code Réduction Incubateur Solopreneur"
        ogImageKicker="Incubateur Solopreneur"
        ogImageSubline="1 490 € HT au lieu de 2 400 €"
        ogImageAlt="Code réduction Incubateur Solopreneur — 1 490 € HT au lieu de 2 400 €"
        locale="fr_FR"
        withHeader
        withFooter
        callToActionButton={{
          href: AFFILIATE_URL,
          isExternalLink: true,
          name: CTA_LABEL_SHORT,
        }}
      >
        <HeroSection />
        <CestQuoiSection />
        <ComparatifSection />
        <CommentCaMarcheSection />
        <CeQuiEstInclusSection />
        <ProchainSprintSection />
        <PourQuiSection />
        <PreuvesSection />
        <PourquoiCettePageSection />

        <Section id="faq">
          <Container size="sm">
            <div className="mb-12 text-center">
              <Text variant="h3" as="h2" className="mb-4 text-balance">
                FAQ — Code réduction Solopreneur
              </Text>
              <Text variant="inherit" tone="muted">
                Tout ce qu&apos;il faut savoir avant d&apos;activer ta remise.
              </Text>
            </div>
            <Faq faqs={faqs} title="" headingId="faq-cr-heading" />
          </Container>
        </Section>

        <CtaFinalSection />
      </Layout>
    </>
  );
}
