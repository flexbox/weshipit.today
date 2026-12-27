/** @jest-environment node */
import { draftIdeas, ideaPosting, ideaSignal } from './draft-ideas';
import { daysAgo, NOW, posting } from './fixtures';
import { CHANNELS, DRAFT_MAX, UNFILLED_ROLE_DAYS } from './model';
import { actionInput } from './schemas';

const input = {
  businessName: 'Acme',
  channel: 'email' as const,
  firstName: 'Jane',
  postingAgeDays: 21,
  postingTitle: 'Développeur React Native',
};

const AGES = [0, 6, 7, 13, 14, 21, 59, UNFILLED_ROLE_DAYS, 95, 400];
const everyIdea = () =>
  CHANNELS.flatMap((channel) =>
    AGES.flatMap((postingAgeDays) =>
      draftIdeas({ ...input, channel, postingAgeDays }),
    ),
  );

describe('draftIdeas', () => {
  it('gives four different messages to the contact, about the posting', () => {
    const ideas = draftIdeas(input);
    expect(ideas).toHaveLength(4);
    expect(new Set(ideas.map((idea) => idea.body)).size).toBe(4);
    expect(new Set(ideas.map((idea) => idea.label)).size).toBe(4);
    for (const idea of ideas) {
      expect(idea.body.startsWith('Bonjour Jane,\n\n')).toBe(true);
      expect(idea.body.endsWith('\n\nDavid — weshipit.today')).toBe(true);
      expect(idea.body).toContain('« Développeur React Native »');
      expect(idea.body).toContain('depuis 3 semaines');
    }
  });

  it('reads as written for a posting three weeks old', () => {
    expect(draftIdeas(input)[0]).toEqual({
      body: [
        'Bonjour Jane,',
        'Votre offre « Développeur React Native » est en ligne depuis 3 semaines. Pendant un recrutement, ce sont souvent les mêmes personnes qui portent les releases, les bugs et les entretiens.',
        'Je développe des apps React Native depuis 2016. Je peux renforcer l’équipe mobile chez Acme quelques jours par semaine, jusqu’à l’arrivée de la recrue.',
        'Est-ce que ça vous aiderait en ce moment ?',
        'David — weshipit.today',
      ].join('\n\n'),
      label: 'le problème, une question',
      subject: 'renfort react native',
    });
  });

  it('offers a hand while they hire, then a mission once the role is unfilled', () => {
    const hiring = draftIdeas({ ...input, postingAgeDays: 59 });
    const unfilled = draftIdeas({
      ...input,
      postingAgeDays: UNFILLED_ROLE_DAYS,
    });
    expect(hiring[0].body).toContain('depuis 8 semaines');
    expect(hiring.some((idea) => idea.body.includes('mission'))).toBe(false);
    for (const idea of unfilled) {
      expect(idea.body).toContain('depuis 2 mois');
      expect(idea.body).toContain('mission');
    }
  });

  it('does not give an age to a posting seen this week', () => {
    for (const idea of draftIdeas({ ...input, postingAgeDays: 3 })) {
      expect(idea.body).not.toContain('en ligne');
      expect(idea.body).toContain('J’ai vu');
    }
    expect(draftIdeas({ ...input, postingAgeDays: 9 })[0].body).toContain(
      'en ligne depuis une semaine.',
    );
  });

  it('writes a shorter message without a subject for LinkedIn', () => {
    const emails = draftIdeas(input);
    const messages = draftIdeas({ ...input, channel: 'linkedin' });
    messages.forEach((message, index) => {
      expect(message.subject).toBeNull();
      expect(message.body.length).toBeLessThanOrEqual(
        emails[index].body.length,
      );
    });
    expect(messages[0].body.length).toBeLessThan(emails[0].body.length);
  });

  it('keeps a short, plain, lower-case subject', () => {
    for (const idea of AGES.flatMap((postingAgeDays) =>
      draftIdeas({ ...input, postingAgeDays }),
    )) {
      const subject = idea.subject as string;
      expect(subject).toBe(subject.toLowerCase());
      expect(subject.split(' ').length).toBeLessThanOrEqual(4);
      expect(subject).toMatch(/^[a-zà-ÿ ]+$/);
    }
  });

  it('ends on one ask: a single question, or a reply by number', () => {
    for (const idea of everyIdea()) {
      const lines = idea.body.split('\n\n');
      const ask = lines[lines.length - 2];
      const questions = idea.body.split('?').length - 1;
      if (ask.startsWith('1. ')) expect(questions).toBe(0);
      else {
        expect(ask.endsWith(' ?')).toBe(true);
        expect(questions).toBe(1);
      }
    }
  });

  it('has none of the turns that give a template away', () => {
    const tells =
      /j’espère que|je me permets|n’hésitez pas|synergie|solution|gratuit|!|—/i;
    for (const idea of everyIdea()) {
      const text = idea.body.replace(/\n\nDavid — weshipit\.today$/, '');
      expect(text).not.toMatch(tells);
      // HQ adds the opt-out line and where the contact came from.
      expect(text).not.toMatch(/stop|désinscri/i);
    }
  });

  it('passes the form it is saved through, with the longest values', () => {
    for (const channel of CHANNELS) {
      for (const idea of draftIdeas({
        businessName: 'B'.repeat(160),
        channel,
        firstName: 'F'.repeat(80),
        postingAgeDays: 400,
        postingTitle: 'T'.repeat(300),
      })) {
        const parsed = actionInput.safeParse({
          business_id: '00000000-0000-4000-8000-000000000000',
          draft_body: idea.body,
          draft_subject: idea.subject,
          signal: ideaSignal('T'.repeat(300), 400),
        });
        expect(parsed.success).toBe(true);
      }
    }
  });
});

describe('ideaPosting', () => {
  const at = (title: string, days: number) =>
    posting({ first_seen_at: daysAgo(days), title });

  it('is null without a live posting', () => {
    expect(ideaPosting([], NOW)).toBeNull();
  });

  it('cites the posting closest to React Native, the oldest first', () => {
    const live = [
      at('Software Engineer, Full-Stack', 40),
      at('Développeur mobile iOS', 30),
      at('Développeur React Native', 5),
      at('Lead React Native', 12),
    ];
    expect(ideaPosting(live, NOW)?.title).toBe('Lead React Native');
    expect(ideaPosting(live.slice(0, 2), NOW)?.title).toBe(
      'Développeur mobile iOS',
    );
    expect(ideaPosting(live.slice(0, 1), NOW)?.title).toBe(
      'Software Engineer, Full-Stack',
    );
  });

  it('cites the role nobody filled once one is 60 days old', () => {
    const live = [
      at('Développeur React Native', 5),
      at('Software Engineer, Full-Stack', UNFILLED_ROLE_DAYS),
    ];
    expect(ideaPosting(live, NOW)?.title).toBe('Software Engineer, Full-Stack');
  });
});

describe('ideaSignal', () => {
  it.each([
    [0, 'Offre « Développeur React Native » repérée aujourd’hui'],
    [1, 'Offre « Développeur React Native » en ligne depuis 1 jour'],
    [12, 'Offre « Développeur React Native » en ligne depuis 12 jours'],
  ])('after %i days', (days, expected) => {
    expect(ideaSignal(' Développeur React Native ', days)).toBe(expected);
  });

  it('cuts a title too long for the field', () => {
    const signal = ideaSignal('T'.repeat(300), 12);
    expect(signal).toHaveLength(DRAFT_MAX.signal);
    expect(signal.endsWith('… » en ligne depuis 12 jours')).toBe(true);
  });
});
