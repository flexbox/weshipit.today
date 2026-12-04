import { LinkButton } from '@weshipit/ui/button/link-button';
import { Card } from '@weshipit/ui/card/card';
import { Container } from '@weshipit/ui/container/container';
import { Prose } from '@weshipit/ui/prose/prose';
import { Section } from '@weshipit/ui/section/section';
import { Text } from '@weshipit/ui/text/text';
import type { Metadata } from 'next';
import Link from 'next/link';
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
  ogImageSubline: 'Depuis 2016 · 5 000 €/mois · sans engagement',
  ogImageTitle: 'Expert React Native en France',
  path: PATH,
  seoDescription:
    'David Leuliette et Matthys Ducroq, développeurs React Native seniors en France. On reprend ton app iOS et Android en production : 5 000 €/mois, sans engagement. Tarifs freelance, agence et CDI comparés.',
  seoTitle: 'Expert React Native en France : tarifs et équipe',
};

export const metadata: Metadata = buildMetadata(SEO);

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

const PRICING_ROWS = [
  {
    commitment: 'Mission au temps passé',
    mode: 'Développeur freelance',
    price: '200 à 590 €/jour (profils Malt, relevé de décembre 2026)',
    start: 'Selon sa disponibilité',
  },
  {
    commitment: 'Contrat de projet',
    mode: 'Agence au forfait',
    price: 'Devis au projet',
    start: 'Après la phase de cadrage',
  },
  {
    commitment: 'CDI',
    mode: 'Recrutement d’un senior',
    price: '60 000 à 90 000 €/an, plus les charges',
    start: '3 à 6 mois de recrutement et d’onboarding',
  },
  {
    commitment: 'Aucun : tu arrêtes quand tu veux',
    mode: 'weshipit.today',
    price: '5 000 €/mois, deux développeurs seniors',
    start: 'La première semaine',
  },
];

const FAQ_ITEMS = [
  {
    answer:
      'Ni l’un ni l’autre au sens classique. weshipit.today est un studio de deux développeurs React Native seniors, David Leuliette et Matthys Ducroq. Tu travailles directement avec eux, sans account manager ni junior, et tu paies un abonnement mensuel au lieu d’un taux journalier.',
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
      'Dès la première semaine, on identifie et on corrige les blocages les plus critiques. En un mois, ton pipeline de release est en place.',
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
  '@id': `${SITE_URL}/#matthys-ducroq`,
  '@type': 'Person',
  jobTitle: 'Développeur React Native',
  knowsAbout: ['React Native', 'Expo', 'iOS', 'Android'],
  name: 'Matthys Ducroq',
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
          'Développement, audit, tests, CI/CD et performance d’une app React Native. Sans engagement.',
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

export default function ExpertReactNativePage() {
  return (
    <PageShell
      withHeader
      withFooter
      callToActionButton={{
        href: linksApi.cal.ONBOARDING,
        isExternalLink: true,
        name: 'Prendre rendez-vous',
      }}
    >
      <LinkedInOgImage seo={SEO} />
      <JsonLd data={structuredData} />

      <Section spacing="hero" variant="plain">
        <Container size="md">
          <Text variant="eyebrow" as="p" className="mb-4">
            Experts React Native en France depuis 2016
          </Text>
          <Text variant="h1" as="h1" className="mb-6 text-balance">
            Expert React Native en France
          </Text>
          <Text variant="lead" tone="muted" className="mb-6">
            weshipit.today, c’est David Leuliette et Matthys Ducroq, deux
            développeurs React Native seniors basés en France. David développe
            des apps React Native depuis 2016. On reprend des applications iOS
            et Android déjà en production pour des startups et des scale-ups,
            pour 5 000 € par mois, sans engagement.
          </Text>
          <Text variant="small" tone="muted" className="mb-10">
            Mis à jour le <time dateTime={UPDATED_AT}>{UPDATED_AT_LABEL}</time>
          </Text>
          <div className="flex flex-col gap-4 sm:flex-row">
            <LinkButton
              href={linksApi.cal.ONBOARDING}
              isExternalLink
              variant="primary"
              size="xl"
            >
              Prendre rendez-vous
            </LinkButton>
            <LinkButton href="/audit-gratuit" variant="outline" size="xl">
              Auditer mon app gratuitement
            </LinkButton>
          </div>
        </Container>
      </Section>

      <Section>
        <Container size="md">
          <Prose>
            <h2>Qui sont nos experts React Native ?</h2>
            <p>
              <strong>David Leuliette</strong> travaille uniquement sur React
              Native depuis 2016. Il anime{' '}
              <Link href="/podcast">Le Cross Platform Show</Link>, le podcast
              francophone sur React Native, et a construit l’architecture de
              Mahalo Banking. Son site personnel :{' '}
              <a href="https://davidl.fr">davidl.fr</a>.
            </p>
            <p>
              <strong>Matthys Ducroq</strong> développe en React Native depuis
              2021 et travaille avec David depuis septembre 2021.
            </p>
            <p>
              Nos clients : {CUSTOMERS.join(', ')}. Tu travailles directement
              avec David et Matthys : pas d’account manager, pas de junior qui
              découvre React Native sur ton projet.
            </p>
          </Prose>
        </Container>
      </Section>

      <Section variant="tinted">
        <Container size="md">
          <Prose>
            <h2>Combien coûte un expert React Native en France ?</h2>
            <p>
              Un développeur React Native freelance coûte entre 200 et 590 € par
              jour sur Malt (relevé de décembre 2026). Un senior en CDI coûte 60
              000 à 90 000 € par an, plus les charges. weshipit.today coûte 5
              000 € par mois pour deux développeurs seniors, sans engagement.
            </p>
          </Prose>
          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <caption className="sr-only">
                Prix, délai et engagement de chaque façon de faire appel à un
                expert React Native
              </caption>
              <thead>
                <tr className="text-neutral-950 dark:text-neutral-100">
                  <th scope="col" className="py-3 pr-4 font-semibold">
                    Option
                  </th>
                  <th scope="col" className="py-3 pr-4 font-semibold">
                    Prix
                  </th>
                  <th scope="col" className="py-3 pr-4 font-semibold">
                    Premier impact
                  </th>
                  <th scope="col" className="py-3 font-semibold">
                    Engagement
                  </th>
                </tr>
              </thead>
              <tbody className="text-neutral-600 dark:text-neutral-400">
                {PRICING_ROWS.map((row) => (
                  <tr key={row.mode}>
                    <th
                      scope="row"
                      className="py-3 pr-4 font-medium text-neutral-950 dark:text-neutral-100"
                    >
                      {row.mode}
                    </th>
                    <td className="py-3 pr-4">{row.price}</td>
                    <td className="py-3 pr-4">{row.start}</td>
                    <td className="py-3">{row.commitment}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Container>
      </Section>

      <Section>
        <Container size="md">
          <Prose>
            <h2>Freelance, agence ou abonnement : que choisir ?</h2>
            <p>
              <strong>Un freelance</strong> convient pour renforcer une équipe
              sur une app en bonne santé, quand tu sais déjà quoi construire.
            </p>
            <p>
              <strong>Une agence au forfait</strong> convient pour créer une
              nouvelle app à partir d’un cahier des charges figé.
            </p>
            <p>
              <strong>Notre abonnement</strong> convient quand ton app est en
              production et ralentit : chaque feature prend plus de temps que la
              précédente, les bugs s’accumulent, les releases font peur. Tu as
              besoin de deux seniors qui diagnostiquent et corrigent, pas de
              plus de bras.
            </p>

            <h2>Ce qu’on fait sur une app React Native existante</h2>
            <ul>
              <li>
                <strong>Fondations</strong> : audit des dépendances et de
                l’architecture, suppression du code mort, mise à jour de React
                Native et d’Expo. <Link href="/audit">Notre audit complet</Link>{' '}
                (en anglais) dure 2 semaines.
              </li>
              <li>
                <strong>Migration vers Expo</strong> avec EAS Build et EAS
                Update : <Link href="/react-native-migration">le détail</Link>{' '}
                (en anglais).
              </li>
              <li>
                <strong>Tests de bout en bout</strong> avec Maestro sur tes
                parcours critiques :{' '}
                <Link href="/react-native-testing">l’offre de tests</Link> (en
                anglais).
              </li>
              <li>
                <strong>Observabilité et CI/CD</strong> : crash reports, suivi
                de performance, releases automatisées.
              </li>
              <li>
                <strong>Performance</strong> : FPS, temps de démarrage, taille
                du bundle, cache et mode hors ligne.
              </li>
            </ul>

            <h2>Un exemple : l’app de sunday</h2>
            <p>
              En 8 semaines, sans réécriture, David a fait passer le démarrage à
              froid de l’app React Native de sunday de 4,2 à 2,1 secondes, avec
              zéro crash en production sur 3 releases. La méthode : inventaire
              des composants dans Storybook, suppression du code mort et une
              couche de données typée.{' '}
              <Link href="/customers/sunday">Lire l’étude de cas</Link> (en
              anglais).
            </p>
          </Prose>

          <figure className="mt-12">
            <blockquote>
              <Text variant="quote" as="p">
                « Capacité d’adaptation à notre environnement de travail.
                Travailler avec des petites entreprises n’est pas toujours
                facile, mais David et Matthys ont su s’intégrer parfaitement à
                notre équipe. »
              </Text>
            </blockquote>
            <figcaption className="mt-4">
              <Text variant="small" tone="muted" as="span">
                Ludovic Borie, CTO de Karnott
              </Text>
            </figcaption>
          </figure>
        </Container>
      </Section>

      <Section variant="tinted">
        <Container size="md">
          <Prose>
            <h2>React Native ou Flutter ?</h2>
            <p>
              Si ton équipe fait déjà du React ou du TypeScript, choisis React
              Native : même langage, même écosystème npm, et{' '}
              <Link href="/react-native-glossary/expo">Expo</Link> gère le
              build, les mises à jour over-the-air et la publication sur les
              stores. Flutter impose d’apprendre Dart et un autre écosystème.
            </p>

            <h2>Le Cross Platform Show, notre podcast en français</h2>
            <p>
              David reçoit les équipes mobiles d’entreprises françaises pour
              parler de React Native en production. Parmi les épisodes :{' '}
              <Link href="/podcast/alan">Alan</Link>,{' '}
              <Link href="/podcast/doctolib">Doctolib</Link>,{' '}
              <Link href="/podcast/swan">Swan</Link> et{' '}
              <Link href="/podcast/cdiscount">Cdiscount</Link>.{' '}
              <Link href="/podcast">Tous les épisodes</Link>.
            </p>
          </Prose>
        </Container>
      </Section>

      <Section id="faq">
        <Container size="sm">
          <Prose>
            <h2>Questions fréquentes</h2>
            {FAQ_ITEMS.map(({ answer, question }) => (
              <div key={question}>
                <h3>{question}</h3>
                <p>{answer}</p>
              </div>
            ))}
          </Prose>
        </Container>
      </Section>

      <Section variant="plain">
        <Container size="md">
          <Card
            size="xl"
            variant="gradient-blue"
            className="flex flex-col items-center gap-6 text-center"
          >
            <Text as="h2" variant="h4" className="text-white">
              Ton app React Native ralentit ?
            </Text>
            <Text as="p" variant="p1" className="max-w-xl text-white">
              Prends rendez-vous avec David pour en parler, ou découvre{' '}
              <Link href="/bonjour" className="underline">
                notre offre en détail
              </Link>
              .
            </Text>
            <LinkButton
              href={linksApi.cal.ONBOARDING}
              isExternalLink
              variant="outline"
              size="xl"
            >
              Prendre rendez-vous
            </LinkButton>
          </Card>
        </Container>
      </Section>
    </PageShell>
  );
}
