import { SIGNATURE } from './drafts';
import {
  type Channel,
  DRAFT_MAX,
  type JobPosting,
  UNFILLED_ROLE_DAYS,
} from './model';
import { relevanceOf, RELEVANCES } from './posting-search';
import { postingAgeDays } from './readiness';

/**
 * First messages to start from, for a business with a contact and a live
 * posting. « Générer une idée » shows them one after the other; David
 * rewrites what he keeps. Four ways to ask, so the answers can be compared:
 * the problem and a yes/no question, something sent before any call, one
 * proof and a short call, two lines and a reply by number. Pure.
 */

export interface DraftIdea {
  /** What sets this idea apart, shown under the button. */
  label: string;
  /** Null for a LinkedIn message. */
  subject: string | null;
  body: string;
}

export interface DraftIdeaInput {
  channel: Channel;
  firstName: string;
  businessName: string;
  postingTitle: string;
  /** Whole days since HQ first saw the posting. */
  postingAgeDays: number;
}

type CitedPosting = Pick<JobPosting, 'title' | 'first_seen_at'>;

/**
 * The posting a first message talks about. One open for 60 days or more is
 * the role nobody filled: the oldest. Otherwise the one closest to React
 * Native, and the oldest of those.
 */
export function ideaPosting<T extends CitedPosting>(
  live: readonly T[],
  now: Date,
): T | null {
  if (live.length === 0) return null;
  const age = (posting: T) => postingAgeDays(posting, now);
  const rank = (posting: T) => {
    const relevance = relevanceOf(posting.title);
    return relevance ? RELEVANCES.indexOf(relevance) : RELEVANCES.length;
  };
  const oldestFirst = [...live].sort((a, b) => age(b) - age(a));
  if (age(oldestFirst[0]) >= UNFILLED_ROLE_DAYS) return oldestFirst[0];
  return oldestFirst.sort((a, b) => rank(a) - rank(b))[0];
}

/**
 * The reason to write now, for a « Pourquoi maintenant » left empty. HQ
 * knows the day it first saw the posting, not the day it was published.
 */
export function ideaSignal(postingTitle: string, ageDays: number): string {
  const tail =
    ageDays <= 0
      ? 'repérée aujourd’hui'
      : `en ligne depuis ${ageDays} jour${ageDays > 1 ? 's' : ''}`;
  const room = DRAFT_MAX.signal - `Offre «  » ${tail}`.length;
  const title = postingTitle.trim();
  return `Offre « ${
    title.length > room ? `${title.slice(0, room - 1).trimEnd()}…` : title
  } » ${tail}`;
}

/**
 * How long the posting has been up, rounded down: the email never says
 * more than HQ saw. Null under a week, when the age says nothing.
 */
function since(ageDays: number): string | null {
  if (ageDays < 7) return null;
  if (ageDays < 14) return 'depuis une semaine';
  if (ageDays < UNFILLED_ROLE_DAYS) {
    return `depuis ${Math.floor(ageDays / 7)} semaines`;
  }
  return `depuis ${Math.floor(ageDays / 30)} mois`;
}

const PROOF =
  'Je développe des apps React Native depuis 2016, et la plupart des équipes que je rejoins relisent ma première pull request dans les 48 heures.';

const SAMPLE =
  'je peux installer votre app et vous envoyer les trois points React Native que je traiterais en premier';

interface Idea {
  label: string;
  subject: string;
  /** Paragraphs between the greeting and the signature. */
  email: string[];
  linkedin: string[];
}

export function draftIdeas(input: DraftIdeaInput): DraftIdea[] {
  const { businessName } = input;
  const title = input.postingTitle.trim();
  const age = since(input.postingAgeDays);
  // Under 60 days the pitch is a hand while they hire; after, a mission.
  const unfilled = input.postingAgeDays >= UNFILLED_ROLE_DAYS;

  const online = age
    ? `Votre offre « ${title} » est en ligne ${age}.`
    : `J’ai vu votre offre « ${title} ».`;
  const seen = age
    ? `J’ai vu l’offre « ${title} » chez ${businessName}, en ligne ${age}.`
    : `J’ai vu l’offre « ${title} » chez ${businessName}.`;

  const menu = [
    `${online} ${
      unfilled
        ? 'Je peux prendre le sujet en mission pendant que le recrutement continue.'
        : 'Je peux renforcer votre équipe mobile en React Native le temps du recrutement.'
    }`,
    'Le plus simple est de répondre par un chiffre :',
    [
      '1. Oui, proposez-moi deux créneaux pour un appel',
      '2. Envoyez d’abord votre avis sur notre app',
      '3. Pas pour nous en ce moment',
    ].join('\n'),
  ];

  const ideas: Idea[] = [
    unfilled
      ? {
          email: [
            `${online} Quand un poste reste ouvert aussi longtemps, la roadmap mobile finit par attendre la recrue.`,
            'Je développe des apps React Native depuis 2016. Je peux prendre le sujet en mission, avec un périmètre et une date de fin, pendant que le recrutement continue.',
            'Est-ce que ça vaut un échange ?',
          ],
          label: 'le problème, une question',
          linkedin: [
            `${online} Je développe des apps React Native depuis 2016 et je peux prendre le sujet en mission pendant que le recrutement continue.`,
            'Est-ce que ça vaut un échange ?',
          ],
          subject: 'poste react native',
        }
      : {
          email: [
            `${online} Pendant un recrutement, ce sont souvent les mêmes personnes qui portent les releases, les bugs et les entretiens.`,
            `Je développe des apps React Native depuis 2016. Je peux renforcer l’équipe mobile chez ${businessName} quelques jours par semaine, jusqu’à l’arrivée de la recrue.`,
            'Est-ce que ça vous aiderait en ce moment ?',
          ],
          label: 'le problème, une question',
          linkedin: [
            `${online} Je développe des apps React Native depuis 2016 et je peux renforcer l’équipe quelques jours par semaine, jusqu’à l’arrivée de la recrue.`,
            'Est-ce que ça vous aiderait en ce moment ?',
          ],
          subject: 'renfort react native',
        },
    {
      email: [
        seen,
        unfilled
          ? `Avant de parler mission, ${SAMPLE}, avec le temps de démarrage et la fluidité mesurés sur un vrai téléphone. Rien à préparer de votre côté.`
          : `En attendant la recrue, ${SAMPLE}, avec le temps de démarrage et la fluidité mesurés sur un vrai téléphone. Rien à préparer de votre côté, et la note servira aussi à la personne qui arrive.`,
        'Je vous l’envoie ?',
      ],
      label: 'un avis sur l’app, envoyé sans appel',
      linkedin: [
        `${seen} ${unfilled ? 'Avant de parler mission' : 'En attendant la recrue'}, ${SAMPLE}.`,
        'Je vous l’envoie ?',
      ],
      subject: 'votre app mobile',
    },
    {
      email: [
        online,
        `${
          unfilled
            ? 'Je peux prendre en mission ce que le poste devait couvrir, pendant que le recrutement continue.'
            : 'Le temps de trouver la bonne personne, je peux prendre les tickets React Native qui attendent.'
        } ${PROOF}`,
        'Avez-vous 15 minutes cette semaine ou la suivante pour en parler ?',
      ],
      label: 'une preuve, un appel de 15 minutes',
      linkedin: [
        `${online} ${
          unfilled
            ? 'Je peux prendre le sujet en mission pendant que le recrutement continue.'
            : 'Le temps de recruter, je peux prendre les tickets React Native qui attendent.'
        } La plupart des équipes que je rejoins relisent ma première pull request dans les 48 heures.`,
        'Avez-vous 15 minutes cette semaine ou la suivante ?',
      ],
      subject: 'équipe mobile',
    },
    {
      email: menu,
      label: 'deux lignes, réponse par un chiffre',
      linkedin: menu,
      subject: unfilled ? 'mission mobile' : 'renfort mobile',
    },
  ];

  const email = input.channel === 'email';
  return ideas.map((idea) => ({
    body: [
      `Bonjour ${input.firstName.trim()},`,
      ...(email ? idea.email : idea.linkedin),
      SIGNATURE,
    ].join('\n\n'),
    label: idea.label,
    subject: email ? idea.subject : null,
  }));
}
