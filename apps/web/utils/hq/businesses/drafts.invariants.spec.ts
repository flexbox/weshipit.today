/** @jest-environment node */
import fc from 'fast-check';
import {
  emailFooter,
  fallbackFollowUp,
  fallbackSubject,
  finalMessage,
  followUpSubject,
  isFallbackBody,
} from './drafts';
import {
  ACTION_KINDS,
  ANGLES,
  CHANNELS,
  DRAFT_MAX,
  EMAIL_STATUSES,
} from './model';
import { businessInput, contactInput } from './schemas';

// Exhaustive loops take seconds, and more when every project runs at once:
// the default of 5 s per test and per hook is too tight for them.
jest.setTimeout(60_000);

const FOLLOW_UPS = ['follow_up_1', 'follow_up_2'] as const;
const OPT_OUT =
  'Pour ne plus recevoir mes messages : répondre « stop » à cet email.';
const SOURCE = 'https://alpha.example/team';

/** The longest values the schemas let in. */
const longest = (schema: {
  safeParse(value: string): { success: boolean };
}) => {
  let length = 1;
  while (schema.safeParse('x'.repeat(length + 1)).success) length += 1;
  return length;
};
const NAME_MAX = longest(businessInput.shape.name);
const FIRST_NAME_MAX = longest(contactInput.shape.first_name);

describe('the follow-up HQ writes, for every kind × angle × channel', () => {
  const cases = FOLLOW_UPS.flatMap((kind) =>
    ANGLES.flatMap((angle) =>
      CHANNELS.flatMap((channel) =>
        [null, 'Renfort React Native', 'RE : Renfort'].map((firstSubject) => ({
          angle,
          businessName: 'Alpha',
          channel,
          firstName: 'Ada',
          firstSubject,
          kind,
        })),
      ),
    ),
  );

  it('is recognised as HQ’s own, so a later sync may refresh it', () => {
    expect(cases).toHaveLength(2 * ANGLES.length * CHANNELS.length * 3);
    for (const input of cases) {
      expect(isFallbackBody(fallbackFollowUp(input).body, input)).toBe(true);
    }
  });

  it('has a subject exactly when it is an email', () => {
    for (const input of cases) {
      expect(fallbackFollowUp(input).subject === null).toBe(
        input.channel !== 'email',
      );
    }
  });

  it('greets the contact, is signed, and differs for each angle and each kind', () => {
    const bodies = new Set<string>();
    for (const input of cases) {
      const { body } = fallbackFollowUp(input);
      expect(body.startsWith('Bonjour Ada,\n\n')).toBe(true);
      expect(body.endsWith('\n\nDavid — weshipit.today')).toBe(true);
      bodies.add(body);
    }
    expect(bodies.size).toBe(2 * ANGLES.length);
  });

  it('fits in the draft field with the longest first name the form accepts', () => {
    for (const input of cases) {
      const { body } = fallbackFollowUp({
        ...input,
        firstName: 'x'.repeat(FIRST_NAME_MAX),
      });
      expect(body.length).toBeLessThanOrEqual(DRAFT_MAX.body);
    }
  });

  it('never mistakes a message written by hand for its own (1,000 runs)', () => {
    const own = new Set(cases.map((input) => fallbackFollowUp(input).body));
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }),
        fc.constantFrom(...cases),
        (body, input) => {
          fc.pre(!own.has(body));
          return !isFallbackBody(body, input);
        },
      ),
      { numRuns: 1000, seed: 20261225 },
    );
  });
});

describe('followUpSubject', () => {
  const subjects = fc.oneof(
    fc.string(),
    fc.constantFrom(
      null,
      '',
      '  ',
      'Re: x',
      're:x',
      'RE : x',
      'Re:',
      ' Re: x',
      'Renfort',
    ),
  );

  /** A business name as the schema stores it: trimmed, not empty. */
  const names = fc
    .string({ minLength: 1 })
    .map((name) => name.trim())
    .filter((name) => name.length > 0);

  it('answers in the thread: starts with "Re:", and a second pass changes nothing (2,000 runs)', () => {
    fc.assert(
      fc.property(subjects, names, (first, name) => {
        const subject = followUpSubject(first, name);
        return (
          /^re\s*:/i.test(subject) && followUpSubject(subject, name) === subject
        );
      }),
      { numRuns: 2000, seed: 20261225 },
    );
  });

  it('keeps the first subject, and only falls back on the business name without one', () => {
    expect(followUpSubject('Renfort', 'Alpha')).toBe('Re: Renfort');
    expect(followUpSubject('RE : Renfort', 'Alpha')).toBe('RE : Renfort');
    for (const none of [null, '', '   ']) {
      expect(followUpSubject(none, 'Alpha')).toBe(
        'Re: React Native chez Alpha',
      );
    }
  });

  /**
   * REFUTED: "a subject HQ writes can be saved". The form and the route
   * accept 150 characters (model.ts:139, act.ts:92-99). HQ writes
   * "Re: " in front of a first subject that may already be 150 long, and
   * "React Native chez " in front of a business name that may be 160 long
   * (schemas.ts:97). Nothing checks the result: the sync writes it straight
   * to the table.
   *
   * Minimal cases: a first subject of 147 characters; a business name of
   * 133 characters with no subject (129 for its follow-up).
   * Reachable from the business page. Impact: "Fait" and "Enregistrer" send
   * the draft back through `draftFields`, which refuses it ("Too big"),
   * until the owner shortens a subject they never typed.
   */
  it.failing(
    'fits in the subject field, for every length the forms accept',
    () => {
      for (let length = 1; length <= DRAFT_MAX.subject; length += 1) {
        expect(
          followUpSubject('x'.repeat(length), 'Alpha').length,
        ).toBeLessThanOrEqual(DRAFT_MAX.subject);
      }
    },
  );

  it.failing(
    'fits in the subject field without a first subject, for every business name the form accepts',
    () => {
      for (let length = 1; length <= NAME_MAX; length += 1) {
        const name = 'x'.repeat(length);
        expect(fallbackSubject(name).length).toBeLessThanOrEqual(
          DRAFT_MAX.subject,
        );
        expect(followUpSubject(null, name).length).toBeLessThanOrEqual(
          DRAFT_MAX.subject,
        );
      }
    },
  );

  it('the first lengths that overflow', () => {
    const tooLong = (subject: string) => subject.length > DRAFT_MAX.subject;
    expect(tooLong(followUpSubject('x'.repeat(146), 'Alpha'))).toBe(false);
    expect(tooLong(followUpSubject('x'.repeat(147), 'Alpha'))).toBe(true);
    expect(tooLong(fallbackSubject('x'.repeat(132)))).toBe(false);
    expect(tooLong(fallbackSubject('x'.repeat(133)))).toBe(true);
    expect(tooLong(followUpSubject(null, 'x'.repeat(128)))).toBe(false);
    expect(tooLong(followUpSubject(null, 'x'.repeat(129)))).toBe(true);
  });
});

describe('the text that leaves HQ, for every kind × channel × contact', () => {
  const contacts = [
    null,
    ...[null, '2026-03-01T10:00:00+00:00'].flatMap((hunter_checked_at) =>
      EMAIL_STATUSES.map((email_status) => ({
        email_status,
        hunter_checked_at,
        source_url: SOURCE,
      })),
    ),
  ];
  const cases = ACTION_KINDS.flatMap((kind) =>
    [...CHANNELS, null].flatMap((channel) =>
      contacts.map((contact) => ({
        body: '  Bonjour Ada,\n\nUn mot.\n ',
        channel,
        contact,
        kind,
      })),
    ),
  );

  it('ends every email with the way to opt out', () => {
    expect(cases).toHaveLength(4 * 3 * (1 + 2 * EMAIL_STATUSES.length));
    for (const input of cases) {
      if (input.channel !== 'email' || !input.contact) continue;
      expect(
        finalMessage(input).endsWith(`\n${OPT_OUT}`) ||
          finalMessage(input).endsWith(`--\n${OPT_OUT}`),
      ).toBe(true);
    }
  });

  it('says where the contact was found in a first email, and only there', () => {
    for (const input of cases) {
      if (input.channel !== 'email' || !input.contact) continue;
      expect(finalMessage(input).includes(`Contact trouvé sur ${SOURCE}`)).toBe(
        input.kind === 'first_message',
      );
    }
  });

  it('names Hunter exactly when Hunter gave the address', () => {
    for (const input of cases) {
      if (!input.contact) continue;
      const viaHunter =
        input.contact.hunter_checked_at !== null &&
        ['found_unverified', 'verified'].includes(input.contact.email_status);
      expect(
        emailFooter('first_message', input.contact).includes('Hunter.io'),
      ).toBe(viaHunter);
    }
  });

  it('adds nothing to a LinkedIn message or a reminder', () => {
    for (const input of cases) {
      if (input.channel === 'email') continue;
      expect(finalMessage(input)).toBe('Bonjour Ada,\n\nUn mot.');
    }
  });

  it('starts with the draft as written, trimmed', () => {
    for (const input of cases) {
      expect(finalMessage(input).startsWith('Bonjour Ada,\n\nUn mot.')).toBe(
        true,
      );
    }
  });

  /**
   * The one way an email leaves without the opt-out line: no contact is
   * given. Both callers pass the primary contact and stop before when there
   * is none (act.ts:145, and the business page), so this is unreachable
   * today; nothing in the signature says so.
   */
  it('an email with no contact carries no legal line (current behaviour, unreachable)', () => {
    expect(
      finalMessage({
        body: 'Un mot.',
        channel: 'email',
        contact: null,
        kind: 'first_message',
      }),
    ).toBe('Un mot.');
  });
});
