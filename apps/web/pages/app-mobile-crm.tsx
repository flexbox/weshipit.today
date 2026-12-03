import { Avatar, Button } from '@weshipit/ui';

import Head from 'next/head';
import { useState, type ReactNode } from 'react';
import s from '../components/app-mobile-crm/app-mobile-crm.module.css';
import { Layout } from '../components/layout';
import { linksApi } from '../utils/links';

const CTA_LABEL = 'Réserver un diagnostic de 20 min';
const CTA_LABEL_SHORT = 'Réserver un diagnostic';
const CTA_URL = linksApi.cal.ONBOARDING;

const LAUNCH_PRICE = 5000;
/** Same Gravatar as the home page. */
const DAVID_EMAIL = 'dleuliette@gmail.com';
const PAGE_URL = 'https://weshipit.today/app-mobile-crm';

/** Joins CSS module class names: cx('card', 'pain') */
const cx = (...names: Array<string | false | undefined>) =>
  names
    .filter(Boolean)
    .map((name) => s[name as string])
    .join(' ');

const eur = (n: number) =>
  `${Math.round(n).toLocaleString('fr-FR').replace(/ /g, ' ')} €`;

const faqs = [
  {
    answer:
      "Au bureau, ton CRM web suffit. Sur le terrain, il faut un outil qui te prévient au bon moment, garde tes notes sans réseau et s'ouvre d'un regard. C'est ça, l'app compagnon. Et si on pense qu'elle ne t'apportera rien, on te le dit au premier appel.",
    question: 'Pourquoi pas juste mon CRM sur le téléphone ?',
  },
  {
    answer:
      "Justement. Trois boutons, un lien pour l'installer, cinq minutes pour la prendre en main. Si c'est plus compliqué que d'envoyer un SMS, on l'a mal faite.",
    question: "Mon équipe n'est pas très « appli »…",
  },
  {
    answer:
      'Presque rien : ouvrir tes comptes Apple et Google à ton nom, et on le fait ensemble en 30 minutes de visio. Le reste, on s’en charge.',
    question: "J'ai quelque chose à faire de technique ?",
  },
  {
    answer:
      "Oui. L'app se branche directement sur ta base Supabase, avec les mêmes comptes et les mêmes données que ton CRM web. Si ta base est ailleurs, on te le dit franchement au premier appel.",
    question: 'Mon CRM doit être sur Supabase ?',
  },
  {
    answer:
      'Non. Elle est construite pour ton CRM et ton métier, à ton nom. Elle t’appartient.',
    question: "C'est une app générique avec mon logo ?",
  },
  {
    answer: 'Non. Elle est privée : seule ton équipe peut l’installer.',
    question: 'Tout le monde pourra la télécharger ?',
  },
  {
    answer:
      "L'app lit les mêmes données. Une nouveauté côté CRM, un nouvel écran dans l'app : c'est compris dans l'abonnement.",
    question: 'Et si je fais évoluer mon CRM ?',
  },
  {
    answer:
      "Tu gardes tout, l'app continue de tourner. Il faudra juste quelqu'un pour une mise à jour une à deux fois par an.",
    question: "Et si j'arrête après le lancement ?",
  },
];

function CheckMark({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

function CrossMark() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M7 7l10 10M17 7L7 17" />
    </svg>
  );
}

function CircleCheck() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12.5l2.7 2.7L16 9.8" />
    </svg>
  );
}

function ShieldCheck() {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3z" />
      <path d="M8.5 12l2.5 2.5 4.5-5" />
    </svg>
  );
}

function SectionHead({
  center = true,
  eyebrow,
  lead,
  title,
}: {
  center?: boolean;
  eyebrow: string;
  lead?: string;
  title: ReactNode;
}) {
  return (
    <div className={center ? s.center : undefined}>
      <div className={s.eyebrow}>{eyebrow}</div>
      <h2 className={s.title}>{title}</h2>
      {lead && <p className={s.lead}>{lead}</p>}
    </div>
  );
}

function ShareSheet({ second }: { second: [string, string] }) {
  const targets: Array<[string, string]> = [
    ['✉️', 'Mail'],
    second,
    ['C', 'Ton CRM'],
    ['📁', 'Fichiers'],
  ];
  return (
    <div className={s.share}>
      {targets.map(([icon, label]) => (
        <div
          key={label}
          className={cx('shareTarget', label === 'Ton CRM' && 'shareMe')}
        >
          <span className={s.shareIcon} aria-hidden="true">
            {icon}
          </span>
          {label}
        </div>
      ))}
    </div>
  );
}

function MapIllustration({
  height,
  withDot,
}: {
  height?: number;
  withDot?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 340 150"
      width="100%"
      height={height}
      style={{ background: 'var(--bg)', display: 'block' }}
      aria-hidden="true"
    >
      <g stroke="var(--line)" strokeWidth="10" fill="none">
        <path d="M0 40H340M0 110H340M80 0V150M240 0V150" />
      </g>
      <circle
        cx="160"
        cy="75"
        r="52"
        fill="rgba(21,93,252,.10)"
        stroke="rgba(21,93,252,.45)"
        strokeDasharray="5 5"
      />
      <circle cx="160" cy="75" r="26" fill="rgba(21,93,252,.15)" />
      <path
        d="M160 52c-10 0-17 7-17 16 0 12 17 27 17 27s17-15 17-27c0-9-7-16-17-16z"
        fill="#155dfc"
      />
      <circle cx="160" cy="68" r="6" fill="#fff" />
      {withDot && (
        <circle
          cx="205"
          cy="92"
          r="8"
          fill="#00c758"
          stroke="#fff"
          strokeWidth="3"
        />
      )}
    </svg>
  );
}

function Hero() {
  const proofs = [
    ['2 sem.', 'toute l’équipe équipée'],
    ['0 €', 'par utilisateur'],
    ['100 %', 'à ton nom : code, comptes, marque'],
    ['5 min', 'de prise en main'],
  ];

  return (
    <>
      <header className={s.gridBg}>
        <div className={s.wrap}>
          <div className={s.hero}>
            <div>
              <span className={s.badge}>
                <span className={s.dot} />
                Pour les CRM codés avec Claude, sur Supabase
              </span>
              <h1>
                Tu as vibe codé ton CRM.
                <br />
                Je te fais{' '}
                <span className={s.underline}>
                  l’app compagnon.
                  <svg
                    viewBox="0 0 200 12"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M2 9C50 3 150 2 198 7"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>
              <p className={s.sub}>
                Ton CRM est parfait au bureau. Ton app compagnon l’emmène sur le
                terrain&nbsp;: tes commerciaux préparent chaque rendez-vous,
                notent tout sur le moment et n’oublient plus une relance.
                Résultat&nbsp;: plus de deals signés.
              </p>
              <div className={s.ctas}>
                <Button as="a" href="#roi" size="xl" variant="primary">
                  Calculer mon ROI
                </Button>
                <Button as="a" href="#journee" size="xl" variant="outline">
                  Voir une journée avec l’app
                </Button>
              </div>
              <div className={s.trust}>
                <Avatar
                  className={s.avatar}
                  email={DAVID_EMAIL}
                  name="David Leuliette"
                  size={40}
                />
                <span>
                  <b>David Leuliette</b>, 10 ans à créer des apps mobiles.
                  <br />
                  Ton app, ta marque, toute ton équipe équipée en 2 semaines.
                </span>
              </div>
            </div>

            <div
              className={s.stage}
              role="img"
              aria-label="Deux téléphones : un appel entrant de Pierre Dupont avec le contexte du CRM, et un écran verrouillé avec les rendez-vous du jour et les notifications de ton CRM."
            >
              <div className={s.glow} />
              <div className={cx('phone', 'phoneBack')}>
                <div className={cx('screen', 'callScreen')}>
                  <div className={s.island} />
                  <div className={s.callLabel}>Appel entrant · mobile</div>
                  <div className={s.callName}>Pierre Dupont</div>
                  <div className={s.callCompany}>
                    Boulangerie Dupont · Lille
                  </div>
                  <div className={s.callContext}>
                    <div className={s.callContextKey}>Depuis ton CRM</div>
                    Devis de 4 800 € envoyé le 2/12.
                    <br />
                    Relance prévue jeudi.
                  </div>
                  <div className={s.callButtons}>
                    <div className={cx('callButton', 'callDecline')}>
                      <svg
                        width="26"
                        height="26"
                        viewBox="0 0 24 24"
                        fill="#fff"
                      >
                        <path d="M12 9c-1.6 0-3.15.25-4.6.72v3.1c0 .39-.23.74-.56.9-.98.49-1.87 1.12-2.66 1.85a.98.98 0 0 1-1.4-.03L.29 13.08a1 1 0 0 1 0-1.41C3.34 8.78 7.46 7 12 7s8.66 1.78 11.71 4.67a1 1 0 0 1 0 1.41l-2.48 2.46a.98.98 0 0 1-1.4.03c-.79-.73-1.69-1.36-2.67-1.85a1 1 0 0 1-.56-.9v-3.1C15.15 9.25 13.6 9 12 9z" />
                      </svg>
                    </div>
                    <div className={cx('callButton', 'callAccept')}>
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="#fff"
                      >
                        <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1L6.6 10.8z" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              <div className={cx('phone', 'phoneFront')}>
                <div className={cx('screen', 'lock')}>
                  <div className={s.island} />
                  <div className={s.clock}>9:41</div>
                  <div className={s.date}>mardi 8 décembre</div>
                  <div className={s.widget}>
                    <div className={s.widgetHead}>
                      <span>Ton CRM</span>
                      <span>Aujourd’hui</span>
                    </div>
                    <div className={s.widgetRow}>
                      <span className={s.widgetBar} />
                      <div>
                        <b>10:00 · Boulangerie Dupont</b>
                        <span>Lille · relance devis</span>
                      </div>
                    </div>
                    <div className={s.widgetRow}>
                      <span className={cx('widgetBar', 'widgetBarBlue')} />
                      <div>
                        <b>14:30 · Sophie Martin</b>
                        <span>Roubaix · démo</span>
                      </div>
                    </div>
                  </div>
                  <div className={s.notif}>
                    <div className={s.appIcon}>C</div>
                    <div>
                      <div className={s.notifTop}>
                        <span>TON CRM</span>
                        <span>maintenant</span>
                      </div>
                      <b>Tu es chez Boulangerie Dupont</b>
                      <span className={s.notifBody}>
                        Dernier échange : devis envoyé le 2/12. Ouvrir la fiche
                        ?
                      </span>
                    </div>
                  </div>
                  <div className={cx('notif', 'notifLate')}>
                    <div className={s.appIcon}>C</div>
                    <div>
                      <div className={s.notifTop}>
                        <span>TON CRM</span>
                        <span>il y a 2 min</span>
                      </div>
                      <b>3 notes synchronisées ✓</b>
                      <span className={s.notifBody}>
                        Prises sans réseau, envoyées dès le retour de la 4G.
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className={cx('float', 'floatOne')}>
                <span className={s.floatIcon}>
                  <CircleCheck />
                </span>
                <span>
                  +6 notes par jour<small>saisies sur le terrain</small>
                </span>
              </div>
              <div className={cx('float', 'floatTwo')}>
                <span className={s.floatIcon}>
                  <CheckMark size={18} />
                </span>
                <span>
                  0 relance oubliée<small>rappel au bon moment</small>
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className={s.proofbar}>
        <div className={cx('wrap', 'proofbarInner')}>
          {proofs.map(([value, label]) => (
            <div key={value} className={s.proof}>
              <b>{value}</b>
              {label}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function Probleme() {
  const pains = [
    [
      '20 min',
      'de ressaisie chaque soir',
      'Les notes du jour restent sur un carnet ou dans la tête. Une partie n’arrive jamais dans le CRM.',
    ],
    [
      '3 taps',
      'pour retrouver une fiche… quand ça marche',
      'Zoom, session expirée, mot de passe à retaper sur un parking. Résultat : on n’ouvre pas la fiche avant d’entrer.',
    ],
    [
      '0',
      'app dans la poche',
      'Avec Claude, tu as codé un super CRM web. Mais une vraie app sur le téléphone de ton équipe, c’est un autre métier.',
    ],
  ];

  return (
    <section className={s.section}>
      <div className={s.wrap}>
        <SectionHead
          eyebrow="Le problème"
          title={
            <>
              Ton CRM est taillé pour ton métier.
              <br />
              Sur le terrain, il ne suit pas.
            </>
          }
          lead="Tu l’as construit en quelques semaines. Il fait exactement ce dont ton équipe a besoin… tant qu’elle est derrière un écran."
        />
        <div className={s.pains}>
          {pains.map(([value, title, text]) => (
            <div key={value} className={cx('card', 'pain')}>
              <div className={s.painNumber}>{value}</div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Journee() {
  const moments: Array<{
    tag: string;
    text: string;
    time: string;
    title: string;
    visual: ReactNode;
  }> = [
    {
      tag: 'Elle sait où elle va',
      text: 'Café en main, Julie voit ses rendez-vous du jour sur l’écran verrouillé. Rien à ouvrir, rien à chercher.',
      time: '8:45',
      title: 'Sa journée, sans déverrouiller',
      visual: (
        <div className={cx('mini', 'miniBlue')}>
          <div className={s.miniKey}>Ton CRM · Aujourd’hui</div>
          {[
            ['10:00', 'Boulangerie Dupont', 'Lille'],
            ['14:30', 'Sophie Martin', 'Roubaix'],
            ['16:00', 'Garage Lemaire', 'Tourcoing'],
          ].map(([time, name, city]) => (
            <div key={time} className={cx('queueRow', 'queueRowBright')}>
              <span>
                <b>{time}</b> {name}
              </span>
              <span style={{ opacity: 0.7 }}>{city}</span>
            </div>
          ))}
        </div>
      ),
    },
    {
      tag: 'Elle arrive préparée',
      text: 'Devant la boulangerie, une notification lui rappelle le contexte : devis de 4 800 € envoyé le 2/12, relance prévue. Elle entre préparée.',
      time: '9:58',
      title: 'Elle arrive, la fiche l’attend',
      visual: (
        <div
          className={cx('mini', 'miniLight')}
          style={{ overflow: 'hidden', padding: 0 }}
        >
          <MapIllustration withDot />
          <div
            style={{
              alignItems: 'center',
              display: 'flex',
              gap: 10,
              padding: '12px 14px',
            }}
          >
            <span className={s.appIcon} style={{ height: 28, width: 28 }}>
              C
            </span>
            <span>
              <b>Tu es chez Boulangerie Dupont</b>
              <br />
              <span className={s.slate} style={{ fontSize: 12 }}>
                Devis 4 800 € · relance jeudi
              </span>
            </span>
          </div>
        </div>
      ),
    },
    {
      tag: 'Rien ne se perd',
      text: 'Pas de réseau dans le parking ? Elle dicte sa note et range le téléphone. Elle arrive dans le CRM toute seule, dès que le réseau revient.',
      time: '10:40',
      title: 'Note prise au sous-sol, envoyée toute seule',
      visual: (
        <div className={cx('mini', 'miniDark')}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span className={s.miniKey}>File d’envoi</span>
            <span style={{ fontSize: 11, opacity: 0.6 }}>📶 réseau revenu</span>
          </div>
          {[
            'Note · Boulangerie Dupont',
            'Photo vitrine',
            'Tâche · rappeler jeudi',
          ].map((row) => (
            <div key={row} className={s.queueRow}>
              <span>{row}</span>
              <span className={cx('status', 'statusOk')}>Envoyée</span>
            </div>
          ))}
        </div>
      ),
    },
    {
      tag: 'Elle reconnaît chaque client',
      text: 'Un numéro inconnu sonne. Sur l’écran d’appel : Pierre Dupont, Boulangerie Dupont, devis en cours. Elle décroche par son prénom.',
      time: '14:10',
      title: 'Le client rappelle, elle sait qui c’est',
      visual: (
        <div className={cx('mini', 'miniCall')}>
          <div style={{ fontSize: 11, opacity: 0.6 }}>Appel entrant</div>
          <div className={s.callName} style={{ fontSize: 24, marginTop: 4 }}>
            Pierre Dupont
          </div>
          <div style={{ fontSize: 12, opacity: 0.8 }}>
            Boulangerie Dupont · devis 4 800 €
          </div>
          <div className={s.callDots}>
            <span style={{ background: '#fb2c36' }} />
            <span style={{ background: '#00c758' }} />
          </div>
        </div>
      ),
    },
    {
      tag: 'Tout est au même endroit',
      text: 'Le client renvoie le devis signé par mail. Bouton Partager, choix de la fiche Dupont : il est dans le CRM.',
      time: '16:20',
      title: 'Le devis signé, rangé en deux taps',
      visual: (
        <div className={cx('mini', 'miniLight')}>
          <div className={cx('miniKey', 'slate')}>
            Partager « Devis-signé.pdf »
          </div>
          <div style={{ marginTop: 12 }}>
            <ShareSheet second={['💬', 'Messages']} />
          </div>
        </div>
      ),
    },
    {
      tag: 'Zéro ressaisie',
      text: 'Tout est déjà dans le CRM. Elle rentre chez elle. Toi, tu as un pipeline à jour et tu sais exactement où en est chaque deal.',
      time: '18:00',
      title: '18:00. Rien à ressaisir.',
      visual: (
        <div
          className={cx('mini', 'miniLight')}
          style={{ alignItems: 'center', display: 'flex', gap: 14 }}
        >
          <span
            className={s.floatIcon}
            style={{ borderRadius: 12, height: 46, width: 46 }}
          >
            <CheckMark size={24} />
          </span>
          <span>
            <b className={s.callName} style={{ fontSize: 18 }}>
              6 notes · 2 tâches · 1 devis
            </b>
            <br />
            <span className={s.slate} style={{ fontSize: 13 }}>
              saisis sur le terrain aujourd’hui
            </span>
          </span>
        </div>
      ),
    },
  ];

  return (
    <section className={cx('section', 'alt')} id="journee">
      <div className={s.wrap}>
        <SectionHead
          eyebrow="Une journée avec ton app"
          title={
            <>
              Le téléphone travaille.
              <br />
              Ton commercial vend.
            </>
          }
          lead="Voici la journée de Julie, commerciale terrain, avec ton app compagnon dans la poche."
        />
        <ol className={s.day}>
          {moments.map((moment) => (
            <li key={moment.time} className={s.slot}>
              <div className={s.slotText}>
                <h3>{moment.title}</h3>
                <p>{moment.text}</p>
                <span className={s.tag}>{moment.tag}</span>
              </div>
              <span className={s.time}>{moment.time}</span>
              <div className={s.visual}>{moment.visual}</div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Benefices() {
  return (
    <section className={s.section}>
      <div className={s.wrap}>
        <SectionHead
          center={false}
          eyebrow="Ce que ça change pour ton équipe"
          title={
            <>
              Plus de temps à vendre.
              <br />
              Moins de temps à saisir.
            </>
          }
        />
        <div className={s.bento}>
          <div className={cx('card', 'bentoItem', 'span3')}>
            <div className={cx('illustration', 'illustrationCall')}>
              <div style={{ fontSize: 11, opacity: 0.6 }}>Appel entrant</div>
              <div className={s.callName} style={{ fontSize: 26 }}>
                Pierre Dupont
              </div>
              <div style={{ fontSize: 12, opacity: 0.8 }}>
                Boulangerie Dupont · client depuis 2023
              </div>
            </div>
            <h3>Il appelle, tu sais qui c’est</h3>
            <p>
              Nom, société et dernier échange s’affichent avant de décrocher.
              Plus jamais de « euh… c’est de la part de ? ».
            </p>
          </div>

          <div className={cx('card', 'bentoItem', 'span3')}>
            <div className={s.illustration}>
              <MapIllustration height={150} />
            </div>
            <h3>Chaque rendez-vous préparé</h3>
            <p>
              En arrivant chez un client, l’app rappelle le contexte : dernier
              échange, devis en cours, prochaine étape.
            </p>
          </div>

          <div className={cx('card', 'bentoItem', 'span2')}>
            <div className={cx('illustration', 'illustrationQueue')}>
              <div>
                <span>Note Dupont</span>
                <span className={cx('status', 'statusWait')}>En attente</span>
              </div>
              <div>
                <span>Photo vitrine</span>
                <span className={cx('status', 'statusOkLight')}>Envoyée</span>
              </div>
            </div>
            <h3>Zéro note perdue</h3>
            <p>Même sans réseau, tout est gardé puis envoyé.</p>
          </div>

          <div className={cx('card', 'bentoItem', 'span2')}>
            <div className={cx('illustration', 'illustrationBlue')}>
              <div className={s.miniKey} style={{ opacity: 0.8 }}>
                Aujourd’hui
              </div>
              <div style={{ fontSize: 14 }}>
                <b>10:00</b> Dupont
              </div>
              <div style={{ fontSize: 14 }}>
                <b>14:30</b> Martin
              </div>
            </div>
            <h3>La journée en un coup d’œil</h3>
            <p>
              Les rendez-vous du jour, directement sur l’écran du téléphone.
            </p>
          </div>

          <div className={cx('card', 'bentoItem', 'span2')}>
            <div className={s.illustration}>
              <div className={s.orb} />
              <div className={s.bubble}>« Note pour Dupont… »</div>
            </div>
            <h3>Les mains sur le volant</h3>
            <p>« Dis Siri, note pour Dupont. » La note est rangée.</p>
          </div>

          <div className={cx('card', 'bentoItem', 'span4', 'bentoWide')}>
            <div className={s.illustration}>
              <ShareSheet second={['🖼️', 'Photos']} />
            </div>
            <div>
              <h3>Tout finit dans le CRM</h3>
              <p>
                Un mail, un devis signé, une photo de chantier : un bouton,
                c’est rangé dans la bonne fiche.
              </p>
            </div>
          </div>

          <div
            className={cx('card', 'bentoItem', 'span2', 'bentoStat')}
            style={{ justifyContent: 'center' }}
          >
            <div className={s.bigStat}>1 regard</div>
            <h3>Et c’est ouvert</h3>
            <p>Face ID : plus jamais de mot de passe retapé sur un parking.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Comparaison() {
  const web: Array<[boolean, string]> = [
    [true, 'Toutes tes données, toutes tes vues'],
    [true, 'Notifications, même en version « ajoutée à l’écran d’accueil »'],
    [
      false,
      'Sur le téléphone : zoom, session qui saute, mot de passe à retaper',
    ],
    [false, 'Ne fait rien tant qu’on ne l’ouvre pas'],
    [
      false,
      'Ne reconnaît pas l’appel du client, ne rappelle rien en arrivant chez lui',
    ],
  ];
  const app = [
    'Les mêmes données, branchées sur ton CRM',
    'Installée en un lien par toute l’équipe',
    'Te prévient au bon moment : en arrivant chez le client, quand il appelle',
    'Notes dictées, envoyées même sans réseau',
    'Ouverte d’un regard, rapide, agréable',
  ];

  return (
    <section className={cx('section', 'alt')}>
      <div className={s.wrap}>
        <SectionHead
          eyebrow="On est honnêtes"
          title={
            <>
              « Mon CRM sur le téléphone,
              <br />
              ça ne suffit pas&nbsp;? »
            </>
          }
          lead="Parfois, si. Si ton équipe travaille surtout au bureau, garde ton CRM web : on te le dira dès le premier appel. Mais sur le terrain, la différence est nette."
        />
        <div className={s.compare}>
          <div className={cx('card', 'column', 'columnWeb')}>
            <h3>
              Ton CRM web <span className={s.pill}>parfait au bureau</span>
            </h3>
            <ul>
              {web.map(([ok, text]) => (
                <li key={text}>
                  <span className={ok ? s.acc : s.danger}>
                    {ok ? <CheckMark /> : <CrossMark />}
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>
          <div className={cx('card', 'column', 'columnApp')}>
            <h3>
              Ton app compagnon{' '}
              <span className={cx('pill', 'pillBlue')}>
                faite pour le terrain
              </span>
            </h3>
            <ul>
              {app.map((text) => (
                <li key={text}>
                  <span className={s.acc}>
                    <CheckMark />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function Adoption() {
  const items = [
    [
      '🔗',
      '1 lien',
      'Chaque commercial reçoit un lien et installe l’app en une minute.',
    ],
    ['⏱️', '5 minutes', 'De prise en main. Trois boutons, pas de formation.'],
    [
      '🛟',
      'On s’en occupe',
      'Mises à jour, nouveaux iPhone, petits soucis : tu n’as rien à gérer.',
    ],
  ];

  return (
    <section className={s.section} id="adoption">
      <div className={s.wrap}>
        <SectionHead
          eyebrow="Adoption"
          title={
            <>
              Une app que ton équipe
              <br />
              va vraiment utiliser.
            </>
          }
          lead="Le meilleur CRM du monde ne sert à rien s’il reste fermé. L’app compagnon est pensée pour des commerciaux pressés, pas pour des informaticiens."
        />
        <div className={cx('own', 'ownThree')}>
          {items.map(([icon, title, text]) => (
            <div key={title} className={cx('card', 'ownCard')}>
              <span className={s.ownIcon} aria-hidden="true">
                {icon}
              </span>
              <b>{title}</b>
              <span>{text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

type RoiKey = 'n' | 'r' | 'v' | 'c' | 'd' | 'm';

const roiFields: Array<{
  format: (v: number) => string;
  id: RoiKey;
  label: string;
  max: number;
  min: number;
  step: number;
}> = [
  {
    format: String,
    id: 'n',
    label: 'Commerciaux terrain',
    max: 50,
    min: 2,
    step: 1,
  },
  {
    format: (v) => `${v} min`,
    id: 'r',
    label: 'Minutes de ressaisie par jour',
    max: 60,
    min: 0,
    step: 5,
  },
  {
    format: String,
    id: 'v',
    label: 'Rendez-vous ou appels par jour',
    max: 15,
    min: 0,
    step: 1,
  },
  {
    format: (v) => `${v} €/h`,
    id: 'c',
    label: 'Coût chargé horaire',
    max: 100,
    min: 25,
    step: 5,
  },
  {
    format: String,
    id: 'd',
    label: 'Deals sauvés par mois',
    max: 10,
    min: 0,
    step: 1,
  },
  {
    format: eur,
    id: 'm',
    label: 'Marge moyenne par deal',
    max: 20000,
    min: 500,
    step: 500,
  },
];

const WORKING_DAYS = 20;

function Roi() {
  const [values, setValues] = useState<Record<RoiKey, number>>({
    c: 45,
    d: 1,
    m: 3000,
    n: 10,
    r: 20,
    v: 4,
  });
  const { c, d, m, n, r, v } = values;

  const resaisie = (n * WORKING_DAYS * r * c) / 60;
  const preparation = (n * WORKING_DAYS * v * 5 * c) / 60;
  const deals = d * m;
  const total = resaisie + preparation + deals;
  const days = total > 0 ? Math.ceil(LAUNCH_PRICE / (total / WORKING_DAYS)) : 0;

  const lines: Array<[string, number]> = [
    ['Ressaisie du soir supprimée', resaisie],
    ['Rendez-vous préparés plus vite', preparation],
    ['Deals sauvés (relance pas oubliée)', deals],
  ];

  return (
    <section className={cx('section', 'alt')} id="roi">
      <div className={s.wrap}>
        <SectionHead
          eyebrow="Le calcul"
          title={
            <>
              Combien te coûte une note
              <br />
              saisie le soir&nbsp;?
            </>
          }
          lead="Bouge les curseurs. Au premier appel, on refait ce calcul ensemble avec tes vrais chiffres."
        />
        <div className={s.roi}>
          <div className={cx('card', 'roiInputs')}>
            {roiFields.map((field) => (
              <div key={field.id} className={s.field}>
                <label htmlFor={`roi-${field.id}`}>
                  {field.label}
                  <output htmlFor={`roi-${field.id}`}>
                    {field.format(values[field.id])}
                  </output>
                </label>
                <input
                  id={`roi-${field.id}`}
                  type="range"
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  value={values[field.id]}
                  onChange={(event) =>
                    setValues((previous) => ({
                      ...previous,
                      [field.id]: Number(event.target.value),
                    }))
                  }
                />
              </div>
            ))}
          </div>

          <div className={s.roiOutput} aria-live="polite">
            <div className={s.roiSmall}>
              Ce que l’app te rapporte chaque mois
            </div>
            <div className={s.roiTotal}>{eur(total)}</div>
            <dl className={s.roiLines}>
              {lines.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{eur(value)}</dd>
                </div>
              ))}
            </dl>
            <div className={s.payback}>
              {days > 0
                ? `Lancement à ${eur(LAUNCH_PRICE)} remboursé en ${days} jour${
                    days > 1 ? 's' : ''
                  } ouvré${days > 1 ? 's' : ''}`
                : 'Ajuste les curseurs'}
            </div>
            <div className={s.roiSmall}>
              Pour comparer&nbsp;: {n} sièges dans un CRM du marché ≈{' '}
              {eur(n * 100 * 12)} par an, chaque année. Ici&nbsp;: 0 € par
              utilisateur.
            </div>
            <div>
              <Button
                href={CTA_URL}
                as="a"
                size="lg"
                variant="primary"
                isExternalLink
                withExternalLinkIcon={false}
              >
                Refaire ce calcul avec mes chiffres
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const iconProps = {
  fill: 'none',
  height: 20,
  stroke: 'currentColor',
  strokeWidth: 2,
  viewBox: '0 0 24 24',
  width: 20,
} as const;

function Propriete() {
  const items: Array<[ReactNode, string, string]> = [
    [
      <svg key="brand" {...iconProps}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v10M7 12h10" />
      </svg>,
      'Ta marque',
      'Ton nom, ton icône, tes couleurs sur l’écran d’accueil.',
    ],
    [
      <svg key="accounts" {...iconProps}>
        <rect x="4" y="10" width="16" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      </svg>,
      'Tes comptes',
      'Publiée sur ton compte Apple et ton compte Google.',
    ],
    [
      <svg key="data" {...iconProps}>
        <path d="M8 6l-6 6 6 6M16 6l6 6-6 6" />
      </svg>,
      'Tes données',
      'Ta base Supabase, celle de ton CRM. Rien à migrer, rien à ressaisir.',
    ],
    [
      <svg key="crm" {...iconProps}>
        <ellipse cx="12" cy="6" rx="8" ry="3" />
        <path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
      </svg>,
      'Ton CRM intact',
      'On ne touche pas à ce que tu as construit.',
    ],
  ];

  return (
    <section className={s.section}>
      <div className={s.wrap}>
        <SectionHead
          eyebrow="Pas du white label"
          title={
            <>
              Ce n’est pas « notre app ».
              <br />
              C’est la tienne.
            </>
          }
          lead="Ton logo sur l’écran d’accueil de toute ton équipe. Et si on s’arrête un jour, tu gardes tout."
        />
        <div className={s.own}>
          {items.map(([icon, title, text]) => (
            <div key={title} className={cx('card', 'ownCard')}>
              <span className={s.ownIcon} aria-hidden="true">
                {icon}
              </span>
              <b>{title}</b>
              <span>{text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Process() {
  const steps = [
    [
      'Avant de signer',
      'Diagnostic de 20 min',
      'On regarde ton CRM et ton équipe, on calcule ce que tu vas gagner. Réponse franche : on y va, ou pas.',
    ],
    [
      'Jour 1',
      'Tes comptes, ensemble',
      '30 min de visio pour ouvrir tes comptes Apple et Google à ton nom. On te guide.',
    ],
    [
      'Semaine 1',
      'On construit',
      'On vérifie que chacun ne voit que ses clients, puis l’app prend forme avec tes vraies données.',
    ],
    [
      'Semaine 2',
      'L’équipe a l’app',
      'Toute l’équipe l’installe via un simple lien et l’utilise en vrai.',
    ],
    [
      'Semaines 3–4',
      'On ajuste',
      'On écoute les retours du terrain, on peaufine, et l’app est là pour durer.',
    ],
  ];
  const needs = [
    'ton SIRET',
    '~125 € de frais Apple et Google',
    'un accès à ton projet Supabase',
    '2–3 commerciaux pour tester',
  ];

  return (
    <section className={cx('section', 'alt')} id="comment">
      <div className={s.wrap}>
        <SectionHead
          center={false}
          eyebrow="Comment ça se passe"
          title="De l’appel à l’équipe équipée."
        />
        <ol className={s.process}>
          {steps.map(([when, title, text], index) => (
            <li key={title} className={cx('card', 'step')}>
              <span className={s.stepNumber} aria-hidden="true">
                {index + 1}
              </span>
              <div className={s.stepWhen}>{when}</div>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
        <div className={s.distribution}>
          <div className={cx('card', 'distributionCard')}>
            <span className={s.distributionIcon} aria-hidden="true">
              ✈️
            </span>
            <div>
              <h3>Privée, pas publique</h3>
              <p>
                Ton app n’apparaît pas dans les recherches de l’App Store :
                seule ton équipe peut l’installer.
              </p>
            </div>
          </div>
          <div className={cx('card', 'distributionCard')}>
            <span className={s.distributionIcon} aria-hidden="true">
              📱
            </span>
            <div>
              <h3>iPhone et Android</h3>
              <p>Tout le monde est équipé, quel que soit son téléphone.</p>
            </div>
          </div>
        </div>
        <div className={cx('card', 'needs')}>
          <b>Ce qu’il te faut&nbsp;:</b>
          {needs.map((need) => (
            <span key={need}>
              <CheckMark />
              {need}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function Tarif() {
  const launch = [
    'Ton app iPhone et Android, à ton nom et à ta marque',
    'Contacts, fiches, notes dictées, tâches du jour',
    'Rendez-vous du jour sur l’écran du téléphone',
    'Notes gardées même sans réseau',
    'Chaque commercial ne voit que ses clients',
    'Toute l’équipe équipée, en privé',
    'Tout est à toi',
  ];
  const run = [
    'Ton app toujours à jour, tu n’as rien à gérer',
    'Elle suit les évolutions de ton CRM',
    'Un souci ? Réglé sous 48 h',
    '1 nouveauté par mois : nom du client à l’appel, rappel en arrivant, Siri…',
  ];

  return (
    <section className={s.section} id="tarif">
      <div className={s.wrap}>
        <SectionHead
          eyebrow="Tarif"
          title={
            <>
              Un prix fixe pour lancer.
              <br />
              Un abonnement seulement si tu veux.
            </>
          }
        />
        <div className={s.plans}>
          <div className={cx('card', 'plan', 'planMain')}>
            <span className={s.badge}>Lancement</span>
            <div className={s.amount}>
              {eur(LAUNCH_PRICE)} <small>HT · une fois</small>
            </div>
            <p className={s.planDescription}>
              Ton app compagnon, dans la poche de toute ton équipe, en 2
              semaines.
            </p>
            <ul>
              {launch.map((item) => (
                <li key={item}>
                  <CheckMark size={18} />
                  {item}
                </li>
              ))}
            </ul>
            <Button
              href={CTA_URL}
              as="a"
              size="lg"
              variant="primary"
              isExternalLink
              withExternalLinkIcon={false}
            >
              Réserver mon diagnostic
            </Button>
          </div>
          <div className={cx('card', 'plan')}>
            <span className={cx('badge', 'badgeMuted')}>
              Exploitation · optionnel
            </span>
            <div className={s.amount}>
              2 500 € <small>HT / mois</small>
            </div>
            <p className={s.planDescription}>
              Sans engagement. Tu arrêtes quand tu veux, l’app reste à toi.
            </p>
            <ul>
              {run.map((item) => (
                <li key={item}>
                  <CheckMark size={18} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className={s.guarantee}>
          <ShieldCheck />
          <div>
            <b>Garantie 2 semaines</b>
            <span>
              Ton équipe n’a pas l’app dans les mains en 2 semaines&nbsp;? Tu ne
              paies pas le lancement.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Auteur() {
  return (
    <section className={cx('section', 'alt')}>
      <div className={s.narrow}>
        <figure className={cx('card', 'author')} style={{ margin: 0 }}>
          <Avatar
            className={cx('avatar', 'avatarLarge')}
            email={DAVID_EMAIL}
            name="David Leuliette"
            size={96}
          />
          <div>
            <blockquote>
              « Tu as fait le plus dur&nbsp;: un CRM taillé pour ton métier.
              Moi, je le mets dans la poche de ton équipe, là où se signent les
              deals. »
            </blockquote>
            <figcaption className={s.who}>
              <b>David Leuliette</b> · fondateur de weshipit.today · 10 ans à
              créer des apps mobiles
            </figcaption>
          </div>
        </figure>
      </div>
    </section>
  );
}

function Questions() {
  return (
    <section className={s.section} id="faq">
      <div className={s.narrow}>
        <SectionHead
          center={false}
          eyebrow="Questions"
          title="Les vraies questions."
        />
        <div className={s.faq}>
          {faqs.map((faq, index) => (
            <details key={faq.question} open={index === 0}>
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Final() {
  return (
    <div className={cx('final', 'gridBg')} id="cta">
      <div className={s.wrap}>
        <span className={s.badge}>
          <span className={s.dot} />
          Garantie 2 semaines
        </span>
        <h2 style={{ marginTop: 22 }}>
          Ton CRM, tu l’as. <span className={s.blue}>L’app compagnon</span>,
          c’est dans 2 semaines.
        </h2>
        <p className={s.lead}>
          20 minutes pour voir ce que ton équipe y gagnerait. Réponse franche,
          même si c’est non.
        </p>
        <Button
          href={CTA_URL}
          as="a"
          size="xl"
          variant="primary"
          isExternalLink
          withExternalLinkIcon={false}
        >
          {CTA_LABEL}
        </Button>
      </div>
    </div>
  );
}

export default function AppMobileCrmPage() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(({ answer, question }) => ({
      '@type': 'Question',
      acceptedAnswer: { '@type': 'Answer', text: answer },
      name: question,
    })),
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        item: 'https://weshipit.today',
        name: 'Accueil',
        position: 1,
      },
      {
        '@type': 'ListItem',
        item: PAGE_URL,
        name: 'App compagnon pour ton CRM',
        position: 2,
      },
    ],
  };

  return (
    <>
      <Head>
        <link rel="alternate" hrefLang="fr" href={PAGE_URL} />
        <link rel="alternate" hrefLang="x-default" href={PAGE_URL} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(breadcrumbSchema),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      </Head>
      <Layout
        seoTitle="App compagnon pour ton CRM maison"
        seoDescription="Tu as codé ton CRM avec Claude, sur Supabase ? Je fais l'app compagnon iPhone et Android de ton équipe terrain, à ton nom, en 2 semaines. 5 000 € HT une fois, garantie 2 semaines."
        ogImageTitle="Tu as vibe codé ton CRM. Je te fais l'app compagnon."
        ogImageKicker="App iPhone & Android en 2 semaines"
        ogImageAlt="weshipit.today — l'app compagnon iPhone et Android de ton CRM maison, à ton nom, en 2 semaines"
        locale="fr_FR"
        withHeader
        withFooter
        callToActionButton={{
          href: CTA_URL,
          isExternalLink: true,
          name: CTA_LABEL_SHORT,
        }}
      >
        <div className={s.page}>
          <Hero />
          <Probleme />
          <Journee />
          <Benefices />
          <Comparaison />
          <Adoption />
          <Roi />
          <Propriete />
          <Process />
          <Tarif />
          <Auteur />
          <Questions />
          <Final />
        </div>
      </Layout>
    </>
  );
}
