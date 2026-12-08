import {
  CameraIcon,
  ClockIcon,
  MapPinIcon,
  MicrophoneIcon,
  PencilSquareIcon,
  PhoneArrowDownLeftIcon,
  ShoppingCartIcon,
  SignalSlashIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import { Highlight } from '@weshipit/ui/highlight/highlight';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  MiniArrival,
  MiniCall,
  MiniOutbox,
  MiniSchedule,
  MiniShare,
  MiniSummary,
} from '../../../../components/app-mobile-crm/mockups';
import {
  buildVerticalStructuredData,
  DayTimeline,
  FaqSection,
  FeatureSection,
  FinalCta,
  HonestSection,
  inlineLink,
  PricingSection,
  ProblemSection,
  SHARED_FAQ,
  VerticalHero,
  VerticalPage,
} from '../../../../components/app-mobile-crm/vertical';
import { buildMetadata, PageSeo } from '../../../../utils/seo/metadata';

/**
 * Agriculture page of the companion-app offer (hub: /app-mobile-crm).
 * Sections come from components/app-mobile-crm/vertical; the copy here is
 * written for the field sales teams of co-ops, farm suppliers and dealers.
 */

const SEO: PageSeo = {
  locale: 'fr_FR',
  ogImageKicker: 'App compagnon · Agriculture',
  ogImageSubline: 'iPhone et Android, à ton nom, en 2 semaines',
  ogImageTitle: 'L’app de ton CRM jusqu’au bord du champ',
  path: '/app-mobile-crm/agriculture',
  seoDescription:
    'L’app iPhone et Android de ton CRM pour tes technico-commerciaux agricoles : fiche de l’exploitation en arrivant, observations et photos de parcelle, commandes prises sur place, agriculteur reconnu à l’appel, même sans réseau. À ton nom, en 2 semaines, 5 000 € HT.',
  seoTitle: 'App mobile CRM pour technico-commerciaux agricoles',
};

export const metadata: Metadata = buildMetadata(SEO);

const FAQ_ITEMS = [
  {
    answer:
      'Oui, c’est le cas pour lequel elle est faite. La fiche des exploitations de ta tournée est déjà dans le téléphone. Observations, photos et commandes attendent dedans, puis partent dans ton CRM dès que le réseau revient, sur la route ou au dépôt.',
    id: 'faq-agri-1',
    question: 'Ça marche au milieu de la plaine, sans réseau ?',
  },
  {
    answer:
      'Non. L’app lit et écrit dans ton CRM, c’est tout. Si ton CRM transmet déjà les commandes à ton ERP ou à ta logistique, celles prises dans l’app suivent le même chemin.',
    id: 'faq-agri-2',
    question: 'Ça remplace notre ERP ou notre logiciel de commandes ?',
  },
  {
    answer:
      'Si ton CRM connaît les parcelles, oui : chaque observation et chaque photo va dans la bonne parcelle. Sinon, elles sont rangées dans la fiche de l’exploitation. On regarde ensemble ton modèle de données au premier appel.',
    id: 'faq-agri-3',
    question: 'Les observations peuvent être rangées par parcelle ?',
  },
  {
    answer:
      'Chacun voit les exploitations de son secteur, avec les mêmes règles d’accès que ton CRM. Pendant les congés, le remplaçant ouvre la fiche et retrouve tout l’historique : visites, commandes, photos.',
    id: 'faq-agri-4',
    question: 'Qui voit quoi dans l’équipe, et pendant les congés ?',
  },
  ...SHARED_FAQ,
];

const structuredData = buildVerticalStructuredData({
  audience:
    'Coopératives, négoces et concessionnaires agricoles avec une équipe terrain',
  crumb: 'Agriculture',
  faqs: FAQ_ITEMS,
  seo: SEO,
  serviceName:
    'App mobile compagnon de CRM pour les technico-commerciaux agricoles',
});

export default function AppMobileCrmAgriculturePage() {
  return (
    <VerticalPage seo={SEO} structuredData={structuredData}>
      <VerticalHero
        crumb="Agriculture"
        title={
          <>
            L’app de ton CRM{' '}
            <Highlight tone="blue">jusqu’au bord du champ</Highlight>.
          </>
        }
        lead={
          <>
            Ton CRM suit tes exploitations, tes commandes et tes visites au
            bureau. L’app compagnon les emmène dans la cour de ferme&nbsp;: la
            fiche de l’exploitation en arrivant, les observations de parcelle
            dictées, les commandes prises sur place, même sans réseau.
          </>
        }
        secondaryLabel="Voir une journée de tournée"
        visualLabel="Exemple : l’app rappelle la fiche de l’exploitation en arrivant, puis garde les photos, les observations et la commande prises sans réseau."
        visual={
          <>
            <MiniArrival
              place="au GAEC des Tilleuls"
              detail="140 ha · commande semences à confirmer"
            />
            <MiniOutbox
              rows={[
                '6 photos · blé, parcelle du moulin',
                'Observation · stade épi 1 cm',
                'Commande · 12 t d’engrais',
              ]}
            />
          </>
        }
        proofs={[
          ['2 sem.', 'de dev, toute ton équipe terrain équipée'],
          ['0 €', 'par technico-commercial'],
          ['100 %', 'à ton nom : code, comptes, marque'],
          ['Hors ligne', 'dans la plaine comme au fond de la cour'],
        ]}
      />

      <ProblemSection
        title={
          <>
            Tes technico-commerciaux sont dans les champs.
            <br />
            Ton CRM reste au bureau.
          </>
        }
        lead="Une tournée, c’est 5 ou 6 exploitations par jour, souvent loin de tout réseau. C’est là que les informations se perdent."
        items={[
          [
            SignalSlashIcon,
            'Pas de réseau dans la plaine',
            'Au milieu d’une parcelle ou au fond d’un hangar, le CRM web ne s’ouvre pas. Alors on note ailleurs, ou on ne note pas.',
          ],
          [
            PencilSquareIcon,
            'Les observations sur un carnet',
            'Le stade de la culture, la pression maladie, le désherbage à revoir : notés dans la voiture, ressaisis le soir, quand il reste du temps.',
          ],
          [
            CameraIcon,
            'Les photos de parcelle dans la pellicule',
            'Une tache sur les feuilles, une levée irrégulière : photographiées, puis perdues entre les photos de famille.',
          ],
          [
            ShoppingCartIcon,
            'La commande prise au bord du champ',
            'Semences, engrais, aliment : l’agriculteur commande pendant la visite. La commande attend un appel au dépôt, ou s’oublie.',
          ],
          [
            PhoneArrowDownLeftIcon,
            '« C’est pour ma commande d’appro »',
            'Un agriculteur appelle depuis le portable de son fils. Ton technico ne sait pas qui c’est ni de quelle commande il parle.',
          ],
          [
            UserGroupIcon,
            'Le remplaçant repart de zéro',
            'Congés, départ, nouveau secteur : l’historique de l’exploitation est dans la tête de celui qui part.',
          ],
        ]}
      />

      <DayTimeline
        eyebrow="Une journée de tournée"
        title={
          <>
            Le téléphone tient le dossier.
            <br />
            Ton équipe tient la relation.
          </>
        }
        lead="Voici la journée de Julien, technico-commercial dans une coopérative, avec l’app compagnon de ton CRM dans la poche. Un exemple : chaque app est construite sur ton CRM et ta façon de travailler."
        moments={[
          {
            tag: 'Il sait où il va',
            text: 'Avant de démarrer, Julien voit ses exploitations et ses rendez-vous du jour sur l’écran verrouillé.',
            time: '7:00',
            title: 'Sa tournée, sans déverrouiller',
            visual: (
              <MiniSchedule
                rows={[
                  ['7:30', 'GAEC des Tilleuls', 'Bapaume'],
                  ['10:00', 'EARL Martin', 'Achiet-le-Grand'],
                  ['14:30', 'Tour de plaine', 'Ervillers'],
                ]}
              />
            ),
          },
          {
            tag: 'Il arrive préparé',
            text: 'Dans la cour de ferme, une notification rappelle l’exploitation : 140 hectares, une commande de semences à confirmer, la dernière visite il y a trois semaines.',
            time: '7:25',
            title: 'La fiche de l’exploitation l’attend',
            visual: (
              <MiniArrival
                place="au GAEC des Tilleuls"
                detail="140 ha · semences à confirmer · vu le 14"
              />
            ),
          },
          {
            tag: 'Rien ne se perd',
            text: 'Pas de réseau dans la parcelle. Il photographie le blé, dicte le stade et note la commande d’engrais passée au bord du champ. Tout part dès que le réseau revient.',
            time: '8:40',
            title: 'Observations et commande, prises sur place',
            visual: (
              <MiniOutbox
                rows={[
                  '6 photos · blé, parcelle du moulin',
                  'Observation · stade épi 1 cm',
                  'Commande · 12 t d’engrais',
                ]}
              />
            ),
          },
          {
            tag: 'Il reconnaît chaque client',
            text: 'Un numéro inconnu sonne. Sur l’écran d’appel : Bernard Martin, EARL Martin, commande d’aliment en cours. Il répond avec la date de livraison.',
            time: '12:15',
            title: 'L’agriculteur appelle, il sait de quoi il parle',
            visual: (
              <MiniCall
                name="Bernard Martin"
                subtitle="EARL Martin · commande d’aliment en cours"
              />
            ),
          },
          {
            tag: 'Tout est au même endroit',
            text: 'Le contrat de semences revient signé par mail. Bouton Partager, fiche de l’exploitation : il est rangé, le dépôt peut préparer la livraison.',
            time: '16:10',
            title: 'Le contrat signé, rangé en deux taps',
            visual: <MiniShare file="Contrat-semences-signé.pdf" />,
          },
          {
            tag: 'Zéro ressaisie',
            text: 'Tout est déjà dans le CRM. Julien rentre chez lui. Toi, tu vois les visites, les observations et les commandes du secteur, le soir même.',
            time: '18:30',
            title: '18:30. Rien à ressaisir.',
            visual: (
              <MiniSummary summary="4 exploitations · 11 photos · 2 commandes" />
            ),
          },
        ]}
      />

      <FeatureSection
        title={
          <>
            Faite pour la tournée,
            <br />
            branchée sur ton CRM.
          </>
        }
        lead="Les mêmes données que ton CRM web, mais pensées pour quelqu’un debout dans une parcelle, avec des bottes et souvent sans réseau."
        items={[
          [
            MapPinIcon,
            'La fiche en arrivant',
            'Dans la cour de ferme, l’app rappelle l’exploitation, la dernière visite et les commandes en cours.',
          ],
          [
            CameraIcon,
            'Les photos dans la parcelle',
            'Prises dans l’app, rangées dans la fiche de l’exploitation ou de la parcelle, avec leur date.',
          ],
          [
            MicrophoneIcon,
            'Les observations dictées',
            '« Note pour le GAEC des Tilleuls… » Le stade et ce qu’il a vu, rangés sans sortir le carnet.',
          ],
          [
            ShoppingCartIcon,
            'Les commandes prises sur place',
            'Saisies pendant la visite, elles arrivent dans ton CRM sans passer par un appel au dépôt.',
          ],
          [
            ClockIcon,
            'L’historique de l’exploitation',
            'Visites, commandes, photos : le remplaçant retrouve tout dans la fiche.',
          ],
          [
            SignalSlashIcon,
            'Sans réseau',
            'Plaine, hangar, zone blanche : tout est gardé dans le téléphone puis envoyé.',
          ],
        ]}
      />

      <HonestSection
        title="Ton logiciel métier a déjà une app ?"
        lead={
          <>
            Si elle couvre les visites et les commandes de ton équipe terrain,
            garde-la. Cette offre est faite pour les coopératives, les négoces
            et les concessionnaires qui ont construit leur propre CRM, souvent
            sur Supabase, et qui n’ont rien dans la poche de leurs
            technico-commerciaux. Si tu te demandes si une PWA suffirait,{' '}
            <Link href="/pwa-vs-react-native" className={inlineLink}>
              le comparatif PWA vs React Native
            </Link>{' '}
            répond fonctionnalité par fonctionnalité.
          </>
        }
      />

      <PricingSection
        lead="Le même prix pour 3 technico-commerciaux ou 40 : on ne facture pas au siège."
        launch={[
          'Ton app iPhone et Android, à ton nom et à tes couleurs',
          'Exploitations, visites, observations, photos, commandes',
          'Tournée du jour sur l’écran du téléphone',
          'Notes, photos et commandes gardées même sans réseau',
          'Chacun ne voit que son secteur',
          'Toute ton équipe terrain équipée, en privé',
        ]}
        run={[
          'L’app toujours à jour, tu n’as rien à gérer',
          'Elle suit les évolutions de ton CRM',
          'Un souci ? Réglé sous 48 h',
          '1 nouveauté par mois : agriculteur reconnu à l’appel, fiche en arrivant, Siri…',
        ]}
      />

      <FaqSection
        faqs={FAQ_ITEMS}
        title="Les questions des équipes terrain agricoles."
      />

      <FinalCta
        title={
          <>
            Ton CRM, tu l’as.{' '}
            <Highlight tone="blue">L’app de ta tournée</Highlight>, c’est 2
            semaines de dev.
          </>
        }
        lead="20 minutes pour voir ce que ton équipe terrain y gagnerait. Réponse franche, même si c’est non."
      />
    </VerticalPage>
  );
}
