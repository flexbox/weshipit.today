import { Card, LinkButton, Prose, Text } from '@weshipit/ui';
import Head from 'next/head';
import Link from 'next/link';
import { Layout } from '../../components/layout';
import { IphoneDuoReadiness } from '../../components/iphone-duo-readiness';

const CANONICAL = 'https://weshipit.today/outils/score-iphone-duo';

const FAQ_ITEMS = [
  {
    answer:
      "Trois choses. iOS 27 déplace la barre de statut, la tab bar et la toolbar dans un rail vertical sur un bord de l'écran ouvert, qui réclame un inset de 84 pt à gauche ou à droite. La taille de la fenêtre devient variable : elle change quand l'appareil se plie, et tombe à 469 pt de large dans la fenêtre gauche en Split View. Enfin le pli est une zone réservée, distincte des safe areas, où rien d'important ne doit être lu ni touché.",
    question: "Qu'est-ce que l'iPhone Duo change pour une app React Native ?",
  },
  {
    answer:
      "Pas pour que l'app fonctionne, mais pour l'adapter proprement. React Native 0.88 ajoute le support de SceneDelegate, exigé par le cycle de vie UIScene du SDK iOS 27. Expo SDK 58 apporte les API dédiées : expo-hinge pour l'angle de la charnière, useVerticalBarEdgeIOS() dans expo-status-bar pour l'état du rail, et ArrangementView dans @expo/ui/swift-ui pour les mises en page à deux volets. Sans Expo, chacune de ces API se recode côté natif.",
    question: 'Faut-il passer en React Native 0.88 et Expo SDK 58 ?',
  },
  {
    answer:
      "Xcode 27.1 est livré avec le runtime du simulateur iOS 27.1 et le simulateur iPhone Duo. Dans Xcode 27, Device Hub remplace Simulator.app. Attention aux limites du simulateur : StandBy n'y est pas disponible, et la plupart des extensions d'app non plus. Les poses de charnière se testent avec useHinge(), qui renvoie closed, partiallyOpen, fullyOpen ou unknown.",
    question: "Comment tester son app sur iPhone Duo sans l'appareil ?",
  },
  {
    answer:
      "L'app continue de se lancer : rien ne casse au build. Ce qui se dégrade est visible à l'œil nu sur l'écran ouvert — un design de téléphone étiré, du contenu passé sous le rail, un bouton flottant inatteignable, un formulaire à cheval sur le pli. Et sur iOS 27, un verrouillage d'orientation n'est plus qu'une préférence : lockAsync peut être refusé et requireFullScreen ne vous exclut plus du redimensionnement.",
    question: "Que se passe-t-il si on ne fait rien ?",
  },
];

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ_ITEMS.map(({ answer, question }) => ({
    '@type': 'Question',
    acceptedAnswer: {
      '@type': 'Answer',
      text: answer,
    },
    name: question,
  })),
};

export default function ScoreIphoneDuo() {
  return (
    <>
      <Head>
        <link rel="alternate" hrefLang="fr" href={CANONICAL} />
        <link rel="alternate" hrefLang="x-default" href={CANONICAL} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      </Head>
      <Layout
        seoTitle="Score de préparation iPhone Duo : testez votre app React Native"
        seoDescription="12 questions pour savoir si votre app React Native est prête pour l'iPhone Duo : rail vertical, fenêtre élastique, pli, socle technique. Score sur 100 et effort en jours-dev, immédiat et sans email."
        ogImageTitle="Prêt pour l'iPhone Duo ?"
        ogImageKicker="Outil gratuit"
        ogImageSubline="Score de préparation en 3 minutes"
        locale="fr_FR"
        withHeader
        withFooter
        withContainer
      >
        <div className="mt-12">
          <IphoneDuoReadiness headingAs="h1" />
        </div>

        <div className="mt-24 grid gap-8 lg:grid-cols-2">
          <Prose>
            <h2>Pourquoi maintenant</h2>
            <p>
              L’iPhone Duo, premier iPhone pliable d’Apple, est sorti le 23
              octobre 2026. Quatre jours plus tôt, React Native 0.88 ajoutait le
              support de <code>SceneDelegate</code> exigé par le cycle de vie{' '}
              <code>UIScene</code> du SDK iOS 27, et Expo SDK 58 sortait avec
              les API charnière, rail et zones réservées d’iOS 27.1.
            </p>
            <p>
              L’écosystème a suivi en quelques jours : react-native-screens 4.30
              et Radon 1.20 ont ajouté le support de l’appareil et de son
              simulateur, React Navigation 8 l’onglet « prominent » d’iOS 27.
              Autrement dit, les outils sont là, et l’arbitrage n’est plus
              technique mais calendaire : combien d’écrans adapter, et dans quel
              sprint.
            </p>
            <p>
              Un pliable ne casse pas un build. Il expose un design calé sur une
              largeur de téléphone unique — et cela se voit dès la première
              capture d’écran postée par un utilisateur.
            </p>
          </Prose>
          <Prose>
            <h2>Comment le score est calculé</h2>
            <p>
              Vous partez de 100 points et chaque réponse en retire. Les quatre
              zones de risque pèsent, ensemble, exactement 100 points :
            </p>
            <ul>
              <li>
                <strong>Rail vertical — 30 points</strong> : safe areas
                horizontales, éléments positionnés en absolu, nature de la barre
                d’onglets
              </li>
              <li>
                <strong>Fenêtre élastique — 28 points</strong> : lecture de la
                largeur, largeurs fixes, recette en fenêtre étroite
              </li>
              <li>
                <strong>Le pli — 22 points</strong> : contenu centré,
                carrousels, affichage à deux volets
              </li>
              <li>
                <strong>Socle technique — 20 points</strong> : version React
                Native, socle Expo, verrouillage d’orientation
              </li>
            </ul>
            <p>
              L’effort est calculé à part. Chaque réponse porte son propre coût :
              un coût fixe pour les chantiers ponctuels (barre d’onglets,
              montée de version, recette), ou un coût proportionnel à votre
              nombre d’écrans pour les passes de layout — par exemple 0,12
              jour-dev par écran si vos marges horizontales sont en dur. On
              ajoute 15 % de recette, puis on divise par votre nombre de
              développeurs à raison de 3,5 jours-dev productifs par semaine.
            </p>
            <p>
              Le passage à un affichage à deux volets est chiffré séparément :
              c’est un investissement optionnel, pas un correctif.
            </p>
            <p>
              Pour un état des lieux plus large, passez notre{' '}
              <Link href="/audit-gratuit">audit React Native gratuit</Link> en
              32 questions, ou écoutez les architectures décortiquées dans le{' '}
              <Link href="/podcast">podcast React Native</Link>.
            </p>
          </Prose>
        </div>

        <div className="mt-24 mb-12">
          <Prose>
            <h2>Questions fréquentes</h2>
          </Prose>
          <dl className="mt-6 divide-y divide-gray-200 dark:divide-gray-800">
            {FAQ_ITEMS.map(({ answer, question }) => (
              <div key={question} className="py-6">
                <dt className="text-balance text-base font-semibold text-gray-900 dark:text-gray-100">
                  {question}
                </dt>
                <dd className="mt-2 text-pretty text-base text-gray-600 dark:text-gray-400">
                  {answer}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mx-auto mb-24 max-w-4xl">
          <Card
            size="xl"
            className="flex flex-col items-center justify-center gap-6 text-center"
            variant="gradient-blue"
          >
            <Text as="h2" variant="h4" className="text-white">
              Un pliable de plus, et après ?
            </Text>
            <Text as="p" variant="p1" className="max-w-xl text-white">
              Nous auditons votre codebase React Native en deux semaines :
              temps de build, dette de version, taux de crash, cadence de
              release, et un backlog priorisé qui inclut l’adaptation aux
              nouveaux formats.
            </Text>
            <LinkButton href="/audit" variant="outline" size="xl">
              Découvrir l’audit complet
            </LinkButton>
          </Card>
        </div>
      </Layout>
    </>
  );
}
