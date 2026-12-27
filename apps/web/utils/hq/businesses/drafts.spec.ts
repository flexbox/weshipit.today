import {
  emailFooter,
  fallbackFollowUp,
  fallbackSubject,
  finalMessage,
  followUpSubject,
  isFallbackBody,
} from './drafts';

const contact = {
  email_status: 'verified',
  hunter_checked_at: null,
  source_url: 'https://example.com/team',
};

describe('emailFooter', () => {
  it('says where the contact came from in the first email', () => {
    expect(emailFooter('first_message', contact)).toBe(
      'Contact trouvé sur https://example.com/team.\n' +
        'Pour ne plus recevoir mes messages : répondre « stop » à cet email.',
    );
  });

  it('names Hunter when the address came from it', () => {
    expect(
      emailFooter('first_message', {
        ...contact,
        hunter_checked_at: '2026-12-14T08:00:00Z',
      }),
    ).toContain('adresse email via Hunter.io');
  });

  it('does not name Hunter when it found nothing', () => {
    expect(
      emailFooter('first_message', {
        ...contact,
        email_status: 'not_found',
        hunter_checked_at: '2026-12-14T08:00:00Z',
      }),
    ).not.toContain('Hunter');
  });

  it.each(['follow_up_1', 'follow_up_2'] as const)(
    'keeps only the opt-out line in %s',
    (kind) => {
      expect(emailFooter(kind, contact)).toBe(
        'Pour ne plus recevoir mes messages : répondre « stop » à cet email.',
      );
    },
  );
});

describe('finalMessage', () => {
  it('adds the legal lines under an email', () => {
    const text = finalMessage({
      body: 'Bonjour\n',
      channel: 'email',
      contact,
      kind: 'first_message',
    });
    expect(text.startsWith('Bonjour\n\n--\nContact trouvé sur')).toBe(true);
    expect(text).toContain('répondre « stop »');
  });

  it('leaves a LinkedIn message as written', () => {
    expect(
      finalMessage({
        body: ' Bonjour ',
        channel: 'linkedin',
        contact,
        kind: 'first_message',
      }),
    ).toBe('Bonjour');
  });
});

describe('followUpSubject', () => {
  it.each([
    ['Renfort React Native', 'Re: Renfort React Native'],
    ['Re: Renfort React Native', 'Re: Renfort React Native'],
    ['RE : Renfort', 'RE : Renfort'],
    [null, 'Re: React Native chez Acme'],
    ['  ', 'Re: React Native chez Acme'],
  ])('%s → %s', (first, expected) => {
    expect(followUpSubject(first, 'Acme')).toBe(expected);
  });

  it('has a subject for a first email without one', () => {
    expect(fallbackSubject('Acme')).toBe('React Native chez Acme');
  });
});

describe('fallbackFollowUp', () => {
  const input = {
    businessName: 'Acme',
    channel: 'email',
    firstName: 'Jane',
    firstSubject: 'Renfort React Native',
    kind: 'follow_up_1',
  } as const;

  it('greets and makes one point, without a signature', () => {
    const { body, subject } = fallbackFollowUp({
      ...input,
      angle: 'reinforcement',
    });
    expect(subject).toBe('Re: Renfort React Native');
    expect(body.startsWith('Bonjour Jane,\n\n')).toBe(true);
    expect(body).not.toMatch(/David|weshipit/);
    expect(body.split('\n\n')).toHaveLength(3);
  });

  it('asks whether the hire was made when the posting expired', () => {
    expect(fallbackFollowUp({ ...input, angle: 'hiring_done' }).body).toContain(
      'le recrutement a abouti ?',
    );
  });

  it('has no subject on LinkedIn', () => {
    expect(
      fallbackFollowUp({
        ...input,
        angle: 'reinforcement',
        channel: 'linkedin',
      }).subject,
    ).toBeNull();
  });

  it('has a different text for each follow-up and each angle', () => {
    const bodies = (['follow_up_1', 'follow_up_2'] as const).flatMap((kind) =>
      (['reinforcement', 'unfilled_role', 'hiring_done'] as const).map(
        (angle) => fallbackFollowUp({ ...input, angle, kind }).body,
      ),
    );
    expect(new Set(bodies).size).toBe(6);
  });

  it('recognises its own text, so an edited draft is never replaced', () => {
    const { body } = fallbackFollowUp({ ...input, angle: 'unfilled_role' });
    expect(isFallbackBody(body, input)).toBe(true);
    expect(isFallbackBody(null, input)).toBe(true);
    expect(isFallbackBody(`${body} PS : bravo pour la levée.`, input)).toBe(
      false,
    );
  });

  it('recognises the signed text it wrote before, so a sync drops the signature', () => {
    const { body } = fallbackFollowUp({ ...input, angle: 'unfilled_role' });
    expect(isFallbackBody(`${body}\n\nDavid — weshipit.today`, input)).toBe(
      true,
    );
    expect(isFallbackBody(`${body}\n\nDavid`, input)).toBe(false);
  });
});
