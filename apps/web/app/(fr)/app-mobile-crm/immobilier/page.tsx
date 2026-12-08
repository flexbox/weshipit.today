import {
  BellAlertIcon,
  CameraIcon,
  DocumentTextIcon,
  EyeSlashIcon,
  MapPinIcon,
  MicrophoneIcon,
  PhoneArrowDownLeftIcon,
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
 * Real estate page of the companion-app offer (hub: /app-mobile-crm).
 * Sections come from components/app-mobile-crm/vertical; the copy here is
 * written for estate agencies.
 */

const SEO: PageSeo = {
  locale: 'fr_FR',
  ogImageKicker: 'App compagnon · immobilier',
  ogImageSubline: 'iPhone et Android, à ton nom, en 2 semaines',
  ogImageTitle: 'L’app de ton CRM dans la poche de tes négociateurs',
  path: '/app-mobile-crm/immobilier',
  seoDescription:
    'L’app iPhone et Android de ton CRM immobilier : fiche du bien en arrivant à la visite, compte rendu dicté, photos rangées, acquéreur reconnu à l’appel, même sans réseau. À ton nom, en 2 semaines, 5 000 € HT.',
  seoTitle: 'App mobile CRM pour agents immobiliers',
};

export const metadata: Metadata = buildMetadata(SEO);

const FAQ_ITEMS = [
  {
    answer:
      'Oui. Chaque négociateur ne voit que ses mandats et ses acquéreurs, avec les mêmes règles d’accès que ton CRM. Il installe l’app sur son propre téléphone avec un lien privé : rien à acheter, rien à configurer.',
    id: 'faq-immo-1',
    question:
      'Mes négociateurs sont mandataires ou agents commerciaux, ça marche ?',
  },
  {
    answer:
      'Non. L’app lit et écrit dans ton CRM, c’est tout. La diffusion sur les portails, la compta et les documents légaux restent là où ils sont aujourd’hui.',
    id: 'faq-immo-2',
    question: 'Ça remplace mes portails ou mon logiciel de transaction ?',
  },
  {
    answer:
      'Elle les garde. Compte rendu dicté, photos de la cave, tâche de relance : tout attend dans le téléphone et part dans la bonne fiche dès que le réseau revient. Ton négociateur n’a rien à relancer.',
    id: 'faq-immo-3',
    question: 'Et les visites en cave, en sous-sol, sans réseau ?',
  },
  {
    answer:
      'L’app ne copie pas tes fichiers vendeurs et acquéreurs sur un autre serveur : elle lit et écrit directement dans ta base Supabase, avec les mêmes droits que ton CRM. Un négociateur qui quitte l’agence perd l’accès dès que tu désactives son compte.',
    id: 'faq-immo-4',
    question: 'Et les données de mes vendeurs et acquéreurs ?',
  },
  ...SHARED_FAQ,
];

const structuredData = buildVerticalStructuredData({
  audience: 'Agences immobilières',
  crumb: 'Immobilier',
  faqs: FAQ_ITEMS,
  seo: SEO,
  serviceName: 'App mobile compagnon de CRM pour agences immobilières',
});

export default function AppMobileCrmImmobilierPage() {
  return (
    <VerticalPage seo={SEO} structuredData={structuredData}>
      <VerticalHero
        crumb="Immobilier"
        title={
          <>
            L’app de ton CRM dans la poche de{' '}
            <Highlight tone="blue">tes négociateurs</Highlight>.
          </>
        }
        lead={
          <>
            Ton CRM gère tes mandats et tes acquéreurs au bureau. L’app
            compagnon les emmène en visite&nbsp;: la fiche du bien en arrivant
            devant l’immeuble, le compte rendu dicté dans la voiture,
            l’acquéreur reconnu quand il rappelle.
          </>
        }
        secondaryLabel="Voir une journée de visites"
        visualLabel="Exemple : l’app rappelle la fiche du bien en arrivant à la visite, puis affiche le nom de l’acquéreuse quand elle appelle."
        visual={
          <>
            <MiniArrival
              place="au 12 rue Nationale"
              detail="T3 · 245 000 € · 2ᵉ visite des Morel"
            />
            <MiniCall
              name="Claire Morel"
              subtitle="Acquéreuse · T3 rue Nationale · offre à l’étude"
            />
          </>
        }
        proofs={[
          ['2 sem.', 'de dev, toute l’agence équipée'],
          ['0 €', 'par négociateur'],
          ['100 %', 'à ton nom : code, comptes, marque'],
          ['Hors ligne', 'en cave comme au dernier étage'],
        ]}
      />

      <ProblemSection
        title={
          <>
            Ton agence se joue en visite.
            <br />
            Ton CRM reste au bureau.
          </>
        }
        lead="Tes négociateurs passent leurs journées entre deux appartements. C’est là que les informations se perdent."
        items={[
          [
            DocumentTextIcon,
            'Les comptes rendus attendent le soir',
            'Ce que l’acquéreur a dit en visite finit sur un carnet. Le vendeur attend son retour, et une partie n’arrive jamais dans le CRM.',
          ],
          [
            PhoneArrowDownLeftIcon,
            '« C’était pour quel bien, déjà ? »',
            'Un acquéreur rappelle depuis un numéro inconnu. Ton négociateur est au volant, il ne sait pas lequel des quinze visiteurs de la semaine il a au bout du fil.',
          ],
          [
            EyeSlashIcon,
            'La fiche du bien, introuvable sur le palier',
            'Session expirée, page qui zoome, mot de passe à retaper devant le client. Résultat : on entre sans relire la fiche.',
          ],
          [
            CameraIcon,
            'Les photos dans la pellicule perso',
            'Le compteur, la cave, la fissure du plafond : photographiés en visite, mélangés aux photos de vacances, jamais rangés dans le dossier du bien.',
          ],
          [
            BellAlertIcon,
            'La relance d’après-visite oubliée',
            'Trois visites l’après-midi, une relance qui saute. L’acquéreur fait une offre ailleurs la semaine suivante.',
          ],
          [
            UserGroupIcon,
            'Toi, tu découvres la journée le lendemain',
            'Tant que rien n’est saisi, tu ne sais pas quelles visites ont eu lieu ni quel bien a reçu une offre.',
          ],
        ]}
      />

      <DayTimeline
        eyebrow="Une journée de visites"
        title={
          <>
            Le téléphone prend les notes.
            <br />
            Ta négociatrice fait visiter.
          </>
        }
        lead="Voici la journée de Camille, négociatrice, avec l’app compagnon de ton CRM dans la poche. Un exemple : chaque app est construite sur ton CRM et ta façon de travailler."
        moments={[
          {
            tag: 'Elle sait où elle va',
            text: 'En sortant de l’agence, Camille voit ses visites du jour sur l’écran verrouillé, adresse comprise.',
            time: '8:45',
            title: 'Ses visites, sans déverrouiller',
            visual: (
              <MiniSchedule
                rows={[
                  ['9:30', 'Visite T3 · Morel', 'Rue Nationale'],
                  ['11:00', 'Estimation maison', 'Marcq'],
                  ['17:30', 'Contre-visite T2', 'Wazemmes'],
                ]}
              />
            ),
          },
          {
            tag: 'Elle arrive préparée',
            text: 'Devant l’immeuble, une notification rappelle le bien et les acquéreurs : T3 à 245 000 €, deuxième visite des Morel, ils hésitaient sur la cuisine.',
            time: '9:25',
            title: 'La fiche du bien l’attend',
            visual: (
              <MiniArrival
                place="au 12 rue Nationale"
                detail="T3 · 245 000 € · 2ᵉ visite des Morel"
              />
            ),
          },
          {
            tag: 'Rien ne se perd',
            text: 'Pas de réseau à la cave. Elle dicte son compte rendu, photographie la cave et la place de parking. Tout part dans la fiche dès que le réseau revient.',
            time: '10:05',
            title: 'Compte rendu dicté, photos rangées',
            visual: (
              <MiniOutbox
                rows={[
                  'Compte rendu · visite Morel',
                  '6 photos · cave et parking',
                  'Tâche · rappeler les Morel jeudi',
                ]}
              />
            ),
          },
          {
            tag: 'Elle reconnaît chaque acquéreur',
            text: 'Un numéro inconnu sonne. Sur l’écran d’appel : Claire Morel, acquéreuse du T3 rue Nationale. Elle décroche en parlant du bon appartement.',
            time: '13:40',
            title: 'L’acquéreuse rappelle, elle sait qui c’est',
            visual: (
              <MiniCall
                name="Claire Morel"
                subtitle="Acquéreuse · T3 rue Nationale"
              />
            ),
          },
          {
            tag: 'Tout est au même endroit',
            text: 'L’offre signée arrive par mail. Bouton Partager, fiche du T3 : elle est dans le dossier, et Camille peut appeler le vendeur dans la minute.',
            time: '16:10',
            title: 'L’offre signée, rangée en deux taps',
            visual: <MiniShare file="Offre-Morel-signée.pdf" />,
          },
          {
            tag: 'Zéro ressaisie',
            text: 'Tout est déjà dans le CRM. Camille rentre chez elle. Toi, tu vois les visites du jour, les comptes rendus et l’offre du T3 sans attendre le lendemain.',
            time: '19:00',
            title: '19:00. Rien à ressaisir.',
            visual: (
              <MiniSummary summary="3 visites · 2 comptes rendus · 1 offre" />
            ),
          },
        ]}
      />

      <FeatureSection
        title={
          <>
            Faite pour la visite,
            <br />
            branchée sur ton CRM.
          </>
        }
        lead="Les mêmes données que ton CRM web, mais pensées pour un négociateur debout sur un palier, le téléphone dans une main."
        items={[
          [
            MapPinIcon,
            'La fiche en arrivant',
            'Devant l’adresse, l’app rappelle le bien, le prix, les acquéreurs attendus et ce qu’ils ont dit la dernière fois.',
          ],
          [
            MicrophoneIcon,
            'Le compte rendu dicté',
            '« Note pour le T3 rue Nationale… » Le compte rendu est rangé dans la fiche, prêt à être envoyé au vendeur.',
          ],
          [
            CameraIcon,
            'Les photos dans le dossier',
            'Photos prises dans l’app, rangées directement dans le bien. Rien ne traîne dans la pellicule.',
          ],
          [
            PhoneArrowDownLeftIcon,
            'L’acquéreur reconnu à l’appel',
            'Nom, bien visité et dernier échange s’affichent avant de décrocher.',
          ],
          [
            BellAlertIcon,
            'La relance d’après-visite',
            'Une tâche créée en visite devient un rappel le bon jour, même téléphone verrouillé.',
          ],
          [
            SignalSlashIcon,
            'Sans réseau',
            'Caves, parkings, immeubles anciens : tout est gardé dans le téléphone puis envoyé.',
          ],
        ]}
      />

      <HonestSection
        title="Ton logiciel de transaction a déjà une app ?"
        lead={
          <>
            Alors garde-la. Cette offre est faite pour les agences qui ont
            construit leur propre CRM, souvent sur Supabase, et qui n’ont rien
            dans la poche de leurs négociateurs. Si tu te demandes si une PWA
            suffirait,{' '}
            <Link href="/pwa-vs-react-native" className={inlineLink}>
              le comparatif PWA vs React Native
            </Link>{' '}
            répond fonctionnalité par fonctionnalité.
          </>
        }
      />

      <PricingSection
        lead="Le même prix pour une agence de 3 négociateurs ou un réseau de 40 : on ne facture pas au siège."
        launch={[
          'Ton app iPhone et Android, à ton nom et aux couleurs de l’agence',
          'Biens, acquéreurs, vendeurs, comptes rendus dictés, tâches du jour',
          'Visites du jour sur l’écran du téléphone',
          'Notes et photos gardées même sans réseau',
          'Chaque négociateur ne voit que ses dossiers',
          'Toute l’agence équipée, en privé',
        ]}
        run={[
          'L’app toujours à jour, tu n’as rien à gérer',
          'Elle suit les évolutions de ton CRM',
          'Un souci ? Réglé sous 48 h',
          '1 nouveauté par mois : acquéreur reconnu à l’appel, fiche en arrivant, Siri…',
        ]}
      />

      <FaqSection faqs={FAQ_ITEMS} title="Les questions des agences." />

      <FinalCta
        title={
          <>
            Ton CRM, tu l’as.{' '}
            <Highlight tone="blue">L’app de tes négociateurs</Highlight>, c’est
            2 semaines de dev.
          </>
        }
        lead="20 minutes pour voir ce que ton agence y gagnerait. Réponse franche, même si c’est non."
      />
    </VerticalPage>
  );
}
