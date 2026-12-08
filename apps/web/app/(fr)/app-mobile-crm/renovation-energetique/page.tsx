import {
  BoltIcon,
  CameraIcon,
  ClipboardDocumentListIcon,
  DocumentCheckIcon,
  FolderOpenIcon,
  MapPinIcon,
  MicrophoneIcon,
  PencilSquareIcon,
  PhoneArrowDownLeftIcon,
  SignalSlashIcon,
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
 * Energy renovation page of the companion-app offer (hub: /app-mobile-crm).
 * Sections come from components/app-mobile-crm/vertical; the copy here is
 * written for heat pump, solar and insulation installers.
 */

const SEO: PageSeo = {
  locale: 'fr_FR',
  ogImageKicker: 'App compagnon · Rénovation énergétique',
  ogImageSubline: 'iPhone et Android, à ton nom, en 2 semaines',
  ogImageTitle: 'L’app de ton CRM, de la visite à la mise en service',
  path: '/app-mobile-crm/renovation-energetique',
  seoDescription:
    'L’app iPhone et Android de ton CRM pour tes visites techniques de pompes à chaleur et de panneaux solaires : fiche du client en arrivant, relevé et photos rangés dans le dossier, devis signé, suivi jusqu’à la mise en service, même sans réseau. À ton nom, en 2 semaines, 5 000 € HT.',
  seoTitle: 'App mobile CRM pour installateurs PAC et solaire',
};

export const metadata: Metadata = buildMetadata(SEO);

const FAQ_ITEMS = [
  {
    answer:
      'Non. L’app ne connaît pas les règles des aides et ne remplace pas la personne qui monte les dossiers. Elle range les relevés, les photos et les documents dans la fiche du client, au moment où ils sont pris. Ton bureau prépare le dossier avec tout sous la main, sans rappeler le technico-commercial.',
    id: 'faq-reno-1',
    question: 'L’app sait si un dossier MaPrimeRénov’ ou CEE sera accepté ?',
  },
  {
    answer:
      'Non. L’app lit et écrit dans ton CRM, c’est tout. Le relevé arrive dans la fiche du client. Le dimensionnement, le chiffrage et la facturation restent dans les outils que tu utilises aujourd’hui.',
    id: 'faq-reno-2',
    question: 'Ça remplace mon logiciel de devis ou de dimensionnement ?',
  },
  {
    answer:
      'Oui, si ton bureau en a une : chaudière, plaque signalétique, tableau électrique, toiture… On l’affiche dans l’app pendant la visite, et ce qui manque se voit avant de quitter le client. Cette liste, c’est toi qui la définis avec ton bureau. L’app ne décide pas de ce qu’un dossier doit contenir.',
    id: 'faq-reno-3',
    question: 'On peut avoir une liste de photos à prendre pendant la visite ?',
  },
  {
    answer:
      'Tu décides qui a un compte. Chacun ne voit que ses clients et ses chantiers, avec les mêmes règles d’accès que ton CRM. Le poseur ajoute ses photos et le PV de mise en service dans la même fiche que la visite technique.',
    id: 'faq-reno-4',
    question: 'Mes poseurs peuvent l’utiliser pour la mise en service ?',
  },
  ...SHARED_FAQ,
];

const structuredData = buildVerticalStructuredData({
  audience:
    'Installateurs de pompes à chaleur, de panneaux solaires et d’isolation',
  crumb: 'Rénovation énergétique',
  faqs: FAQ_ITEMS,
  seo: SEO,
  serviceName:
    'App mobile compagnon de CRM pour les installateurs en rénovation énergétique',
});

export default function AppMobileCrmRenovationEnergetiquePage() {
  return (
    <VerticalPage seo={SEO} structuredData={structuredData}>
      <VerticalHero
        crumb="Rénovation énergétique"
        title={
          <>
            L’app de ton CRM,{' '}
            <Highlight tone="blue">
              de la visite technique à la mise en service
            </Highlight>
            .
          </>
        }
        lead={
          <>
            Ton CRM suit tes clients, tes devis et tes chantiers au bureau.
            L’app compagnon les emmène chez le client&nbsp;: la fiche du projet
            en arrivant, le relevé et les photos de la visite technique rangés
            dans le dossier, le suivi de la pose jusqu’à la mise en service,
            même sans réseau.
          </>
        }
        secondaryLabel="Voir une journée de visites"
        visualLabel="Exemple : l’app rappelle la fiche du client en arrivant, puis garde le relevé et les photos de la visite technique prises sans réseau."
        visual={
          <>
            <MiniArrival
              place="chez M. et Mme Dubois"
              detail="Maison 1975 · chaudière fioul · projet PAC"
            />
            <MiniOutbox
              rows={[
                'Relevé · 120 m², fioul 1998',
                '9 photos · chaudière, tableau, toit',
                'Note · toit plein sud',
              ]}
            />
          </>
        }
        proofs={[
          ['2 sem.', 'de dev, toute ton équipe terrain équipée'],
          ['0 €', 'par technico-commercial ou poseur'],
          ['100 %', 'à ton nom : code, comptes, marque'],
          ['Hors ligne', 'à la cave comme dans les combles'],
        ]}
      />

      <ProblemSection
        title={
          <>
            Tes visites techniques se font chez le client.
            <br />
            Ton CRM reste au bureau.
          </>
        }
        lead="Un projet de pompe à chaleur ou de panneaux solaires passe par une visite, un devis, un dossier d’aides, une pose et une mise en service. À chaque étape, des informations se perdent entre le terrain et le bureau."
        items={[
          [
            PencilSquareIcon,
            'Le relevé sur un carnet',
            'Surface, chaudière existante, tableau électrique, orientation du toit : notés à la main, ressaisis au bureau pour le devis. Un chiffre oublié, et il faut rappeler le client.',
          ],
          [
            CameraIcon,
            'Les photos du dossier dans la pellicule',
            'La chaudière avant dépose, sa plaque signalétique, le compteur : le bureau en a besoin pour le dossier MaPrimeRénov’ ou CEE. Elles sont dans le téléphone de quelqu’un, au milieu des autres.',
          ],
          [
            FolderOpenIcon,
            'Le dossier incomplet, vu une semaine plus tard',
            'Une photo manque, ou un document du client. Le bureau s’en rend compte en préparant le dossier, et il faut repasser ou relancer.',
          ],
          [
            DocumentCheckIcon,
            'Le devis signé dans une boîte mail',
            'Le client renvoie le devis signé par mail. Il attend que quelqu’un le range, et la pose n’est pas planifiée.',
          ],
          [
            PhoneArrowDownLeftIcon,
            '« C’est pour ma pompe à chaleur »',
            'Un client appelle depuis un numéro inconnu. Ton technico-commercial ne sait pas s’il en est à la visite, au devis ou à la mise en service.',
          ],
          [
            SignalSlashIcon,
            'Pas de réseau à la cave',
            'Là où sont la chaudière et le tableau électrique, le CRM web ne s’ouvre pas. Alors on note ailleurs, ou on ne note pas.',
          ],
        ]}
      />

      <DayTimeline
        eyebrow="Une journée de visites"
        title={
          <>
            Le téléphone tient le dossier.
            <br />
            Ton équipe tient le projet.
          </>
        }
        lead="Voici la journée de Sophie, technico-commerciale chez un installateur de pompes à chaleur et de panneaux solaires, avec l’app compagnon de ton CRM dans la poche. Un exemple : chaque app est construite sur ton CRM et ta façon de travailler."
        moments={[
          {
            tag: 'Elle sait où elle va',
            text: 'Avant de partir, Sophie voit ses visites et ses rendez-vous du jour sur l’écran verrouillé.',
            time: '7:45',
            title: 'Sa journée, sans déverrouiller',
            visual: (
              <MiniSchedule
                rows={[
                  ['8:30', 'Visite technique Dubois', 'Marcq-en-Barœul'],
                  ['11:00', 'Présentation devis', 'Wasquehal'],
                  ['16:00', 'Mise en service PAC', 'Roubaix'],
                ]}
              />
            ),
          },
          {
            tag: 'Elle arrive préparée',
            text: 'Devant la maison, une notification rappelle le projet : maison de 1975, chaudière fioul, demande de pompe à chaleur air-eau faite sur le site.',
            time: '8:25',
            title: 'La fiche du client l’attend',
            visual: (
              <MiniArrival
                place="chez M. et Mme Dubois"
                detail="Maison 1975 · chaudière fioul · PAC air-eau"
              />
            ),
          },
          {
            tag: 'Rien ne se perd',
            text: 'Pas de réseau à la cave. Elle note la surface, photographie la chaudière et sa plaque, le tableau électrique et le toit, puis dicte l’orientation. Tout part dans la fiche du client dès que le réseau revient.',
            time: '9:10',
            title: 'Relevé et photos, pris sur place',
            visual: (
              <MiniOutbox
                rows={[
                  'Relevé · 120 m², fioul 1998',
                  '9 photos · chaudière, tableau, toit',
                  'Note · toit plein sud, 30°',
                ]}
              />
            ),
          },
          {
            tag: 'Elle reconnaît chaque client',
            text: 'Un numéro inconnu sonne. Sur l’écran d’appel : Isabelle Roussel, 9 panneaux solaires, pose prévue le 16. Elle répond avec la date.',
            time: '12:30',
            title: 'La cliente appelle, Sophie sait où en est son projet',
            visual: (
              <MiniCall
                name="Isabelle Roussel"
                subtitle="Panneaux solaires · pose prévue le 16"
              />
            ),
          },
          {
            tag: 'Tout est au même endroit',
            text: 'Le devis présenté à Wasquehal revient signé par mail. Bouton Partager, fiche du client : il est rangé, le bureau peut préparer le dossier d’aides et planifier la pose.',
            time: '14:20',
            title: 'Le devis signé, rangé en deux taps',
            visual: <MiniShare file="Devis-PAC-signé.pdf" />,
          },
          {
            tag: 'Le suivi continue',
            text: 'À Roubaix, la pompe à chaleur posée la semaine dernière est mise en service. Photos de l’installation et PV vont dans la même fiche que la visite technique.',
            time: '16:30',
            title: 'Mise en service, photos et PV rangés',
            visual: (
              <MiniOutbox
                rows={[
                  '5 photos · unité extérieure, ballon',
                  'PV de mise en service',
                  'Note · réglages expliqués au client',
                ]}
              />
            ),
          },
          {
            tag: 'Zéro ressaisie',
            text: 'Tout est déjà dans le CRM. Sophie rentre chez elle. Toi, tu vois les visites, les devis signés et les mises en service de la journée, le soir même.',
            time: '18:30',
            title: '18:30. Rien à ressaisir.',
            visual: (
              <MiniSummary summary="3 clients · 14 photos · 1 devis signé" />
            ),
          },
        ]}
      />

      <FeatureSection
        title={
          <>
            Faite pour la visite technique,
            <br />
            branchée sur ton CRM.
          </>
        }
        lead="Les mêmes données que ton CRM web, mais pensées pour quelqu’un à genoux devant une chaudière ou sur une échelle, souvent sans réseau."
        items={[
          [
            MapPinIcon,
            'La fiche en arrivant',
            'Devant la maison, l’app rappelle le client, le projet et son étape : visite, devis, pose ou mise en service.',
          ],
          [
            ClipboardDocumentListIcon,
            'Le relevé de la visite',
            'Surface, chauffage existant, tableau électrique, toiture : saisis sur place dans la fiche, prêts pour le devis au bureau.',
          ],
          [
            CameraIcon,
            'Les photos rangées dans le dossier',
            'Prises dans l’app, rangées dans la fiche du client avec leur date. Le bureau les retrouve quand il prépare le dossier d’aides.',
          ],
          [
            MicrophoneIcon,
            'Les notes dictées',
            '« Note pour le dossier Dubois… » L’accès au toit, la place de l’unité extérieure, rangés sans sortir le carnet.',
          ],
          [
            BoltIcon,
            'Le suivi jusqu’à la mise en service',
            'Pose, photos de l’installation, PV de mise en service : tout va dans la fiche ouverte à la visite.',
          ],
          [
            SignalSlashIcon,
            'Sans réseau',
            'Cave, combles, chaufferie : tout est gardé dans le téléphone puis envoyé.',
          ],
        ]}
      />

      <HonestSection
        title="Ton logiciel de devis ou de dossiers d’aides a déjà une app ?"
        lead={
          <>
            Si elle couvre les visites techniques et le suivi de tes chantiers,
            garde-la. Cette offre est faite pour les installateurs qui ont
            construit leur propre CRM, souvent sur Supabase, et qui n’ont rien
            dans la poche de leurs technico-commerciaux. L’app ne monte pas les
            dossiers d’aides et ne vérifie pas leur éligibilité&nbsp;: elle
            range les photos et les documents dans la fiche du client, pour que
            ton bureau ait tout sous la main. Si tu te demandes si une PWA
            suffirait,{' '}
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
          'Clients, visites techniques, relevés, photos, devis, mises en service',
          'Visites et rendez-vous du jour sur l’écran du téléphone',
          'Relevés et photos gardés même sans réseau',
          'Chacun ne voit que ses clients',
          'Tes technico-commerciaux et tes poseurs équipés, en privé',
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
        title="Les questions des installateurs en rénovation énergétique."
      />

      <FinalCta
        title={
          <>
            Ton CRM, tu l’as.{' '}
            <Highlight tone="blue">L’app de tes visites techniques</Highlight>,
            c’est 2 semaines de dev.
          </>
        }
        lead="20 minutes pour voir ce que ton équipe terrain y gagnerait. Réponse franche, même si c’est non."
      />
    </VerticalPage>
  );
}
