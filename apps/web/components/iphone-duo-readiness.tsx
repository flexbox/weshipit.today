import { Button, Card, FadeIn, FadeInStagger, LinkButton, Text } from '@weshipit/ui';
import { ArrowPathIcon, ArrowRightIcon } from '@heroicons/react/20/solid';
import clsx from 'clsx';
import { useMemo, useState } from 'react';

const AIRTABLE_FORM = 'https://airtable.com/shryVoJ3nzyeq2P4s';
const CAL_LINK = 'https://cal.com/davidl/weshipit-onboarding';

/** Fourchette de taux journalier utilisée pour chiffrer l'effort. */
const DAY_RATE_LOW = 550;
const DAY_RATE_HIGH = 750;
/** Jours-dev réellement productifs par semaine et par développeur. */
const DEV_DAYS_PER_WEEK = 3.5;
/** Part de recette ajoutée au total : simulateur Duo, poses de charnière, Split View. */
const QA_RATIO = 0.15;

type ZoneKey = 'rail' | 'fenetre' | 'pli' | 'socle';

interface Zone {
  key: ZoneKey;
  label: string;
  weight: number;
  summary: string;
}

/** Les poids des 4 zones totalisent 100 points. */
const ZONES: Zone[] = [
  {
    key: 'rail',
    label: 'Rail vertical',
    summary:
      "iOS 27 déplace barre de statut, tab bar et toolbar dans un rail vertical sur un bord de l'écran ouvert, qui réclame un inset de 84 pt à gauche ou à droite.",
    weight: 30,
  },
  {
    key: 'fenetre',
    label: 'Fenêtre élastique',
    summary:
      "La taille de fenêtre change quand l'appareil se plie et en Split View, où la fenêtre de gauche ne fait que 469 pt de large.",
    weight: 28,
  },
  {
    key: 'pli',
    label: 'Le pli',
    summary:
      "Le pli est une zone réservée, distincte des safe areas : rien d'important à lire ou à toucher ne doit s'y trouver.",
    weight: 22,
  },
  {
    key: 'socle',
    label: 'Socle technique',
    summary:
      'Les API charnière, rail et zones réservées arrivent avec iOS 27.1, React Native 0.88 et Expo SDK 58.',
    weight: 20,
  },
];

interface Option {
  label: string;
  /** Points perdus sur les 100 du score. */
  penalty: number;
  /** Jours-dev de correction. `screens` = nombre d'écrans déclarés. */
  days: (screens: number) => number;
}

interface Question {
  id: string;
  text: string;
  help: string;
  zone: ZoneKey;
  options: Option[];
}

const QUESTIONS: Question[] = [
  {
    help: "Le rail mange 84 pt sur un bord. Sans inset horizontal, votre contenu passe dessous.",
    id: 'safe-areas',
    options: [
      {
        days: () => 0,
        label: 'Oui, nous lisons les insets gauche et droite',
        penalty: 0,
      },
      {
        days: (screens) => screens * 0.05,
        label: 'Partiellement : seulement en haut et en bas',
        penalty: 6,
      },
      {
        days: (screens) => screens * 0.12,
        label: 'Non, nos marges horizontales sont en dur',
        penalty: 12,
      },
    ],
    text: 'Vos écrans appliquent-ils les safe areas horizontales ?',
    zone: 'rail',
  },
  {
    help: "Un bouton flottant en `right: 16` atterrit sous le rail. Il lui faut `insets.right + 16`.",
    id: 'flottants',
    options: [
      {
        days: () => 0,
        label: 'Aucun, ou tous positionnés via les insets',
        penalty: 0,
      },
      {
        days: () => 1,
        label: 'Quelques-uns, avec des valeurs en dur',
        penalty: 5,
      },
      {
        days: () => 2,
        label: 'Boutons flottants, toasts et snackbars tous en dur',
        penalty: 9,
      },
    ],
    text: 'Avez-vous des éléments positionnés en absolu sur les bords ?',
    zone: 'rail',
  },
  {
    help: "Une barre d'onglets native bascule seule en rail ou en sidebar. Une barre JS maison s'affiche en mode compatibilité minimale.",
    id: 'tab-bar',
    options: [
      {
        days: () => 0,
        label: 'Barre native (NativeTabs, React Navigation 8)',
        penalty: 0,
      },
      {
        days: () => 2.5,
        label: 'Drawer ou navigation maison',
        penalty: 6,
      },
      {
        days: () => 3,
        label: "Barre d'onglets JS entièrement personnalisée",
        penalty: 9,
      },
    ],
    text: 'Comment votre navigation principale est-elle construite ?',
    zone: 'rail',
  },
  {
    help: "Une largeur lue une fois au chargement du module est périmée dès que la fenêtre grandit.",
    id: 'dimensions',
    options: [
      {
        days: () => 0,
        label: 'useWindowDimensions, lu au rendu',
        penalty: 0,
      },
      {
        days: (screens) => screens * 0.04,
        label: 'Un mélange des deux selon les écrans',
        penalty: 5,
      },
      {
        days: (screens) => screens * 0.1,
        label: 'Dimensions.get(), mis en cache au démarrage',
        penalty: 10,
      },
    ],
    text: 'Comment lisez-vous la largeur de la fenêtre ?',
    zone: 'fenetre',
  },
  {
    help: "L'écran ouvert ne doit pas afficher un design de téléphone étiré, mais laisser le layout s'élargir.",
    id: 'largeurs',
    options: [
      {
        days: () => 0,
        label: 'Layout fluide : flex et pourcentages',
        penalty: 0,
      },
      {
        days: (screens) => screens * 0.06,
        label: 'Quelques largeurs fixes isolées',
        penalty: 5,
      },
      {
        days: (screens) => screens * 0.15,
        label: "Design calé sur une largeur de téléphone unique",
        penalty: 10,
      },
    ],
    text: 'Votre design tolère-t-il une largeur variable ?',
    zone: 'fenetre',
  },
  {
    help: "En Split View, la fenêtre de gauche fait 469 pt. Votre app doit rester utilisable à cette largeur.",
    id: 'split-view',
    options: [
      {
        days: () => 0,
        label: 'Oui, en Split View et sur tablette',
        penalty: 0,
      },
      {
        days: () => 1,
        label: 'Sur tablette uniquement',
        penalty: 4,
      },
      {
        days: () => 2,
        label: 'Jamais testé sous 400 pt de large',
        penalty: 8,
      },
    ],
    text: 'Avez-vous déjà testé votre app en fenêtre étroite ?',
    zone: 'fenetre',
  },
  {
    help: "Sur un écran qui s'ouvre comme un livre, le centre horizontal, c'est le pli.",
    id: 'centre',
    options: [
      {
        days: () => 0,
        label: 'Non : nos écrans sont des listes pleine largeur',
        penalty: 0,
      },
      {
        days: (screens) => screens * 0.04,
        label: 'Quelques écrans avec un CTA ou un champ centré',
        penalty: 5,
      },
      {
        days: (screens) => screens * 0.08,
        label: 'Oui : formulaires, lecteurs et CTA centrés partout',
        penalty: 9,
      },
    ],
    text: 'Du contenu critique est-il centré horizontalement ?',
    zone: 'pli',
  },
  {
    help: "Un carrousel pleine largeur dans un ScrollView a besoin de son propre padding horizontal de fin.",
    id: 'carrousels',
    options: [
      {
        days: () => 0,
        label: 'Aucun carrousel horizontal',
        penalty: 0,
      },
      {
        days: () => 1,
        label: 'Un ou deux carrousels secondaires',
        penalty: 3,
      },
      {
        days: () => 2,
        label: 'Carrousels et rangées pleine largeur en page principale',
        penalty: 6,
      },
    ],
    text: 'Utilisez-vous des carrousels ou des rangées pleine largeur ?',
    zone: 'pli',
  },
  {
    help: "Sur un grand écran ouvert, une navigation liste puis détail laisse la moitié de la surface vide.",
    id: 'deux-volets',
    options: [
      {
        days: () => 0,
        label: 'Oui, une vue maître-détail adaptative existe déjà',
        penalty: 0,
      },
      {
        days: () => 0,
        label: "Pas de schéma liste/détail dans l'app",
        penalty: 3,
      },
      {
        days: () => 0,
        label: 'Liste puis détail en navigation empilée',
        penalty: 7,
      },
    ],
    text: 'Votre app exploite-t-elle un affichage à deux volets ?',
    zone: 'pli',
  },
  {
    help: "Le support de SceneDelegate, exigé par le SDK iOS 27, arrive dans React Native 0.88.",
    id: 'version-rn',
    options: [
      {
        days: () => 0,
        label: '0.88 ou plus récente',
        penalty: 0,
      },
      {
        days: () => 5,
        label: '0.86 ou 0.87',
        penalty: 4,
      },
      {
        days: () => 12,
        label: '0.85 ou antérieure',
        penalty: 8,
      },
    ],
    text: 'Sur quelle version de React Native tournez-vous ?',
    zone: 'socle',
  },
  {
    help: "expo-hinge, ArrangementView et useVerticalBarEdgeIOS arrivent avec le SDK 58. Sans Expo, il faut les équivalents natifs.",
    id: 'expo',
    options: [
      {
        days: () => 0,
        label: 'Expo SDK 58',
        penalty: 0,
      },
      {
        days: () => 3,
        label: 'React Native nu, sans Expo',
        penalty: 6,
      },
      {
        days: () => 4,
        label: 'Expo SDK 56 ou 57',
        penalty: 3,
      },
    ],
    text: 'Quel socle Expo utilisez-vous ?',
    zone: 'socle',
  },
  {
    help: "Sur iOS 27, un verrouillage d'orientation n'est plus qu'une préférence : lockAsync peut être refusé et requireFullScreen ne vous exclut plus.",
    id: 'orientation',
    options: [
      {
        days: () => 0,
        label: "Aucun verrouillage d'orientation",
        penalty: 0,
      },
      {
        days: () => 1,
        label: 'Portrait verrouillé sur quelques écrans',
        penalty: 3,
      },
      {
        days: () => 2,
        label: 'App verrouillée en portrait, avec requireFullScreen',
        penalty: 6,
      },
    ],
    text: "Verrouillez-vous l'orientation de l'app ?",
    zone: 'socle',
  },
];

interface Action {
  title: string;
  detail: string;
}

/** Correctif recommandé pour la pire réponse de chaque question, avec le nom d'API exact. */
const ACTIONS: Record<string, Action> = {
  carrousels: {
    detail:
      "Déplacez le padding horizontal sur le contenu du carrousel, pas sur le ScrollView, pour que la dernière carte ne finisse pas sous le rail.",
    title: 'Repadder les carrousels par leur contenu',
  },
  centre: {
    detail:
      "Lisez les zones réservées avec useReservedRegions() de react-native-reserved-regions, ou laissez <ArrangementView> placer vos deux volets de part et d'autre du pli.",
    title: 'Sortir le contenu critique du pli',
  },
  'deux-volets': {
    detail:
      "Passez votre schéma liste/détail en <ArrangementView> d'@expo/ui/swift-ui avec arrangementViewStyle('split'), ou en <SplitView> d'Expo Router, expérimental en SDK 58.",
    title: 'Ouvrir un affichage à deux volets',
  },
  dimensions: {
    detail:
      'Remplacez les Dimensions.get() mis en cache par useWindowDimensions, lu au rendu, ou laissez flex décider. Une valeur mise en cache est périmée dès que la fenêtre grandit.',
    title: 'Passer à useWindowDimensions',
  },
  expo: {
    detail:
      "Le SDK 58 apporte expo-hinge (getHinge, addHingeListener), <ArrangementView> et useVerticalBarEdgeIOS() d'expo-status-bar. Sans lui, chaque API se recode côté natif.",
    title: 'Monter sur Expo SDK 58',
  },
  flottants: {
    detail:
      "Repositionnez boutons flottants, toasts et snackbars sur insets.right + 16 au lieu de right: 16, et lisez left comme right pour tenir le RTL.",
    title: 'Décaler les éléments flottants des insets',
  },
  largeurs: {
    detail:
      "Laissez le layout s'élargir au lieu de changer de design : flex et pourcentages plutôt que largeurs en points, en vérifiant chaque écran à la largeur ouverte.",
    title: 'Rendre le layout fluide',
  },
  orientation: {
    detail:
      "Vous pouvez garder une préférence portrait, mais votre layout doit remplir l'écran à chaque pose. Testez l'app dépliée sans compter sur le verrou.",
    title: "Traiter l'orientation comme une préférence",
  },
  'safe-areas': {
    detail:
      "Enveloppez vos écrans dans SafeAreaView de react-native-safe-area-context avec edges={['left', 'right']}, et lisez l'état du rail avec useVerticalBarEdgeIOS().",
    title: 'Appliquer les safe areas horizontales',
  },
  'split-view': {
    detail:
      'Ajoutez une passe de recette à 469 pt de large, la taille de la fenêtre de gauche en Split View, avec le simulateur iPhone Duo de Xcode 27.1.',
    title: 'Recetter en fenêtre étroite',
  },
  'tab-bar': {
    detail:
      "Passez sur une barre native : NativeTabs accepte preferredPlacement 'sidebar', 'tabBar' ou 'automatic' et bascule seule en rail. Une TabList JS en position rail n'est pas supportée.",
    title: 'Adopter une barre d’onglets native',
  },
  'version-rn': {
    detail:
      'React Native 0.88 ajoute le support de SceneDelegate, exigé par le cycle de vie UIScene du SDK iOS 27, sans changement cassant visible.',
    title: 'Monter en React Native 0.88',
  },
};

interface Verdict {
  text: string;
  tone: string;
  label: string;
}

function getVerdict(score: number): Verdict {
  if (score >= 80) {
    return {
      label: 'Prête à s’ouvrir',
      text: "Votre layout encaisse déjà le rail et la fenêtre élastique. Il reste une passe de recette sur le simulateur iPhone Duo et, surtout, l'occasion d'exploiter la surface gagnée avant vos concurrents.",
      tone: 'text-green-600 dark:text-green-400',
    };
  }
  if (score >= 50) {
    return {
      label: 'Adaptable en un sprint',
      text: "Rien de structurel à refaire : des insets, des largeurs et une recette. C'est le scénario le plus courant, et le moins coûteux si vous le traitez avant que les retours utilisateurs n'arrivent.",
      tone: 'text-blue-600 dark:text-blue-400',
    };
  }
  return {
    label: 'Refonte de layout à planifier',
    text: "Votre app est calée sur une largeur de téléphone unique. Sur un écran ouvert elle s'affichera étirée, avec du contenu sous le rail ou dans le pli. À traiter comme un chantier, pas comme un correctif.",
    tone: 'text-amber-600 dark:text-amber-400',
  };
}

interface IphoneDuoReadinessProps {
  headingAs?: 'h1' | 'h2';
}

export function IphoneDuoReadiness({
  headingAs = 'h2',
}: IphoneDuoReadinessProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [screens, setScreens] = useState(25);
  const [devs, setDevs] = useState(2);
  const [showResults, setShowResults] = useState(false);

  const answeredCount = Object.keys(answers).length;
  const isComplete = answeredCount === QUESTIONS.length;

  const result = useMemo(() => {
    let penalty = 0;
    let fixDays = 0;
    const zonePenalty: Record<ZoneKey, number> = {
      fenetre: 0,
      pli: 0,
      rail: 0,
      socle: 0,
    };

    for (const question of QUESTIONS) {
      const index = answers[question.id];
      if (index === undefined) {
        continue;
      }
      const option = question.options[index];
      penalty += option.penalty;
      zonePenalty[question.zone] += option.penalty;
      fixDays += option.days(screens);
    }

    const score = Math.max(0, Math.round(100 - penalty));
    const qaDays = fixDays * QA_RATIO;
    const totalDays = Math.ceil(fixDays + qaDays);
    const weeks = totalDays / Math.max(1, devs) / DEV_DAYS_PER_WEEK;

    // Le passage à deux volets est un investissement optionnel, pas un correctif.
    const twoPaneIndex = answers['deux-volets'];
    const twoPaneDays =
      twoPaneIndex === undefined || twoPaneIndex === 0
        ? 0
        : Math.ceil(4 + screens * 0.25);

    const topActions = QUESTIONS.filter((question) => {
      const index = answers[question.id];
      return index !== undefined && question.options[index].penalty > 0;
    })
      .sort(
        (a, b) =>
          b.options[answers[b.id]].penalty - a.options[answers[a.id]].penalty,
      )
      .slice(0, 3);

    return {
      qaDays,
      score,
      topActions,
      totalDays,
      twoPaneDays,
      weeks,
      zonePenalty,
    };
  }, [answers, devs, screens]);

  const verdict = getVerdict(result.score);

  const handleReset = () => {
    setAnswers({});
    setShowResults(false);
  };

  const reportLink = `${AIRTABLE_FORM}?prefill_Email=&prefill_Notes=${encodeURIComponent(
    `Score de préparation iPhone Duo : ${result.score}/100 — ${result.totalDays} jours-dev estimés sur ${screens} écrans et ${devs} dev(s) mobile.`,
  )}`;

  if (showResults) {
    return (
      <section aria-labelledby="duo-result-title">
        <Button variant="outline" size="lg" onClick={handleReset}>
          <ArrowPathIcon className="-ml-0.5 mr-2 size-4" aria-hidden="true" />
          Refaire le diagnostic
        </Button>

        <FadeInStagger faster>
          <FadeIn>
            <Card size="lg" className="mt-6">
              <div className="flex flex-col items-center gap-8 text-center md:flex-row md:text-left">
                <Text
                  as="p"
                  variant="h2"
                  className={clsx('whitespace-nowrap', verdict.tone)}
                >
                  {result.score}
                  <span className="text-2xl text-slate-400">/100</span>
                </Text>
                <div>
                  <Text
                    as="h3"
                    variant="c2"
                    className={clsx('uppercase tracking-wide', verdict.tone)}
                    id="duo-result-title"
                  >
                    {verdict.label}
                  </Text>
                  <Text
                    as="p"
                    variant="p2"
                    className="mt-2 text-slate-600 dark:text-slate-300"
                  >
                    {verdict.text}
                  </Text>
                </div>
              </div>
            </Card>
          </FadeIn>

          <FadeIn>
            <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {ZONES.map((zone) => {
                const lost = result.zonePenalty[zone.key];
                const pct = Math.round(
                  ((zone.weight - lost) / zone.weight) * 100,
                );
                return (
                  <Card key={zone.key} size="md">
                    <Text
                      as="p"
                      variant="c2"
                      className="uppercase tracking-wide text-slate-500 dark:text-slate-400"
                    >
                      {zone.label}
                    </Text>
                    <Text
                      as="p"
                      variant="h5"
                      className="mt-2 text-blue-600 dark:text-blue-400"
                    >
                      {pct}%
                    </Text>
                    <div className="mt-3 h-1 rounded-full bg-slate-200 dark:bg-slate-700">
                      <div
                        className={clsx(
                          'h-1 rounded-full',
                          pct >= 80 && 'bg-green-500',
                          pct >= 50 && pct < 80 && 'bg-blue-500',
                          pct < 50 && 'bg-amber-500',
                        )}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <Text
                      as="p"
                      variant="c2"
                      className="mt-3 text-xs text-slate-500 dark:text-slate-400"
                    >
                      {lost} point{lost > 1 ? 's' : ''} perdu
                      {lost > 1 ? 's' : ''} sur {zone.weight}
                    </Text>
                  </Card>
                );
              })}
            </div>
          </FadeIn>

          <FadeIn>
            <Card size="lg" className="mt-6" variant="gradient-purple">
              <Text as="h3" variant="h5">
                Effort estimé
              </Text>
              <div className="mt-6 grid gap-8 sm:grid-cols-3">
                <div>
                  <Text
                    as="p"
                    variant="h3"
                    className="text-blue-600 dark:text-blue-400"
                  >
                    {result.totalDays}
                  </Text>
                  <Text
                    as="p"
                    variant="c2"
                    className="mt-1 text-slate-600 dark:text-slate-300"
                  >
                    jours-dev de correctifs, recette comprise
                  </Text>
                </div>
                <div>
                  <Text
                    as="p"
                    variant="h3"
                    className="text-blue-600 dark:text-blue-400"
                  >
                    {result.weeks < 1
                      ? '< 1'
                      : result.weeks.toFixed(result.weeks < 10 ? 1 : 0)}
                  </Text>
                  <Text
                    as="p"
                    variant="c2"
                    className="mt-1 text-slate-600 dark:text-slate-300"
                  >
                    semaines avec {devs} dev{devs > 1 ? 's' : ''} mobile
                  </Text>
                </div>
                <div>
                  <Text
                    as="p"
                    variant="h3"
                    className="text-blue-600 dark:text-blue-400"
                  >
                    {(result.totalDays * DAY_RATE_LOW).toLocaleString('fr-FR')}
                    <span className="text-base text-slate-500">
                      {' '}
                      à{' '}
                      {(result.totalDays * DAY_RATE_HIGH).toLocaleString(
                        'fr-FR',
                      )}{' '}
                      €
                    </span>
                  </Text>
                  <Text
                    as="p"
                    variant="c2"
                    className="mt-1 text-slate-600 dark:text-slate-300"
                  >
                    en prestation, à {DAY_RATE_LOW} à {DAY_RATE_HIGH} € le jour
                  </Text>
                </div>
              </div>
              {result.twoPaneDays > 0 && (
                <Text
                  as="p"
                  variant="c1"
                  className="mt-8 border-t border-slate-300/60 pt-6 text-slate-700 dark:border-slate-700 dark:text-slate-300"
                >
                  À part, en investissement optionnel :{' '}
                  <strong>
                    environ {result.twoPaneDays} jours-dev
                  </strong>{' '}
                  pour passer votre schéma liste/détail en affichage à deux
                  volets, et occuper la surface gagnée au lieu de l’étirer.
                </Text>
              )}
            </Card>
          </FadeIn>

          {result.topActions.length > 0 && (
            <FadeIn>
              <div className="mt-8">
                <Text as="h3" variant="h5">
                  Vos trois chantiers prioritaires
                </Text>
                <ol className="mt-6 space-y-4">
                  {result.topActions.map((question, index) => {
                    const action = ACTIONS[question.id];
                    return (
                      <li key={question.id}>
                        <Card size="md">
                          <div className="flex gap-4">
                            <span
                              aria-hidden="true"
                              className="font-mono text-sm font-bold text-blue-600 dark:text-blue-400"
                            >
                              0{index + 1}
                            </span>
                            <div>
                              <Text as="h4" variant="h6">
                                {action.title}
                              </Text>
                              <Text
                                as="p"
                                variant="p2"
                                className="mt-2 text-slate-600 dark:text-slate-300"
                              >
                                {action.detail}
                              </Text>
                            </div>
                          </div>
                        </Card>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </FadeIn>
          )}

          <FadeIn>
            <Card size="lg" className="mt-8 grid gap-10 md:grid-cols-2">
              <div>
                <Text
                  as="p"
                  variant="c2"
                  className="uppercase tracking-wide text-green-600 dark:text-green-400"
                >
                  Rapport détaillé
                </Text>
                <Text as="h3" variant="h4" className="mt-3">
                  Recevoir le plan d’adaptation complet
                </Text>
                <Text
                  as="p"
                  variant="p2"
                  className="mt-4 text-slate-600 dark:text-slate-300"
                >
                  Votre score est déjà affiché. L’email sert uniquement à
                  recevoir la version longue : vos douze réponses transformées
                  en plan d’adaptation ordonné.
                </Text>
                <ul className="mt-6 space-y-3">
                  {[
                    'Le correctif exact pour chacune de vos réponses, avec le nom d’API',
                    'La checklist de recette sur le simulateur iPhone Duo de Xcode 27.1',
                    'Les écrans à traiter en premier selon votre nombre d’écrans',
                  ].map((bullet) => (
                    <li
                      key={bullet}
                      className="flex gap-3 text-sm text-slate-600 dark:text-slate-300"
                    >
                      <span
                        aria-hidden="true"
                        className="text-blue-600 dark:text-blue-400"
                      >
                        →
                      </span>
                      {bullet}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col justify-center gap-4">
                <LinkButton
                  href={reportLink}
                  variant="primary"
                  size="xl"
                  isExternalLink
                  withExternalLinkIcon
                  className="justify-center"
                >
                  Recevoir mon plan d’adaptation
                </LinkButton>
                <Text
                  as="p"
                  variant="c2"
                  className="text-slate-400 dark:text-slate-500"
                >
                  Un email, zéro spam. Désinscription possible à tout moment.
                </Text>
              </div>
            </Card>
          </FadeIn>

          <FadeIn>
            <Card
              size="lg"
              className="mt-8 flex flex-col items-center gap-6 text-center"
              variant="gradient-blue"
            >
              <Text as="h3" variant="h4" className="text-white">
                Vous préférez qu’on le fasse avec vous ?
              </Text>
              <Text as="p" variant="p2" className="max-w-xl text-white">
                Trente minutes pour passer vos écrans en revue et décider ce qui
                part dans le prochain sprint.
              </Text>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <LinkButton
                  href={CAL_LINK}
                  variant="outline"
                  size="xl"
                  isExternalLink
                >
                  Réserver un créneau
                </LinkButton>
                <LinkButton href="/audit" variant="outline" size="xl">
                  Découvrir l’audit complet
                </LinkButton>
              </div>
            </Card>
          </FadeIn>
        </FadeInStagger>
      </section>
    );
  }

  return (
    <section aria-labelledby="duo-form-title">
      <Text
        as="p"
        variant="c2"
        className="uppercase tracking-wide text-blue-600 dark:text-blue-400"
      >
        12 questions · 3 minutes · sans email
      </Text>
      <Text as={headingAs} variant="h3" className="mt-2" id="duo-form-title">
        Votre app React Native est-elle prête pour l’iPhone Duo ?
      </Text>
      <Text
        as="p"
        variant="p2"
        className="mt-4 max-w-3xl text-slate-600 dark:text-slate-300"
      >
        L’iPhone Duo, premier iPhone pliable, est sorti le 23 octobre 2026.
        Répondez pour douze points de layout, et obtenez votre score de
        préparation, le détail par zone de risque et l’effort d’adaptation en
        jours-dev.
      </Text>

      <Card size="lg" className="mt-8">
        <Text as="h3" variant="h6">
          Votre application
        </Text>
        <div className="mt-6 grid gap-8 sm:grid-cols-2">
          <div>
            <label
              htmlFor="duo-screens"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Nombre d’écrans : <strong>{screens}</strong>
            </label>
            <input
              id="duo-screens"
              type="range"
              min={5}
              max={120}
              step={5}
              value={screens}
              onChange={(event) => setScreens(Number(event.target.value))}
              className="mt-3 h-11 w-full accent-blue-600"
            />
          </div>
          <div>
            <label
              htmlFor="duo-devs"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Développeurs mobile : <strong>{devs}</strong>
            </label>
            <input
              id="duo-devs"
              type="range"
              min={1}
              max={12}
              step={1}
              value={devs}
              onChange={(event) => setDevs(Number(event.target.value))}
              className="mt-3 h-11 w-full accent-blue-600"
            />
          </div>
        </div>
      </Card>

      {ZONES.map((zone, zoneIndex) => (
        <div key={zone.key} className="mt-8">
          <Text as="h3" variant="h6">
            <span className="mr-3 text-blue-600 dark:text-blue-400">
              0{zoneIndex + 1}
            </span>
            {zone.label}
          </Text>
          <Text
            as="p"
            variant="c2"
            className="mt-2 max-w-3xl text-slate-500 dark:text-slate-400"
          >
            {zone.summary}
          </Text>

          <Card className="mt-4 !p-0" size="sm">
            {QUESTIONS.filter((question) => question.zone === zone.key).map(
              (question) => (
                <fieldset
                  key={question.id}
                  className="border-b border-slate-200 px-6 py-5 last:border-b-0 dark:border-slate-800"
                >
                  <legend className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {question.text}
                  </legend>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {question.help}
                  </p>
                  <div className="mt-4 flex flex-col gap-2">
                    {question.options.map((option, optionIndex) => {
                      const isActive = answers[question.id] === optionIndex;
                      return (
                        <button
                          key={option.label}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() =>
                            setAnswers((previous) => ({
                              ...previous,
                              [question.id]: optionIndex,
                            }))
                          }
                          className={clsx(
                            'flex min-h-11 items-center justify-between gap-3 rounded-md px-4 py-2.5 text-left text-sm transition-[color,background-color,box-shadow,transform] duration-150 ease-out active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600',
                            isActive
                              ? 'bg-blue-600 font-semibold text-white'
                              : 'text-slate-600 ring-1 ring-inset ring-slate-300 hover:ring-blue-500 dark:text-slate-300 dark:ring-slate-700',
                          )}
                        >
                          {option.label}
                          {isActive && (
                            <span aria-hidden="true" className="shrink-0">
                              ✓
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              ),
            )}
          </Card>
        </div>
      ))}

      <div className="sticky bottom-4 mt-8">
        <Card size="md" className="flex flex-wrap items-center justify-between gap-4">
          <Text
            as="p"
            variant="c2"
            className="tabular-nums text-slate-500 dark:text-slate-400"
          >
            {answeredCount} / {QUESTIONS.length} questions répondues
          </Text>
          <Button
            variant="primary"
            size="xl"
            className="group"
            disabled={!isComplete}
            onClick={() => setShowResults(true)}
          >
            Voir mon score
            <ArrowRightIcon
              className="-mr-0.5 ml-2 size-4 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Button>
        </Card>
      </div>
    </section>
  );
}

export default IphoneDuoReadiness;
