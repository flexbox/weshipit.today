'use client';

import { EmailSignupForm, type EmailSignupCopy } from './email-signup-form';

/** AGENTIC_SPRINT_WAITLIST_SOURCE in utils/hq/emails.ts, inlined to keep the HQ email copy out of the page bundle. */
const SOURCE = 'agentic-sprint-waitlist';

const COPY: EmailSignupCopy = {
  badRequest: 'Vérifie ton adresse email et réessaie.',
  emailLabel: 'Email',
  hint: 'Gratuit, sans engagement. Désabonnement en 1 clic.',
  invalidEmail: 'Entre un email valide, comme toi@exemple.com.',
  networkError: 'Erreur réseau. Vérifie ta connexion et réessaie.',
  placeholder: 'toi@exemple.com',
  required: 'Entre ton email pour rejoindre la liste.',
  serverError:
    'Ça n’a pas marché. Réessaie, ou écris à david@weshipit.today et je t’ajoute.',
  submit: 'Rejoindre la liste d’attente',
  submitting: 'Inscription…',
  success:
    'C’est noté : tu es sur la liste d’attente. Un email de confirmation arrive dans ta boîte.',
  tooLong: 'Cet email est trop long.',
};

/**
 * Waiting list of /agentic-sprint: HQ sends the confirmation and adds the
 * address to the Shipmail "Agentic Sprint — liste d'attente" audience.
 */
export function AgenticSprintWaitlistForm({ id }: { id: string }) {
  return <EmailSignupForm id={id} source={SOURCE} locale="fr" copy={COPY} />;
}
