/**
 * Server-side PostHog events for the capture forms: what failed after a lead
 * was saved (its email, its Shipmail audience add, the Slack ping). Posted
 * straight to the capture API with the site's project key, so no SDK is
 * needed for a handful of events. Never sends the visitor's email address.
 */

const CAPTURE_URL = 'https://eu.i.posthog.com/i/v0/e/';

export type LeadFailure = 'email' | 'audience' | 'slack';

export interface LeadFailureInput {
  failed: LeadFailure;
  leadId: string;
  source: string;
  reason: unknown;
  magnet?: string | null;
  score?: number | null;
}

/**
 * What was thrown, as text. `String()` itself throws on an object with no
 * usable `toString` (a null-prototype object, for one), and a report of a
 * failure must not fail.
 */
function reasonText(reason: unknown): string {
  if (reason instanceof Error) return String(reason.message);
  try {
    return String(reason);
  } catch {
    return Object.prototype.toString.call(reason);
  }
}

/** Pure: the capture payload for one failure, without the API key. */
export function leadFailureEvent(input: LeadFailureInput) {
  const reason = reasonText(input.reason);
  return {
    distinct_id: `lead_${input.leadId}`,
    event: `lead_${input.failed}_failed`,
    properties: {
      // A server event about a lead, not a person to profile.
      $process_person_profile: false,
      lead_id: input.leadId,
      magnet: input.magnet ?? null,
      reason: reason.slice(0, 300),
      score: input.score ?? null,
      source: input.source,
    },
  };
}

/**
 * Sends the event. Without NEXT_PUBLIC_POSTHOG_KEY (local dev) it logs it
 * instead. Never throws: reporting a failure must not fail the request.
 */
export async function reportLeadFailure(
  input: LeadFailureInput,
): Promise<void> {
  const event = leadFailureEvent(input);
  const apiKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!apiKey) {
    console.info(
      `[hq] PostHog not configured, event: ${event.event}`,
      event.properties,
    );
    return;
  }
  try {
    const response = await fetch(CAPTURE_URL, {
      body: JSON.stringify({ ...event, api_key: apiKey }),
      headers: { 'Content-Type': 'application/json' },
      method: 'POST',
    });
    if (!response.ok) {
      console.error(
        `[hq] PostHog answered ${response.status} for ${event.event}`,
      );
    }
  } catch (error) {
    console.error(`[hq] PostHog event ${event.event} failed`, error);
  }
}
