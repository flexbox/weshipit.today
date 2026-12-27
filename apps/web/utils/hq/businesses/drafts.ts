import { type ActionKind, type Angle, type Channel, DRAFT_MAX } from './model';

/**
 * The parts of a draft HQ writes itself. The Monday task writes the message;
 * HQ adds the legal lines to every email, and has a plain follow-up ready
 * when the task wrote none. Pure.
 */

/**
 * How HQ's follow-ups ended until 2026-12-27. No draft is signed any more;
 * this only lets HQ recognise the ones it wrote before.
 */
const FORMER_SIGNATURE = '\n\nDavid — weshipit.today';

export interface DraftContact {
  /** Page where the contact's name and role were found. */
  source_url: string;
  /** Set once Hunter was asked for the email. */
  hunter_checked_at: string | null;
  email_status: string;
}

/**
 * The lines the CNIL asks for in a B2B prospecting email: where the contact
 * came from (first email only) and how to opt out (every email). Written
 * without "tu" or "vous" so they fit under any draft.
 */
export function emailFooter(kind: ActionKind, contact: DraftContact): string {
  const optOut =
    'Pour ne plus recevoir mes messages : répondre « stop » à cet email.';
  if (kind !== 'first_message') return optOut;
  const viaHunter =
    contact.hunter_checked_at !== null &&
    (contact.email_status === 'verified' ||
      contact.email_status === 'found_unverified');
  const origin = viaHunter
    ? `Contact trouvé sur ${contact.source_url}, adresse email via Hunter.io.`
    : `Contact trouvé sur ${contact.source_url}.`;
  return `${origin}\n${optOut}`;
}

/** The text that leaves HQ: the draft, then the legal lines for an email. */
export function finalMessage(input: {
  kind: ActionKind;
  channel: Channel | null;
  body: string;
  contact: DraftContact | null;
}): string {
  const body = input.body.trim();
  if (input.channel !== 'email' || !input.contact) return body;
  return `${body}\n\n--\n${emailFooter(input.kind, input.contact)}`;
}

/**
 * A subject HQ writes has to pass the form it is saved through: cut to the
 * length of the field, with "…" where it was cut.
 */
function fitSubject(subject: string): string {
  return subject.length > DRAFT_MAX.subject
    ? `${subject.slice(0, DRAFT_MAX.subject - 1).trimEnd()}…`
    : subject;
}

/** Subject used when an email draft has none: the business is never stuck. */
export function fallbackSubject(businessName: string): string {
  return fitSubject(`React Native chez ${businessName}`);
}

/** A follow-up answers in the thread of the first message. */
export function followUpSubject(
  firstSubject: string | null,
  businessName: string,
) {
  const subject = firstSubject?.trim() || fallbackSubject(businessName);
  return fitSubject(/^re\s*:/i.test(subject) ? subject : `Re: ${subject}`);
}

const FOLLOW_UP_BODIES: Record<
  'follow_up_1' | 'follow_up_2',
  Record<Angle, string>
> = {
  follow_up_1: {
    hiring_done:
      'J’ai vu que l’offre React Native n’est plus en ligne : le recrutement a abouti ?\n\nSi oui, bravo. Je peux aider la nouvelle recrue à prendre le projet en main, ou faire un audit de l’app pour lui laisser une base saine.',
    reinforcement:
      'Je reviens vers vous au sujet de mon message de la semaine dernière.\n\nLe temps de trouver la bonne personne, je peux renforcer l’équipe mobile sur React Native, quelques jours par semaine.',
    unfilled_role:
      'Je reviens vers vous au sujet de mon message de la semaine dernière.\n\nLe poste React Native est ouvert depuis plus de deux mois. Je peux prendre le sujet en mission le temps de recruter, sans engagement long.',
  },
  follow_up_2: {
    hiring_done:
      'Dernier message de ma part. L’offre React Native n’est plus en ligne, j’imagine que le poste est pourvu.\n\nSi un audit de l’app ou un coup de main ponctuel peut servir plus tard, je reste disponible.',
    reinforcement:
      'Dernier message de ma part : si le recrutement React Native prend du temps, je peux dépanner l’équipe mobile dès ce mois-ci.\n\nSi ce n’est pas le moment, aucun souci.',
    unfilled_role:
      'Dernier message de ma part : le poste React Native reste ouvert, et une mission courte peut débloquer la roadmap en attendant.\n\nSi ce n’est pas le moment, aucun souci.',
  },
};

export interface FallbackFollowUpInput {
  kind: 'follow_up_1' | 'follow_up_2';
  angle: Angle;
  channel: Channel;
  firstName: string;
  businessName: string;
  /** Subject of the first message, to answer in the same thread. */
  firstSubject: string | null;
}

/**
 * The follow-up shown when the Monday task wrote none, so a follow-up is
 * never blocked by the task.
 */
export function fallbackFollowUp(input: FallbackFollowUpInput): {
  subject: string | null;
  body: string;
} {
  return {
    body: [
      `Bonjour ${input.firstName},`,
      FOLLOW_UP_BODIES[input.kind][input.angle],
    ].join('\n\n'),
    subject:
      input.channel === 'email'
        ? followUpSubject(input.firstSubject, input.businessName)
        : null,
  };
}

/** True when a follow-up body is still one of HQ's own, whatever the angle. */
export function isFallbackBody(
  body: string | null,
  input: Omit<FallbackFollowUpInput, 'angle'>,
): boolean {
  if (!body) return true;
  return (Object.keys(FOLLOW_UP_BODIES[input.kind]) as Angle[]).some(
    (angle) => {
      const own = fallbackFollowUp({ ...input, angle }).body;
      return body === own || body === own + FORMER_SIGNATURE;
    },
  );
}
