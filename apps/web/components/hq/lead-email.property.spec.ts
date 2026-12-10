import fc from 'fast-check';
import { subscribeSchema } from '../../utils/hq/schemas';
import {
  EMAIL_PATTERN,
  isAcceptedLeadEmail,
  LEAD_EMAIL_RULES,
} from './lead-email';

const SPEC = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ws = fc.constantFrom(' ', '\t', '\n', ' ', ' ');
const padded = (core: fc.Arbitrary<string>) =>
  fc
    .tuple(fc.array(ws, { maxLength: 2 }), core, fc.array(ws, { maxLength: 2 }))
    .map(([a, c, b]) => `${a.join('')}${c}${b.join('')}`);

const serverAccepts = (email: string) =>
  subscribeSchema.safeParse({ email }).success;

describe('lead form email rules (73bbfe42)', () => {
  it('73bbfe42: an accepted email, once trimmed, matches the pattern and fits 254 characters', () => {
    fc.assert(
      fc.property(
        fc.oneof(padded(fc.emailAddress()), fc.string(), padded(fc.string())),
        (raw) => {
          if (!isAcceptedLeadEmail(raw)) return;
          const value = raw.trim();
          expect(value).toMatch(SPEC);
          expect(value.length).toBeLessThanOrEqual(254);
        },
      ),
    );
  });

  it('73bbfe42: rejects whitespace inside, a missing or extra @, an empty side, or more than 254 characters', () => {
    const local = fc.stringMatching(/^[a-z0-9._+-]{1,20}$/);
    const domain = fc.stringMatching(/^[a-z0-9-]{1,15}\.[a-z]{2,6}$/);
    const bad = fc.oneof(
      // whitespace inside
      fc
        .tuple(local, ws, local, domain)
        .map(([a, w, b, d]) => `${a}${w}${b}@${d}`),
      fc
        .tuple(local, domain, ws)
        .map(([a, d, w]) => `${a}@${d.replace('.', `${w}.`)}`),
      // no @, two @, empty local part
      fc.tuple(local, domain).map(([a, d]) => `${a}${d}`),
      fc.tuple(local, local, domain).map(([a, b, d]) => `${a}@${b}@${d}`),
      domain.map((d) => `@${d}`),
      // no dot in the domain
      fc
        .tuple(local, fc.stringMatching(/^[a-z0-9-]{1,15}$/))
        .map(([a, b]) => `${a}@${b}`),
      // too long
      fc
        .tuple(fc.stringMatching(/^[a-z]{250,260}$/), domain)
        .map(([a, d]) => `${a}@${d}`),
      fc.constant(''),
      ws,
    );
    fc.assert(
      fc.property(bad, (raw) => {
        expect(isAcceptedLeadEmail(raw)).toBe(false);
      }),
      {
        // The bug: native `required` alone let these through.
        examples: [['jane doe@example.com'], ['jane@example'], ['   ']],
      },
    );
  });

  it('73bbfe42: the form trims before it checks, so a pasted address with spaces is accepted', () => {
    fc.assert(
      fc.property(padded(fc.emailAddress()), (raw) => {
        fc.pre(raw.trim().length <= 254);
        expect(isAcceptedLeadEmail(raw)).toBe(true);
        expect(LEAD_EMAIL_RULES.setValueAs(raw)).toBe(raw.trim());
      }),
      { examples: [['  jane@example.com ']] },
    );
  });

  // Proof (agreement on the simple shape): for local@domain.tld built from
  // [a-z0-9] only, both sides accept, so the client never blocks a plain
  // address the server would take.
  it('accepts plain addresses the server accepts', () => {
    fc.assert(
      fc.property(
        fc.stringMatching(/^[a-z0-9]{1,30}@[a-z0-9]{1,30}\.[a-z]{2,10}$/),
        (email) => {
          expect(isAcceptedLeadEmail(email)).toBe(true);
          expect(serverAccepts(email)).toBe(true);
        },
      ),
    );
  });

  // COUNTEREXAMPLE: the client pattern is looser than z.email() on the
  // server. fast-check shrinks to inputs like "!@a.aa" or "a@a.a": the form
  // shows no error, the API answers 400, and the visitor only gets the
  // generic "Please check your email address" message after submitting.
  // Source left unchanged.
  it.failing(
    'if the client accepts an email, the server accepts it too',
    () => {
      fc.assert(
        fc.property(
          fc.oneof(fc.emailAddress(), fc.string({ maxLength: 12 })),
          (raw) => {
            fc.pre(isAcceptedLeadEmail(raw));
            expect(serverAccepts(raw)).toBe(true);
          },
        ),
        { examples: [['!@a.aa'], ['a@a.a']] },
      );
    },
  );

  it('the exported pattern is the one the form registers', () => {
    expect(LEAD_EMAIL_RULES.pattern.value).toBe(EMAIL_PATTERN);
    expect(EMAIL_PATTERN.source).toBe(SPEC.source);
  });
});
