import { Card, LinkButton, Prose, Text } from '@weshipit/ui';
import Head from 'next/head';
import Link from 'next/link';
import { Layout } from '../../components/layout';

const CANONICAL = 'https://weshipit.today/outils';

interface Tool {
  slug: string;
  name: string;
  promise: string;
  eyebrow: string;
}

/**
 * Chaque outil ajouté sous /outils vient s'inscrire ici.
 * Les outils en anglais vivent à la racine et ne sont pas listés.
 */
const TOOLS: Tool[] = [
  {
    eyebrow: '12 questions · 3 minutes',
    name: 'Score de préparation iPhone Duo',
    promise:
      "Rail vertical, fenêtre élastique, pli, socle technique : votre score sur 100 et l'effort d'adaptation en jours-dev, pour l'iPhone pliable sorti en octobre 2026.",
    slug: 'score-iphone-duo',
  },
];

export default function Outils() {
  return (
    <>
      <Head>
        <link rel="alternate" hrefLang="fr" href={CANONICAL} />
        <link rel="alternate" hrefLang="x-default" href={CANONICAL} />
      </Head>
      <Layout
        seoTitle="Outils React Native gratuits pour équipes mobile"
        seoDescription="Diagnostics et calculateurs gratuits pour équipes React Native : préparation aux nouveaux formats, dette de version, effort d'adaptation. Résultat immédiat, sans email."
        ogImageTitle="Outils React Native"
        ogImageKicker="Gratuit"
        ogImageSubline="Diagnostics et calculateurs pour équipes mobile"
        locale="fr_FR"
        withHeader
        withFooter
        withContainer
      >
        <div className="mt-12 max-w-3xl">
          <Text
            as="p"
            variant="c2"
            className="uppercase tracking-wide text-blue-600 dark:text-blue-400"
          >
            Outils gratuits
          </Text>
          <Text as="h1" variant="h2" className="mt-2">
            Des diagnostics React Native qui calculent vraiment quelque chose
          </Text>
          <Text
            as="p"
            variant="p1"
            className="mt-6 text-slate-600 dark:text-slate-300"
          >
            Chaque outil part de votre situation, pas d’une moyenne de marché.
            Vous répondez en quelques minutes, le résultat s’affiche
            immédiatement et sans email. Nous les utilisons en interne avant
            chaque audit de codebase.
          </Text>
        </div>

        <div className="mt-16 grid gap-6 lg:grid-cols-2">
          {TOOLS.map((tool) => (
            <Card key={tool.slug} size="lg" className="flex flex-col">
              <Text
                as="p"
                variant="c2"
                className="uppercase tracking-wide text-slate-500 dark:text-slate-400"
              >
                {tool.eyebrow}
              </Text>
              <Text as="h2" variant="h5" className="mt-3">
                {tool.name}
              </Text>
              <Text
                as="p"
                variant="p2"
                className="mt-4 grow text-slate-600 dark:text-slate-300"
              >
                {tool.promise}
              </Text>
              <div className="mt-8">
                <LinkButton
                  href={`/outils/${tool.slug}`}
                  variant="primary"
                  size="xl"
                >
                  Lancer le diagnostic
                </LinkButton>
              </div>
            </Card>
          ))}
        </div>

        <div className="mt-24 mb-24 grid gap-8 lg:grid-cols-2">
          <Prose>
            <h2>Pourquoi ces outils sont gratuits</h2>
            <p>
              Parce qu’ils ne remplacent pas le travail. Un diagnostic en douze
              questions vous dit où regarder et combien ça pèse ; il ne lit pas
              votre code. Si le résultat vous inquiète, la suite logique est un
              audit de codebase — et si tout est vert, vous avez gagné une
              réunion.
            </p>
          </Prose>
          <Prose>
            <h2>Autres ressources</h2>
            <p>
              Au-delà des diagnostics, le site héberge un{' '}
              <Link href="/react-native-glossary">glossaire React Native</Link>,
              un <Link href="/react-native-tools">annuaire d’outils</Link>, une
              sélection de{' '}
              <Link href="/react-native-starters">starters</Link> et la liste
              des{' '}
              <Link href="/french-react-native-apps">
                apps françaises en React Native
              </Link>
              .
            </p>
          </Prose>
        </div>
      </Layout>
    </>
  );
}
