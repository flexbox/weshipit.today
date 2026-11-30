import { createHash } from 'node:crypto';

/**
 * Shipmail idempotency key for the email a capture form sends.
 *
 * Every form without a magnet (the Self-Audits, the newsletter) shares one
 * lead per address, so the lead id alone repeats: Shipmail would return the
 * first email and send nothing for a retaken or second Self-Audit. Hashing
 * what was submitted keeps a double click to one email, while new answers
 * or another form get their own.
 */
export function visitorEmailKey(
  leadId: string,
  submission: { source: string; magnet?: string | null; meta?: unknown },
): string {
  const digest = createHash('sha256')
    .update(
      JSON.stringify([
        submission.source,
        submission.magnet ?? null,
        sortKeys(submission.meta ?? null),
      ]),
    )
    .digest('hex')
    .slice(0, 16);
  return `visitor-${leadId}-${digest}`;
}

/** Same object, keys sorted, so key order in the request never matters. */
function sortKeys(value: unknown): unknown {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return value;
  return Object.fromEntries(
    Object.keys(value as Record<string, unknown>)
      .sort()
      .map((key) => [key, sortKeys((value as Record<string, unknown>)[key])]),
  );
}
