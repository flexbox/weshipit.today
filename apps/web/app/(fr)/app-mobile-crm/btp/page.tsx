import {
  BuildingOffice2Icon,
  CameraIcon,
  ClipboardDocumentCheckIcon,
  MapPinIcon,
  MicrophoneIcon,
  PencilSquareIcon,
  PhoneArrowDownLeftIcon,
  SignalSlashIcon,
  WrenchScrewdriverIcon,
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
 * Construction page of the companion-app offer (hub: /app-mobile-crm).
 * Sections come from components/app-mobile-crm/vertical; the copy here is
 * written for building and renovation companies.
 */

const SEO: PageSeo = {
  locale: 'fr_FR',
  ogImageKicker: 'App compagnon · BTP',
  ogImageSubline: 'iPhone et Android, à ton nom, en 2 semaines',
  ogImageTitle: 'L’app de ton CRM sur tous tes chantiers',
  path: '/app-mobile-crm/btp',
  seoDescription:
    'L’app iPhone et Android de ton CRM pour tes chantiers : fiche chantier en arrivant, photos datées rangées, réserves et cotes notées sur place, client reconnu à l’appel, même sans réseau. À ton nom, en 2 semaines, 5 000 € HT.',
  seoTitle: 'App mobile CRM pour le BTP et la rénovation',
};

export const metadata: Metadata = buildMetadata(SEO);

const FAQ_ITEMS = [
  {
    answer:
      'Tu décides qui a un compte. Chacun ne voit que ses chantiers, avec les mêmes règles d’accès que ton CRM. L’app s’installe avec un lien privé, sur le téléphone de l’entreprise ou le sien.',
    id: 'faq-btp-1',
    question: 'Mes chefs d’équipe et mes chargés d’affaires peuvent l’avoir ?',
  },
  {
    answer:
      'Non. L’app lit et écrit dans ton CRM, c’est tout. Le chiffrage, la facturation et la compta restent dans les outils que tu utilises aujourd’hui.',
    id: 'faq-btp-2',
    question: 'Ça remplace mon logiciel de devis et de facturation ?',
  },
  {
    answer:
      'Elle les garde. Note dictée, photos, réserve : tout attend dans le téléphone et part dans la fiche du chantier dès que le réseau revient. Personne n’a rien à renvoyer.',
    id: 'faq-btp-3',
    question: 'Et les chantiers sans réseau, en sous-sol ou en zone blanche ?',
  },
  {
    answer:
      'Chaque photo prise dans l’app est rangée dans la fiche du chantier, avec sa date et son heure, dans ta base Supabase. Le jour où un client conteste, tu retrouves l’état du chantier en quelques secondes, au lieu de fouiller la pellicule d’un téléphone.',
    id: 'faq-btp-4',
    question: 'Les photos peuvent servir en cas de litige ?',
  },
  ...SHARED_FAQ,
];

const structuredData = buildVerticalStructuredData({
  audience: 'Entreprises du bâtiment et de la rénovation',
  crumb: 'BTP',
  faqs: FAQ_ITEMS,
  seo: SEO,
  serviceName: 'App mobile compagnon de CRM pour les entreprises du BTP',
});

export default function AppMobileCrmBtpPage() {
  return (
    <VerticalPage seo={SEO} structuredData={structuredData}>
      <VerticalHero
        crumb="BTP"
        title={
          <>
            L’app de ton CRM sur{' '}
            <Highlight tone="blue">tous tes chantiers</Highlight>.
          </>
        }
        lead={
          <>
            Ton CRM suit tes clients, tes devis et tes chantiers au bureau.
            L’app compagnon les emmène sur place&nbsp;: la fiche du chantier en
            arrivant, les photos rangées au bon endroit, les réserves et les
            cotes notées sur le moment, même sans réseau.
          </>
        }
        secondaryLabel="Voir une journée de chantiers"
        visualLabel="Exemple : l’app rappelle la fiche du chantier en arrivant, puis garde les photos et les réserves prises sans réseau."
        visual={
          <>
            <MiniArrival
              place="sur le chantier Lefèvre"
              detail="Salle de bain · 2 réserves ouvertes"
            />
            <MiniOutbox
              rows={[
                '8 photos · évacuation',
                'Réserve · joint douche',
                'Note · plaquiste jeudi',
              ]}
            />
          </>
        }
        proofs={[
          ['2 sem.', 'de dev, toutes tes équipes équipées'],
          ['0 €', 'par compagnon ou chef d’équipe'],
          ['100 %', 'à ton nom : code, comptes, marque'],
          ['Hors ligne', 'au sous-sol comme en zone blanche'],
        ]}
      />

      <ProblemSection
        title={
          <>
            Tes chantiers avancent dehors.
            <br />
            Ton CRM reste au bureau.
          </>
        }
        lead="Tes équipes passent la journée d’un chantier à l’autre. C’est là que les informations se perdent."
        items={[
          [
            CameraIcon,
            'Les photos dans la pellicule perso',
            'L’état avant travaux, le réseau avant fermeture du placo : photographiés, puis noyés dans le téléphone de quelqu’un. Introuvables le jour où on en a besoin.',
          ],
          [
            PencilSquareIcon,
            'Les cotes sur un bout de carton',
            'La visite technique se note à la main, puis se ressaisit au bureau pour le devis. Une cote mal recopiée, et c’est un deuxième déplacement.',
          ],
          [
            ClipboardDocumentCheckIcon,
            'Les réserves notées à la main',
            'Le joint à reprendre, la plinthe abîmée : notés sur un carnet, oubliés avant la réception, découverts par le client.',
          ],
          [
            PhoneArrowDownLeftIcon,
            '« Ça avance, mon chantier ? »',
            'Un client appelle depuis un numéro inconnu. Ton chargé d’affaires est sur un toit et ne sait pas de quel chantier il parle.',
          ],
          [
            SignalSlashIcon,
            'Pas de réseau sur place',
            'Sous-sol, maison neuve pas encore raccordée, campagne : le CRM web ne s’ouvre pas, donc on ne note rien.',
          ],
          [
            BuildingOffice2Icon,
            'Le bureau découvre l’avancement le vendredi',
            'Tant que rien n’est saisi, tu ne sais pas quel chantier a pris du retard ni quel devis a été signé.',
          ],
        ]}
      />

      <DayTimeline
        eyebrow="Une journée de chantiers"
        title={
          <>
            Le téléphone tient le dossier.
            <br />
            Ton équipe tient le chantier.
          </>
        }
        lead="Voici la journée de Karim, chargé d’affaires dans une entreprise de rénovation, avec l’app compagnon de ton CRM dans la poche. Un exemple : chaque app est construite sur ton CRM et ta façon de travailler."
        moments={[
          {
            tag: 'Il sait où il va',
            text: 'Avant de démarrer le camion, Karim voit ses chantiers et ses rendez-vous du jour sur l’écran verrouillé.',
            time: '7:30',
            title: 'Sa tournée, sans déverrouiller',
            visual: (
              <MiniSchedule
                rows={[
                  ['8:00', 'Chantier Lefèvre', 'Villeneuve'],
                  ['10:30', 'Visite technique', 'Lambersart'],
                  ['15:00', 'Réception travaux', 'Croix'],
                ]}
              />
            ),
          },
          {
            tag: 'Il arrive préparé',
            text: 'Devant la maison, une notification rappelle le chantier : salle de bain, plaquiste prévu jeudi, deux réserves encore ouvertes.',
            time: '7:55',
            title: 'La fiche du chantier l’attend',
            visual: (
              <MiniArrival
                place="sur le chantier Lefèvre"
                detail="Salle de bain · plaquiste jeudi · 2 réserves"
              />
            ),
          },
          {
            tag: 'Rien ne se perd',
            text: 'Pas de réseau au sous-sol. Il photographie l’évacuation avant fermeture, note une réserve et dicte un message pour le plaquiste. Tout part dès que le réseau revient.',
            time: '9:10',
            title: 'Photos et réserves, prises sur place',
            visual: (
              <MiniOutbox
                rows={[
                  '8 photos · évacuation avant placo',
                  'Réserve · joint douche à reprendre',
                  'Note · plaquiste jeudi 8 h',
                ]}
              />
            ),
          },
          {
            tag: 'Il reconnaît chaque client',
            text: 'Un numéro inconnu sonne. Sur l’écran d’appel : Mme Lefèvre, salle de bain, fin prévue le 18. Il répond avec la bonne date.',
            time: '12:40',
            title: 'La cliente appelle, il sait de quoi elle parle',
            visual: (
              <MiniCall
                name="Nadia Lefèvre"
                subtitle="Cliente · salle de bain · fin prévue le 18"
              />
            ),
          },
          {
            tag: 'Tout est au même endroit',
            text: 'Le devis de la cuisine vue le matin revient signé par mail. Bouton Partager, fiche du client : il est rangé, le bureau peut commander le matériel.',
            time: '14:20',
            title: 'Le devis signé, rangé en deux taps',
            visual: <MiniShare file="Devis-cuisine-signé.pdf" />,
          },
          {
            tag: 'Zéro ressaisie',
            text: 'Tout est déjà dans le CRM. Karim rentre chez lui. Toi, tu vois l’avancement de chaque chantier, les réserves ouvertes et le devis signé, le soir même.',
            time: '18:30',
            title: '18:30. Rien à ressaisir.',
            visual: (
              <MiniSummary summary="3 chantiers · 14 photos · 1 devis signé" />
            ),
          },
        ]}
      />

      <FeatureSection
        title={
          <>
            Faite pour le chantier,
            <br />
            branchée sur ton CRM.
          </>
        }
        lead="Les mêmes données que ton CRM web, mais pensées pour quelqu’un debout dans la poussière, les mains pas toujours propres."
        items={[
          [
            MapPinIcon,
            'La fiche en arrivant',
            'Sur place, l’app rappelle le chantier, le client, les prochaines interventions et les réserves ouvertes.',
          ],
          [
            CameraIcon,
            'Les photos dans le chantier',
            'Prises dans l’app, rangées dans la fiche du chantier avec leur date et leur heure.',
          ],
          [
            ClipboardDocumentCheckIcon,
            'Les réserves notées sur place',
            'Une réserve, une photo, une tâche : on la note devant le défaut, on la lève avant la réception.',
          ],
          [
            MicrophoneIcon,
            'Les notes dictées',
            '« Note pour le chantier Lefèvre… » Les mains restent sur l’outil, la note est rangée.',
          ],
          [
            WrenchScrewdriverIcon,
            'Les cotes de la visite technique',
            'Saisies sur place dans la fiche du client, prêtes pour le chiffrage au bureau.',
          ],
          [
            SignalSlashIcon,
            'Sans réseau',
            'Sous-sols, maisons neuves, zones blanches : tout est gardé dans le téléphone puis envoyé.',
          ],
        ]}
      />

      <HonestSection
        title="Ton logiciel de devis a déjà une app ?"
        lead={
          <>
            Si elle couvre tes chantiers, garde-la. Cette offre est faite pour
            les entreprises qui ont construit leur propre CRM, souvent sur
            Supabase, et qui n’ont rien dans la poche de leurs équipes. Si tu te
            demandes si une PWA suffirait,{' '}
            <Link href="/pwa-vs-react-native" className={inlineLink}>
              le comparatif PWA vs React Native
            </Link>{' '}
            répond fonctionnalité par fonctionnalité.
          </>
        }
      />

      <PricingSection
        lead="Le même prix pour 3 personnes sur le terrain ou 40 : on ne facture pas au siège."
        launch={[
          'Ton app iPhone et Android, à ton nom et aux couleurs de l’entreprise',
          'Clients, chantiers, photos, notes dictées, tâches du jour',
          'Chantiers et rendez-vous du jour sur l’écran du téléphone',
          'Notes et photos gardées même sans réseau',
          'Chacun ne voit que ses chantiers',
          'Toutes tes équipes équipées, en privé',
        ]}
        run={[
          'L’app toujours à jour, tu n’as rien à gérer',
          'Elle suit les évolutions de ton CRM',
          'Un souci ? Réglé sous 48 h',
          '1 nouveauté par mois : client reconnu à l’appel, fiche en arrivant, Siri…',
        ]}
      />

      <FaqSection
        faqs={FAQ_ITEMS}
        title="Les questions des entreprises du BTP."
      />

      <FinalCta
        title={
          <>
            Ton CRM, tu l’as.{' '}
            <Highlight tone="blue">L’app de tes chantiers</Highlight>, c’est 2
            semaines de dev.
          </>
        }
        lead="20 minutes pour voir ce que tes équipes y gagneraient. Réponse franche, même si c’est non."
      />
    </VerticalPage>
  );
}
