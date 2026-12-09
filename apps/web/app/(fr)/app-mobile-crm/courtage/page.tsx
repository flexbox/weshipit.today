import {
  BellAlertIcon,
  CameraIcon,
  ClockIcon,
  DocumentArrowUpIcon,
  EnvelopeIcon,
  LockClosedIcon,
  MapPinIcon,
  MicrophoneIcon,
  PencilSquareIcon,
  PhoneArrowDownLeftIcon,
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
  buildIndustryStructuredData,
  DayTimeline,
  FaqSection,
  FeatureSection,
  FinalCta,
  HonestSection,
  inlineLink,
  PricingSection,
  ProblemSection,
  SHARED_FAQ,
  IndustryHero,
  IndustryPage,
} from '../../../../components/app-mobile-crm/industry';
import { buildMetadata, PageSeo } from '../../../../utils/seo/metadata';

/**
 * Brokerage page of the companion-app offer (hub: /app-mobile-crm).
 * Sections come from components/app-mobile-crm/industry; the copy here is
 * written for insurance, mortgage and wealth brokers with their own CRM.
 */

const SEO: PageSeo = {
  locale: 'fr_FR',
  ogImageKicker: 'App compagnon · Courtage',
  ogImageSubline: 'iPhone et Android, à ton nom, en 2 semaines',
  ogImageTitle: 'L’app de ton CRM jusque chez ton client',
  path: '/app-mobile-crm/courtage',
  seoDescription:
    'L’app iPhone et Android de ton CRM pour tes courtiers en assurance, crédit ou patrimoine : dossier du client en arrivant au rendez-vous, pièces photographiées et rangées sur place, compte rendu dicté, relances, client reconnu à l’appel. À ton nom, en 2 semaines, 5 000 € HT.',
  seoTitle: 'App mobile CRM pour cabinets de courtage',
};

export const metadata: Metadata = buildMetadata(SEO);

const FAQ_ITEMS = [
  {
    answer:
      'Dans ta base Supabase, la même que ton CRM, avec les mêmes règles d’accès. On ne stocke rien ailleurs. Une pièce photographiée dans l’app ne reste pas dans la pellicule du téléphone : elle part directement dans le dossier du client.',
    id: 'faq-courtage-1',
    question: 'Où vont les pièces justificatives photographiées ?',
  },
  {
    answer:
      'Chaque courtier voit ses clients, avec les mêmes règles que ton CRM. Si ton CRM donne au bureau l’accès à tous les dossiers, l’app suit la même logique.',
    id: 'faq-courtage-2',
    question: 'Qui voit quels dossiers dans le cabinet ?',
  },
  {
    answer:
      'Non. L’app lit et écrit dans ton CRM, c’est tout. Si ton CRM envoie déjà les dossiers à tes outils de comparaison ou à tes partenaires, ceux complétés dans l’app suivent le même chemin.',
    id: 'faq-courtage-3',
    question: 'Ça remplace nos outils de comparaison ou nos extranets ?',
  },
  {
    answer:
      'Oui, si ton CRM sait quelles pièces manquent pour chaque dossier. L’app affiche la liste au rendez-vous, et peut te rappeler les relances à faire. On regarde ensemble ton modèle de données au premier appel.',
    id: 'faq-courtage-4',
    question: 'L’app sait quelles pièces manquent dans un dossier ?',
  },
  ...SHARED_FAQ,
];

const structuredData = buildIndustryStructuredData({
  audience:
    'Cabinets de courtage en assurance, en crédit immobilier et en gestion de patrimoine',
  crumb: 'Courtage',
  faqs: FAQ_ITEMS,
  seo: SEO,
  serviceName: 'App mobile compagnon de CRM pour les cabinets de courtage',
});

export default function AppMobileCrmCourtagePage() {
  return (
    <IndustryPage seo={SEO} structuredData={structuredData}>
      <IndustryHero
        crumb="Courtage"
        title={
          <>
            L’app de ton CRM{' '}
            <Highlight tone="blue">jusque chez ton client</Highlight>.
          </>
        }
        lead={
          <>
            Ton CRM suit tes clients, leurs contrats et leurs dossiers au
            bureau. L’app compagnon les emmène au rendez-vous&nbsp;: le dossier
            du client en arrivant, les pièces photographiées sur place, le
            compte rendu dicté en sortant.
          </>
        }
        secondaryLabel="Voir une journée de rendez-vous"
        visualLabel="Exemple : l’app rappelle le dossier du client en arrivant, puis range les pièces photographiées et le compte rendu dans son dossier."
        visual={
          <>
            <MiniArrival
              place="chez M. et Mme Lefebvre"
              detail="Crédit immo en cours · 3 pièces manquantes"
            />
            <MiniOutbox
              rows={[
                'Avis d’imposition 2025',
                '3 bulletins de salaire',
                'Compte rendu · 2 min',
              ]}
            />
          </>
        }
        proofs={[
          ['2 sem.', 'de dev, tout ton cabinet équipé'],
          ['0 €', 'par courtier'],
          ['100 %', 'à ton nom : code, comptes, marque'],
          ['Ta base', 'les pièces vont dans ton Supabase'],
        ]}
      />

      <ProblemSection
        title={
          <>
            Tes courtiers sont chez les clients.
            <br />
            Ton CRM reste au bureau.
          </>
        }
        lead="Un rendez-vous de courtage, c’est un salon, une cuisine ou un bureau d’entreprise. C’est là que les dossiers restent incomplets."
        items={[
          [
            EnvelopeIcon,
            '« Renvoyez-moi ça par mail »',
            'Le client a ses bulletins de salaire sous la main, mais rien pour les envoyer. Le dossier attend des jours.',
          ],
          [
            CameraIcon,
            'Les pièces dans la pellicule',
            'Carte d’identité, avis d’imposition : photographiés avec le téléphone perso, puis ressortis le soir pour les classer.',
          ],
          [
            PencilSquareIcon,
            'Le compte rendu écrit le soir',
            'Les besoins, la situation, ce qui a été proposé : noté sur un carnet, ressaisi quand il reste du temps.',
          ],
          [
            BellAlertIcon,
            'Les relances oubliées',
            'Il manque un relevé de compte ou un tableau d’amortissement. Personne ne relance, le dossier dort.',
          ],
          [
            PhoneArrowDownLeftIcon,
            '« C’est pour mon dossier de prêt »',
            'Un client appelle depuis un autre numéro. Ton courtier ne sait pas qui c’est ni où en est son dossier.',
          ],
          [
            UserGroupIcon,
            'Le bureau attend les dossiers',
            'Les assistantes ne voient les pièces et les notes qu’au retour du courtier, parfois le lendemain.',
          ],
        ]}
      />

      <DayTimeline
        eyebrow="Une journée de rendez-vous"
        title={
          <>
            Le téléphone tient le dossier.
            <br />
            Ton équipe tient la relation.
          </>
        }
        lead="Voici la journée d’Élodie, courtière dans un cabinet lillois, avec l’app compagnon de ton CRM dans la poche. Un exemple : chaque app est construite sur ton CRM et ta façon de travailler."
        moments={[
          {
            tag: 'Elle sait où elle va',
            text: 'Avant de partir, Élodie voit ses rendez-vous du jour et leurs adresses sur l’écran verrouillé.',
            time: '8:30',
            title: 'Ses rendez-vous, sans déverrouiller',
            visual: (
              <MiniSchedule
                rows={[
                  ['9:30', 'M. et Mme Lefebvre', 'Marcq-en-Barœul'],
                  ['11:30', 'Boulangerie Duriez', 'La Madeleine'],
                  ['15:00', 'Sophie Hennebert', 'Lambersart'],
                ]}
              />
            ),
          },
          {
            tag: 'Elle arrive préparée',
            text: 'Devant la maison, une notification rappelle le dossier : crédit immobilier en cours, contrat d’emprunteur à revoir, trois pièces encore manquantes.',
            time: '9:25',
            title: 'Le dossier du client l’attend',
            visual: (
              <MiniArrival
                place="chez M. et Mme Lefebvre"
                detail="Crédit immo · 3 pièces manquantes"
              />
            ),
          },
          {
            tag: 'Rien ne se perd',
            text: 'Les clients sortent leurs papiers. Elle photographie l’avis d’imposition et les bulletins de salaire, puis dicte le compte rendu dans la voiture. Tout est rangé dans le dossier du client.',
            time: '10:40',
            title: 'Pièces et compte rendu, pris sur place',
            visual: (
              <MiniOutbox
                rows={[
                  'Avis d’imposition 2025',
                  '3 bulletins de salaire',
                  'Compte rendu · 2 min',
                ]}
              />
            ),
          },
          {
            tag: 'Elle reconnaît chaque client',
            text: 'Un numéro inconnu sonne. Sur l’écran d’appel : Marc Duriez, Boulangerie Duriez, renouvellement de la multirisque pro. Elle répond en sachant où en est le contrat.',
            time: '13:15',
            title: 'Le client appelle, elle sait de quoi il parle',
            visual: (
              <MiniCall
                name="Marc Duriez"
                subtitle="Boulangerie Duriez · multirisque pro à renouveler"
              />
            ),
          },
          {
            tag: 'Tout est au même endroit',
            text: 'Sophie Hennebert envoie son relevé de compte par mail. Bouton Partager, dossier de la cliente : la pièce est rangée, la relance est close.',
            time: '16:30',
            title: 'La pièce reçue, rangée en deux taps',
            visual: <MiniShare file="Releve-compte-Hennebert.pdf" />,
          },
          {
            tag: 'Zéro ressaisie',
            text: 'Tout est déjà dans le CRM. Élodie rentre chez elle. Au cabinet, on voit les dossiers complétés et les relances à faire, le soir même.',
            time: '18:30',
            title: '18:30. Rien à ressaisir.',
            visual: (
              <MiniSummary summary="3 rendez-vous · 7 pièces · 1 relance" />
            ),
          },
        ]}
      />

      <FeatureSection
        title={
          <>
            Faite pour le rendez-vous,
            <br />
            branchée sur ton CRM.
          </>
        }
        lead="Les mêmes données que ton CRM web, mais pensées pour quelqu’un assis dans le salon d’un client, avec ses papiers sur la table."
        items={[
          [
            MapPinIcon,
            'Le dossier en arrivant',
            'Devant chez le client, l’app rappelle ses contrats, le dossier en cours et les pièces qui manquent.',
          ],
          [
            DocumentArrowUpIcon,
            'Les pièces collectées sur place',
            'Photographiées dans l’app, rangées dans le dossier du client, sans passer par la pellicule.',
          ],
          [
            MicrophoneIcon,
            'Le compte rendu dicté',
            '« Note pour le dossier Lefebvre… » La situation et les besoins, rangés en sortant du rendez-vous.',
          ],
          [
            BellAlertIcon,
            'Les relances à faire',
            'Les pièces encore attendues, client par client, pour relancer au bon moment.',
          ],
          [
            ClockIcon,
            'L’historique du client',
            'Rendez-vous, contrats, pièces, échanges : un collègue retrouve tout dans le dossier.',
          ],
          [
            LockClosedIcon,
            'Les accès de ton CRM',
            'Les données restent dans ta base Supabase. Chacun ne voit que ses clients.',
          ],
        ]}
      />

      <HonestSection
        title="Ton logiciel de courtage a déjà une app ?"
        lead={
          <>
            Si elle couvre les rendez-vous de tes courtiers, garde-la. Cette
            offre est faite pour les cabinets de courtage qui ont construit leur
            propre CRM, souvent sur Supabase, et qui n’ont rien dans la poche de
            leurs courtiers. Si tu te demandes si une PWA suffirait,{' '}
            <Link href="/pwa-vs-react-native" className={inlineLink}>
              le comparatif PWA vs React Native
            </Link>{' '}
            répond fonctionnalité par fonctionnalité.
          </>
        }
      />

      <PricingSection
        lead="Le même prix pour 3 courtiers ou 40 : on ne facture pas au siège."
        launch={[
          'Ton app iPhone et Android, à ton nom et à tes couleurs',
          'Clients, contrats, dossiers, pièces, comptes rendus',
          'Rendez-vous du jour sur l’écran du téléphone',
          'Pièces photographiées et rangées dans ta base Supabase',
          'Chacun ne voit que ses clients',
          'Tout ton cabinet équipé, en privé',
        ]}
        run={[
          'L’app toujours à jour, tu n’as rien à gérer',
          'Elle suit les évolutions de ton CRM',
          'Un souci ? Réglé sous 48 h',
          '1 nouveauté par mois : client reconnu à l’appel, dossier en arrivant, Siri…',
        ]}
      />

      <FaqSection
        faqs={FAQ_ITEMS}
        title="Les questions des cabinets de courtage."
      />

      <FinalCta
        title={
          <>
            Ton CRM, tu l’as.{' '}
            <Highlight tone="blue">L’app de tes rendez-vous</Highlight>, c’est 2
            semaines de dev.
          </>
        }
        lead="20 minutes pour voir ce que tes courtiers y gagneraient. Réponse franche, même si c’est non."
      />
    </IndustryPage>
  );
}
