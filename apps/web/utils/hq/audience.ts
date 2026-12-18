import { NotFoundError } from 'shipmail';
import { AGENTIC_SPRINT_WAITLIST_SOURCE, isNewsletterSource } from './emails';
import { getShipmail } from './shipmail';

/**
 * Opted-in leads go to one of three Shipmail audiences:
 * - Newsletter (SHIPMAIL_NEWSLETTER_AUDIENCE_ID): the newsletter forms (davidl.fr, /newsletter).
 * - Agentic Sprint waiting list (SHIPMAIL_AGENTIC_SPRINT_AUDIENCE_ID): the /agentic-sprint form.
 * - Leads (SHIPMAIL_LEADS_AUDIENCE_ID): lead magnets (/r/) and self-audits.
 * An HQ unsubscribe link removes them from all three. Shipmail handles its own
 * unsubscribes and bounces, and never re-adds someone who left an audience.
 * Without the env vars (local dev) the calls do nothing.
 */
export type AudienceName = 'newsletter' | 'leads' | 'agentic-sprint';

export const AUDIENCE_NAMES: readonly AudienceName[] = [
  'newsletter',
  'leads',
  'agentic-sprint',
];

const ENV: Record<AudienceName, string> = {
  'agentic-sprint': 'SHIPMAIL_AGENTIC_SPRINT_AUDIENCE_ID',
  leads: 'SHIPMAIL_LEADS_AUDIENCE_ID',
  newsletter: 'SHIPMAIL_NEWSLETTER_AUDIENCE_ID',
};

/** Which audience a signup belongs to, from the form it came from. */
export function audienceFor(source: string): AudienceName {
  if (isNewsletterSource(source)) return 'newsletter';
  if (source === AGENTIC_SPRINT_WAITLIST_SOURCE) return 'agentic-sprint';
  return 'leads';
}

function audienceId(name: AudienceName): string | undefined {
  return process.env[ENV[name]] || undefined;
}

/** The audience to write to; null outside production when Shipmail is not set up. */
export function target(name: AudienceName) {
  const shipmail = getShipmail();
  const id = audienceId(name);
  if ((!shipmail || !id) && process.env.NODE_ENV === 'production') {
    throw new Error(
      `Shipmail ${name} audience is not configured (SHIPMAIL_API_KEY, ${ENV[name]})`,
    );
  }
  return shipmail && id ? { id, shipmail } : null;
}

export async function addToAudience(input: {
  email: string;
  firstName?: string | null;
  source: string;
}): Promise<void> {
  const audience = target(audienceFor(input.source));
  if (!audience) return;
  await audience.shipmail.audiences.subscribers.add(audience.id, {
    consent_source: `weshipit-hq:${input.source}`,
    display_name: input.firstName ?? undefined,
    email_address: input.email,
  });
}

async function findSubscriber(name: AudienceName, email: string) {
  const audience = target(name);
  if (!audience) return null;
  const { id, shipmail } = audience;
  try {
    const subscriber = await shipmail.audiences.subscribers.getByEmail(
      id,
      email,
    );
    return { id, shipmail, subscriber };
  } catch (error) {
    if (error instanceof NotFoundError) return null; // Not in this audience.
    throw error;
  }
}

async function unsubscribeFrom(name: AudienceName, email: string) {
  const found = await findSubscriber(name, email);
  if (!found) return;
  const { id, shipmail, subscriber } = found;
  if (subscriber.status === 'subscribed' || subscriber.status === 'pending') {
    await shipmail.audiences.subscribers.unsubscribe(id, subscriber.id);
  }
}

async function removeFrom(name: AudienceName, email: string) {
  const found = await findSubscriber(name, email);
  if (!found) return;
  await found.shipmail.audiences.subscribers.remove(
    found.id,
    found.subscriber.id,
  );
}

async function forAll(
  run: (name: AudienceName, email: string) => Promise<void>,
  email: string,
) {
  const results = await Promise.allSettled(
    AUDIENCE_NAMES.map((name) => run(name, email)),
  );
  const failed = results.find((result) => result.status === 'rejected');
  if (failed) throw (failed as PromiseRejectedResult).reason;
}

/** An HQ unsubscribe link means "no more emails": leave every audience. */
export function unsubscribeFromAudiences(email: string): Promise<void> {
  return forAll(unsubscribeFrom, email);
}

/**
 * Deleting a lead in HQ (my own test signups) removes the address from every
 * audiences. Unlike an unsubscribe, a removed address can sign up again.
 */
export function removeFromAudiences(email: string): Promise<void> {
  return forAll(removeFrom, email);
}
