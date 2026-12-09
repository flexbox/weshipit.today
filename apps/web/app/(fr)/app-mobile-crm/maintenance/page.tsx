import {
  BuildingOfficeIcon,
  ClockIcon,
  DocumentTextIcon,
  MapPinIcon,
  MicrophoneIcon,
  PhoneArrowDownLeftIcon,
  ShoppingCartIcon,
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
 * Maintenance page of the companion-app offer (hub: /app-mobile-crm).
 * Sections come from components/app-mobile-crm/industry; the copy here is
 * written for maintenance and repair companies (heating, cooling, lifts,
 * fire safety) and their technicians.
 */

const SEO: PageSeo = {
  locale: 'fr_FR',
  ogImageKicker: 'App compagnon · Maintenance',
  ogImageSubline: 'iPhone et Android, à ton nom, en 2 semaines',
  ogImageTitle: 'L’app de ton CRM à chaque intervention',
  path: '/app-mobile-crm/maintenance',
  seoDescription:
    'L’app iPhone et Android de ton CRM pour tes techniciens de maintenance : historique de l’équipement en arrivant, rapport d’intervention avec photos signé sur l’écran, pièces à commander notées sur place, client reconnu à l’appel, même sans réseau. À ton nom, en 2 semaines, 5 000 € HT.',
  seoTitle: 'App mobile CRM pour la maintenance et le dépannage',
};

export const metadata: Metadata = buildMetadata(SEO);

const FAQ_ITEMS = [
  {
    answer:
      'L’app remplit le rapport que tu définis avec nous, avec les photos et la signature du client sur l’écran, et le range dans la fiche du client et de l’équipement de ton CRM. Elle ne remplace pas les documents que ta réglementation impose. Si ton CRM les produit déjà, il s’appuie sur les mêmes données.',
    id: 'faq-maint-1',
    question: 'Le rapport rempli dans l’app a une valeur réglementaire ?',
  },
  {
    answer:
      'Non. L’app lit et écrit dans ton CRM, c’est tout. Si le planning des interventions est dans ton CRM, la tournée s’affiche dans l’app. La facturation et la compta restent dans les outils que tu utilises aujourd’hui.',
    id: 'faq-maint-2',
    question: 'Ça remplace notre logiciel de planning ou de facturation ?',
  },
  {
    answer:
      'Oui. L’historique des équipements de la tournée est déjà dans le téléphone. Rapport, photos, signature et pièces à commander attendent dedans, puis partent dans ton CRM dès que le réseau revient.',
    id: 'faq-maint-3',
    question: 'Ça marche en chaufferie ou en local technique, sans réseau ?',
  },
  {
    answer:
      'Oui. Quand le bureau ajoute un dépannage dans ton CRM, il apparaît dans la tournée du technicien, avec la fiche du client et de l’équipement. Une notification peut le prévenir.',
    id: 'faq-maint-4',
    question: 'Les dépannages ajoutés dans la journée arrivent dans l’app ?',
  },
  ...SHARED_FAQ,
];

const structuredData = buildIndustryStructuredData({
  audience:
    'Entreprises de maintenance et de dépannage : chauffage, climatisation, froid, ascenseurs, sécurité incendie',
  crumb: 'Maintenance',
  faqs: FAQ_ITEMS,
  seo: SEO,
  serviceName:
    'App mobile compagnon de CRM pour les techniciens de maintenance et de dépannage',
});

export default function AppMobileCrmMaintenancePage() {
  return (
    <IndustryPage seo={SEO} structuredData={structuredData}>
      <IndustryHero
        crumb="Maintenance"
        title={
          <>
            L’app de ton CRM{' '}
            <Highlight tone="blue">à chaque intervention</Highlight>.
          </>
        }
        lead={
          <>
            Ton CRM suit tes clients, tes contrats d’entretien et tes
            équipements au bureau. L’app compagnon les emmène devant
            l’appareil&nbsp;: l’historique de l’équipement en arrivant, le
            rapport rempli sur place avec photos, les pièces à commander notées
            sur le moment, même sans réseau.
          </>
        }
        secondaryLabel="Voir une journée d’interventions"
        visualLabel="Exemple : l’app rappelle l’historique de l’équipement en arrivant, puis garde les photos, le rapport signé et la pièce à commander pris sans réseau."
        visual={
          <>
            <MiniArrival
              place="chez M. Dubois"
              detail="Chaudière gaz · vanne changée en mars"
            />
            <MiniOutbox
              rows={[
                '4 photos · plaque et brûleur',
                'Rapport · signé sur l’écran',
                'Pièce · joint de brûleur',
              ]}
            />
          </>
        }
        proofs={[
          ['2 sem.', 'de dev, tous tes techniciens équipés'],
          ['0 €', 'par technicien'],
          ['100 %', 'à ton nom : code, comptes, marque'],
          ['Hors ligne', 'en chaufferie comme en local technique'],
        ]}
      />

      <ProblemSection
        title={
          <>
            Tes techniciens sont devant les appareils.
            <br />
            Ton CRM reste au bureau.
          </>
        }
        lead="Une journée, c’est des visites d’entretien et des dépannages qui s’ajoutent en route. C’est là que les informations se perdent."
        items={[
          [
            ClockIcon,
            'L’historique de l’appareil introuvable',
            'Devant la chaudière, le technicien ne sait pas ce qui a été fait la dernière fois ni quelle pièce a déjà été changée.',
          ],
          [
            DocumentTextIcon,
            'Le bon d’intervention sur papier',
            'Rempli à la main, signé sur le capot, puis ressaisi au bureau, s’il n’est pas resté dans la camionnette.',
          ],
          [
            ShoppingCartIcon,
            'La pièce à commander sur un post-it',
            'Une vanne, une carte électronique : notée sur un bout de papier, commandée trois jours plus tard. Le client attend.',
          ],
          [
            PhoneArrowDownLeftIcon,
            '« Ma chaudière est encore en panne »',
            'Un client appelle depuis un numéro inconnu. Ton technicien est sur un toit et ne sait pas de quel appareil il parle.',
          ],
          [
            SignalSlashIcon,
            'Pas de réseau en chaufferie',
            'Sous-sol, local technique, machinerie d’ascenseur : le CRM web ne s’ouvre pas, donc on note plus tard, ou pas du tout.',
          ],
          [
            BuildingOfficeIcon,
            'Le bureau attend les bons pour facturer',
            'Tant que rien n’est saisi, tu ne sais pas quelles interventions sont closes ni quels contrats ont eu leur visite.',
          ],
        ]}
      />

      <DayTimeline
        eyebrow="Une journée d’interventions"
        title={
          <>
            Le téléphone tient le dossier.
            <br />
            Ton technicien tient l’intervention.
          </>
        }
        lead="Voici la journée de Thomas, technicien chauffage et climatisation, avec l’app compagnon de ton CRM dans la poche. Un exemple : chaque app est construite sur ton CRM et ta façon de travailler."
        moments={[
          {
            tag: 'Il sait où il va',
            text: 'Avant de démarrer la camionnette, Thomas voit ses visites d’entretien et ses dépannages du jour sur l’écran verrouillé.',
            time: '7:15',
            title: 'Sa tournée, sans déverrouiller',
            visual: (
              <MiniSchedule
                rows={[
                  ['8:00', 'Entretien · Dubois', 'Lomme'],
                  ['10:30', 'Dépannage PAC', 'Villeneuve-d’Ascq'],
                  ['14:00', 'Contrat · résidence', 'Seclin'],
                ]}
              />
            ),
          },
          {
            tag: 'Il arrive préparé',
            text: 'Devant la maison, une notification rappelle l’équipement : chaudière gaz, modèle et numéro de série, dernière visite il y a un an, vanne trois voies changée en mars.',
            time: '7:55',
            title: 'L’historique de l’appareil l’attend',
            visual: (
              <MiniArrival
                place="chez M. Dubois"
                detail="Chaudière gaz · vue il y a 1 an · vanne en mars"
              />
            ),
          },
          {
            tag: 'Rien ne se perd',
            text: 'Pas de réseau en chaufferie. Il remplit le rapport, photographie la plaque et le brûleur, note le joint à commander. M. Dubois signe sur l’écran. Tout part dès que le réseau revient.',
            time: '9:10',
            title: 'Rapport et pièce, notés sur place',
            visual: (
              <MiniOutbox
                rows={[
                  '4 photos · plaque et brûleur',
                  'Rapport · signé sur l’écran',
                  'Pièce · joint de brûleur à commander',
                ]}
              />
            ),
          },
          {
            tag: 'Il reconnaît chaque client',
            text: 'Un numéro inconnu sonne. Sur l’écran d’appel : Sophie Lambert, pompe à chaleur sous contrat, dernière visite en septembre. Il sait de quel appareil elle parle avant de décrocher.',
            time: '12:10',
            title: 'La cliente appelle pour une panne, il sait quel appareil',
            visual: (
              <MiniCall
                name="Sophie Lambert"
                subtitle="Pompe à chaleur · sous contrat d’entretien"
              />
            ),
          },
          {
            tag: 'Tout est au même endroit',
            text: 'Le fournisseur renvoie par mail le devis de la carte électronique. Bouton Partager, fiche de l’intervention : il est rangé, le bureau peut valider la commande.',
            time: '15:30',
            title: 'Le devis de la pièce, rangé en deux taps',
            visual: <MiniShare file="Devis-carte-électronique.pdf" />,
          },
          {
            tag: 'Zéro ressaisie',
            text: 'Tout est déjà dans le CRM. Thomas rentre chez lui. Toi, tu vois les interventions closes, les rapports et les pièces à commander, le soir même.',
            time: '18:15',
            title: '18:15. Rien à ressaisir.',
            visual: (
              <MiniSummary summary="5 interventions · 4 rapports · 2 pièces" />
            ),
          },
        ]}
      />

      <FeatureSection
        title={
          <>
            Faite pour l’intervention,
            <br />
            branchée sur ton CRM.
          </>
        }
        lead="Les mêmes données que ton CRM web, mais pensées pour quelqu’un accroupi devant une chaudière, une lampe frontale sur la tête."
        items={[
          [
            MapPinIcon,
            'La fiche en arrivant',
            'Sur place, l’app rappelle le client, le contrat et l’équipement à entretenir ou à dépanner.',
          ],
          [
            WrenchScrewdriverIcon,
            'L’historique de chaque appareil',
            'Modèle, numéro de série, visites passées, pièces changées : tout est dans la fiche de l’équipement.',
          ],
          [
            DocumentTextIcon,
            'Le rapport rempli sur place',
            'Avec les photos et la signature du client sur l’écran, rangé dans la fiche du client et de l’équipement.',
          ],
          [
            ShoppingCartIcon,
            'Les pièces à commander',
            'Notées devant l’appareil, elles arrivent au bureau sans attendre le retour du technicien.',
          ],
          [
            MicrophoneIcon,
            'Les notes dictées',
            '« Note pour M. Dubois… » Les mains restent sur l’outil, la note est rangée.',
          ],
          [
            SignalSlashIcon,
            'Sans réseau',
            'Chaufferies, sous-sols, machineries : tout est gardé dans le téléphone puis envoyé.',
          ],
        ]}
      />

      <HonestSection
        title="Ton logiciel d’intervention a déjà une app ?"
        lead={
          <>
            Les logiciels de gestion d’interventions ont souvent leur app. Si
            elle couvre tes techniciens, garde-la. Cette offre est faite pour
            les entreprises de maintenance et de dépannage qui ont construit
            leur propre CRM, souvent sur Supabase, et qui n’ont rien dans la
            poche de leurs techniciens. Si tu te demandes si une PWA suffirait,{' '}
            <Link href="/pwa-vs-react-native" className={inlineLink}>
              le comparatif PWA vs React Native
            </Link>{' '}
            répond fonctionnalité par fonctionnalité.
          </>
        }
      />

      <PricingSection
        lead="Le même prix pour 3 techniciens ou 40 : on ne facture pas au siège."
        launch={[
          'Ton app iPhone et Android, à ton nom et à tes couleurs',
          'Clients, contrats, équipements, interventions, rapports, photos',
          'Tournée du jour sur l’écran du téléphone',
          'Rapports, photos et pièces gardés même sans réseau',
          'Chacun ne voit que ses interventions',
          'Tous tes techniciens équipés, en privé',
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
        title="Les questions des entreprises de maintenance."
      />

      <FinalCta
        title={
          <>
            Ton CRM, tu l’as.{' '}
            <Highlight tone="blue">L’app de tes interventions</Highlight>, c’est
            2 semaines de dev.
          </>
        }
        lead="20 minutes pour voir ce que tes techniciens y gagneraient. Réponse franche, même si c’est non."
      />
    </IndustryPage>
  );
}
