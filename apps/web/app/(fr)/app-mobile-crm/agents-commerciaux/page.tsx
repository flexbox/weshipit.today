import {
  ArrowPathIcon,
  BookOpenIcon,
  CameraIcon,
  ClockIcon,
  MapPinIcon,
  PhoneArrowDownLeftIcon,
  RectangleStackIcon,
  ShoppingCartIcon,
  SignalSlashIcon,
  Squares2X2Icon,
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
 * Multi-brand sales agents page of the companion-app offer (hub:
 * /app-mobile-crm). Sections come from components/app-mobile-crm/vertical;
 * the copy here is written for agencies and networks of agents commerciaux
 * multicartes who carry several brands to the same shops.
 */

const SEO: PageSeo = {
  locale: 'fr_FR',
  ogImageKicker: 'App compagnon · Agents commerciaux',
  ogImageSubline: 'iPhone et Android, à ton nom, en 2 semaines',
  ogImageTitle: 'Une seule app pour toutes tes cartes',
  path: '/app-mobile-crm/agents-commerciaux',
  seoDescription:
    'L’app iPhone et Android de ton CRM pour tes agents commerciaux multicartes : historique du magasin sur toutes tes marques en arrivant, commandes prises par marque, photos du rayon, commerçant reconnu à l’appel, même sans réseau. À ton nom, en 2 semaines, 5 000 € HT.',
  seoTitle: 'App mobile CRM pour agents commerciaux multicartes',
};

export const metadata: Metadata = buildMetadata(SEO);

const FAQ_ITEMS = [
  {
    answer:
      'Non, sauf si ton CRM le fait déjà. L’app range chaque commande dans ton CRM, sous la bonne marque. Si ton CRM transmet ensuite les commandes aux marques, par mail ou par export, celles prises dans l’app suivent le même chemin.',
    id: 'faq-agents-1',
    question: 'Les commandes partent directement chez les marques ?',
  },
  {
    answer:
      'Non. L’app affiche ce que ton CRM suit déjà : chiffre par marque, commandes en attente, commissions si tu les calcules dedans. Elle ne fait aucun calcul de son côté.',
    id: 'faq-agents-2',
    question: 'L’app calcule mes commissions ?',
  },
  {
    answer:
      'Oui, si ton CRM les a : catalogues, tarifs et nouvelles collections sont lisibles dans l’app, marque par marque, même sans réseau dans la réserve du magasin. Tu les montres au commerçant sur le téléphone.',
    id: 'faq-agents-3',
    question: 'Je peux montrer les catalogues de chaque marque ?',
  },
  {
    answer:
      'Chaque agent voit ses magasins et ses cartes, avec les mêmes règles d’accès que ton CRM. Quand une carte change de mains ou qu’un secteur se libère, le nouvel agent retrouve l’historique du magasin sur toutes les marques.',
    id: 'faq-agents-4',
    question: 'Qui voit quoi dans l’agence, si une carte change de mains ?',
  },
  ...SHARED_FAQ,
];

const structuredData = buildVerticalStructuredData({
  audience:
    'Agences et réseaux d’agents commerciaux multicartes avec leur propre CRM',
  crumb: 'Agents commerciaux',
  faqs: FAQ_ITEMS,
  seo: SEO,
  serviceName:
    'App mobile compagnon de CRM pour les agents commerciaux multicartes',
});

export default function AppMobileCrmAgentsCommerciauxPage() {
  return (
    <VerticalPage seo={SEO} structuredData={structuredData}>
      <VerticalHero
        crumb="Agents commerciaux"
        title={
          <>
            Une seule app pour{' '}
            <Highlight tone="blue">toutes tes cartes</Highlight>.
          </>
        }
        lead={
          <>
            Ton CRM suit tes magasins, tes marques et tes commandes au bureau.
            L’app compagnon les emmène dans la boutique&nbsp;: tout l’historique
            du magasin sur chaque marque en arrivant, les commandes prises
            marque par marque, les photos du rayon, même sans réseau.
          </>
        }
        secondaryLabel="Voir une journée de tournée"
        visualLabel="Exemple : l’app rappelle l’historique du magasin sur toutes les marques en arrivant, puis garde les commandes par marque et les photos du rayon."
        visual={
          <>
            <MiniArrival
              place="chez Maison Lefebvre"
              detail="3 marques sur 4 · bougies jamais présentées"
            />
            <MiniOutbox
              rows={[
                'Commande · Linge de maison, 14 réf.',
                'Commande · Art de la table, 6 réf.',
                '4 photos · présentoir de Noël',
              ]}
            />
          </>
        }
        proofs={[
          ['2 sem.', 'de dev, toute ton agence équipée'],
          ['0 €', 'par agent'],
          ['100 %', 'à ton nom : code, comptes, marque'],
          ['Toutes', 'tes cartes dans la même app'],
        ]}
      />

      <ProblemSection
        title={
          <>
            Tes agents portent plusieurs cartes.
            <br />
            Ton CRM reste au bureau.
          </>
        }
        lead="Une tournée, c’est 6 ou 7 magasins par jour, et dans chacun plusieurs marques à présenter. C’est là que les informations se perdent."
        items={[
          [
            RectangleStackIcon,
            'Une app par marque',
            'Chaque marque fournit son outil de commande, ou un bon papier. Dans le magasin, on jongle entre trois apps et on ne voit jamais le client en entier.',
          ],
          [
            Squares2X2Icon,
            'La marque oubliée',
            'Le commerçant prend le linge de maison depuis deux ans. Personne ne lui a présenté les bougies. L’info est dans le CRM, pas dans la boutique.',
          ],
          [
            ShoppingCartIcon,
            'Les commandes mélangées',
            'Trois marques sur le même carnet de commande, puis le tri le soir, marque par marque, avant de tout ressaisir.',
          ],
          [
            CameraIcon,
            'Les photos du rayon dans la pellicule',
            'Le présentoir bien installé, la vitrine à refaire : photographiés, puis perdus entre les photos de famille.',
          ],
          [
            PhoneArrowDownLeftIcon,
            '« C’est pour ma commande de la semaine dernière »',
            'Une commerçante appelle depuis son portable. Ton agent ne sait pas qui c’est, ni de quelle marque elle parle.',
          ],
          [
            ArrowPathIcon,
            'Le réassort qui attend',
            'Le magasin a dit « repasse dans un mois pour le réassort ». Noté nulle part, le mois passe, et la commande aussi.',
          ],
        ]}
      />

      <DayTimeline
        eyebrow="Une journée de tournée"
        title={
          <>
            Le téléphone tient toutes les cartes.
            <br />
            Ton agent tient la relation.
          </>
        }
        lead="Voici la journée de Nathalie, agente commerciale multicartes en déco et art de la table dans les Hauts-de-France, avec l’app compagnon de ton CRM dans la poche. Un exemple : chaque app est construite sur ton CRM et ta façon de travailler."
        moments={[
          {
            tag: 'Elle sait où elle va',
            text: 'Avant de démarrer, Nathalie voit ses magasins et ses rendez-vous du jour sur l’écran verrouillé.',
            time: '8:00',
            title: 'Sa tournée, sans déverrouiller',
            visual: (
              <MiniSchedule
                rows={[
                  ['9:00', 'Maison Lefebvre', 'Arras'],
                  ['11:00', 'Jardinerie des Flandres', 'Béthune'],
                  ['15:00', 'L’Atelier Cadeaux', 'Douai'],
                ]}
              />
            ),
          },
          {
            tag: 'Elle arrive préparée',
            text: 'Devant la boutique, une notification rappelle le magasin : dernière commande par marque, réassort promis le mois dernier, et une marque jamais présentée, les bougies.',
            time: '8:55',
            title: 'Le magasin, sur toutes ses marques',
            visual: (
              <MiniArrival
                place="chez Maison Lefebvre"
                detail="Linge 12/10 · Table 03/09 · Bougies : jamais"
              />
            ),
          },
          {
            tag: 'Chaque commande à sa marque',
            text: 'Elle montre la nouvelle collection sur le téléphone, prend la commande de linge, celle d’art de la table, et photographie le présentoir de Noël. Pas de réseau dans la réserve : tout part dès qu’elle ressort.',
            time: '9:30',
            title: 'Deux commandes, deux marques, une visite',
            visual: (
              <MiniOutbox
                rows={[
                  'Commande · Linge de maison, 14 réf.',
                  'Commande · Art de la table, 6 réf.',
                  '4 photos · présentoir de Noël',
                ]}
              />
            ),
          },
          {
            tag: 'Elle reconnaît chaque client',
            text: 'Un numéro inconnu sonne. Sur l’écran d’appel : Sandrine Caron, L’Atelier Cadeaux, réassort bougies en attente. Elle répond avec la date de livraison.',
            time: '12:40',
            title: 'La commerçante appelle, elle sait de quoi elle parle',
            visual: (
              <MiniCall
                name="Sandrine Caron"
                subtitle="L’Atelier Cadeaux · réassort bougies en attente"
              />
            ),
          },
          {
            tag: 'Tout est au même endroit',
            text: 'Une marque envoie son nouveau tarif par mail. Bouton Partager, fiche de la marque : il est rangé, toute l’agence l’a pour les prochaines visites.',
            time: '16:20',
            title: 'Le tarif de la marque, rangé en deux taps',
            visual: <MiniShare file="Tarif-printemps-2027.pdf" />,
          },
          {
            tag: 'Zéro ressaisie',
            text: 'Les commandes sont déjà dans le CRM, rangées par marque, prêtes à envoyer. Nathalie rentre chez elle. Toi, tu vois les visites, les commandes et les commissions que ton CRM suit, le soir même.',
            time: '18:30',
            title: '18:30. Rien à trier.',
            visual: (
              <MiniSummary summary="5 magasins · 7 commandes · 4 marques" />
            ),
          },
        ]}
      />

      <FeatureSection
        title={
          <>
            Faite pour la tournée multicartes,
            <br />
            branchée sur ton CRM.
          </>
        }
        lead="Les mêmes données que ton CRM web, mais pensées pour quelqu’un debout dans une boutique, avec plusieurs marques à présenter en vingt minutes."
        items={[
          [
            MapPinIcon,
            'Le magasin en arrivant',
            'Devant la boutique, l’app rappelle la dernière commande sur chaque marque et celles jamais présentées.',
          ],
          [
            ShoppingCartIcon,
            'Les commandes par marque',
            'Prises pendant la visite, elles sont rangées dans ton CRM sous la bonne marque, sans tri le soir.',
          ],
          [
            BookOpenIcon,
            'Les catalogues dans la poche',
            'Nouvelle collection, tarifs, références : ceux que ton CRM a, marque par marque, à montrer sur place.',
          ],
          [
            CameraIcon,
            'Les photos du rayon',
            'Présentoir, vitrine, linéaire : prises dans l’app, rangées dans la fiche du magasin avec leur date.',
          ],
          [
            ClockIcon,
            'Le réassort qui revient',
            'Le « repasse dans un mois » devient une relance dans ton CRM, et le magasin remonte dans la tournée.',
          ],
          [
            SignalSlashIcon,
            'Sans réseau',
            'Réserve, sous-sol, zone commerciale mal couverte : tout est gardé dans le téléphone puis envoyé.',
          ],
        ]}
      />

      <HonestSection
        title="Tes marques te fournissent déjà une app de prise de commande ?"
        lead={
          <>
            Si une app par marque te convient, garde-les. Cette offre est faite
            pour les agences et les réseaux d’agents multicartes, ou l’agent
            indépendant, qui ont construit leur propre CRM, souvent sur
            Supabase, et qui veulent une seule app pour toutes leurs cartes. Si
            tu te demandes si une PWA suffirait,{' '}
            <Link href="/pwa-vs-react-native" className={inlineLink}>
              le comparatif PWA vs React Native
            </Link>{' '}
            répond fonctionnalité par fonctionnalité.
          </>
        }
      />

      <PricingSection
        lead="Le même prix pour 2 agents ou 30, et pour 3 cartes ou 15 : on ne facture pas au siège."
        launch={[
          'Ton app iPhone et Android, à ton nom et à tes couleurs',
          'Magasins, marques, visites, commandes, photos',
          'Tournée du jour sur l’écran du téléphone',
          'Commandes et photos gardées même sans réseau',
          'Chaque agent ne voit que ses magasins et ses cartes',
          'Toute ton agence équipée, en privé',
        ]}
        run={[
          'L’app toujours à jour, tu n’as rien à gérer',
          'Elle suit les évolutions de ton CRM',
          'Un souci ? Réglé sous 48 h',
          '1 nouveauté par mois : commerçant reconnu à l’appel, magasin en arrivant, Siri…',
        ]}
      />

      <FaqSection
        faqs={FAQ_ITEMS}
        title="Les questions des agents commerciaux multicartes."
      />

      <FinalCta
        title={
          <>
            Ton CRM, tu l’as.{' '}
            <Highlight tone="blue">L’app de toutes tes cartes</Highlight>, c’est
            2 semaines de dev.
          </>
        }
        lead="20 minutes pour voir ce que tes agents y gagneraient. Réponse franche, même si c’est non."
      />
    </VerticalPage>
  );
}
