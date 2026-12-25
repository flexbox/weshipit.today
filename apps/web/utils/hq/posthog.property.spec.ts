import fc from 'fast-check';
import { type LeadFailure, leadFailureEvent } from './posthog';

const EMAIL = /[^\s@<>()[\]",;:]+@[^\s@<>()[\]",;:]+\.[a-z]{2,}/i;

const failed = fc.constantFrom<LeadFailure>('email', 'audience', 'slack');
const reason = fc.oneof(
  fc.string({ maxLength: 600 }),
  fc.string({ maxLength: 600 }).map((m) => new Error(m)),
  fc.anything(),
);

/** Every string value of the payload, at any depth. */
function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (value && typeof value === 'object')
    return Object.entries(value).flatMap(([k, v]) => [k, ...strings(v)]);
  return [];
}

function keys(value: unknown): string[] {
  if (!value || typeof value !== 'object') return [];
  return Object.entries(value).flatMap(([k, v]) => [k, ...keys(v)]);
}

describe('leadFailureEvent (9c47b00c)', () => {
  it('9c47b00c: names the event and person from the failure and lead id, caps the reason, and carries no email field', () => {
    fc.assert(
      fc.property(
        failed,
        fc.uuid(),
        fc.constantFrom('r-page', 'audit:security', 'newsletter-page'),
        reason,
        fc.option(fc.stringMatching(/^[a-z0-9-]{1,20}$/), { nil: null }),
        fc.option(fc.integer({ max: 100, min: 0 }), { nil: null }),
        (f, leadId, source, r, magnet, score) => {
          const event = leadFailureEvent({
            failed: f,
            leadId,
            magnet,
            reason: r,
            score,
            source,
          });
          expect(event.event).toBe(`lead_${f}_failed`);
          expect(event.distinct_id).toBe(`lead_${leadId}`);
          expect(event.properties.reason.length).toBeLessThanOrEqual(300);
          expect(keys(event).some((k) => /e-?mail/i.test(k))).toBe(false);
          // Nothing the caller passed except the reason can carry an
          // address, and none of these inputs contain one.
          for (const value of strings(event)) expect(value).not.toMatch(EMAIL);
        },
      ),
      {
        examples: [
          // String() throws on these: the report used to throw with it.
          [
            'email',
            '00000000-0000-1000-8000-000000000000',
            'r-page',
            { toString: 0 },
            null,
            null,
          ],
          [
            'slack',
            '00000000-0000-1000-8000-000000000000',
            'r-page',
            Object.create(null),
            null,
            null,
          ],
        ],
      },
    );
  });

  it('9c47b00c: the lead failure input has no email to leak: an email in the input never reaches the payload', () => {
    // The fix replaced a Slack message built from the visitor's email.
    // Even when a caller passes the whole lead (email included), the
    // payload only copies the named fields.
    fc.assert(
      fc.property(failed, fc.uuid(), fc.emailAddress(), (f, leadId, email) => {
        const lead = {
          email,
          failed: f,
          leadId,
          reason: 'timeout',
          source: 'r-page',
        };
        const json = JSON.stringify(leadFailureEvent(lead));
        expect(json).not.toContain(email);
        expect(json).not.toMatch(/"email/);
      }),
      {
        examples: [['email', 'lead-1', 'jane@example.com']],
      },
    );
  });
});
