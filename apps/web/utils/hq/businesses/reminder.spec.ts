import {
  mondayReminderMessage,
  rankPicks,
  type ReadyPick,
  taskSilence,
} from './reminder';

const NOW = new Date('2026-12-14T08:00:00Z');
const daysAgo = (days: number) =>
  new Date(NOW.getTime() - days * 24 * 60 * 60 * 1000);

const input = {
  followUps: 2,
  now: NOW,
  picks: [] as ReadyPick[],
  preparing: 0,
  ready: 4,
  reminders: 1,
  sessionUrl: 'https://weshipit.today/hq/businesses',
  taskLastCallAt: daysAgo(0),
};

describe('taskSilence', () => {
  it('is quiet when the task wrote in the last 7 days', () => {
    expect(taskSilence(daysAgo(6), NOW)).toBeNull();
  });

  it('speaks up after 7 days, and when the task never wrote', () => {
    expect(taskSilence(daysAgo(7), NOW)).toBe(
      'La veille n’a rien écrit dans HQ depuis 7 jours.',
    );
    expect(taskSilence(null, NOW)).toBe(
      'La veille n’a encore rien écrit dans HQ.',
    );
  });
});

describe('mondayReminderMessage', () => {
  it('counts what waits and links to the session', () => {
    expect(mondayReminderMessage(input).text).toBe(
      [
        '*Session du lundi*',
        '• 4 entreprises prêtes à contacter',
        '• 2 relances à faire',
        '• 1 rappel',
        '',
        '<https://weshipit.today/hq/businesses|Ouvrir la session>',
      ].join('\n'),
    );
  });

  it('is still sent with nothing to do', () => {
    expect(
      mondayReminderMessage({ ...input, followUps: 0, ready: 0, reminders: 0 })
        .text,
    ).toContain('Rien à traiter aujourd’hui.');
  });

  it('agrees in the singular and mentions businesses in preparation', () => {
    const { text } = mondayReminderMessage({
      ...input,
      followUps: 1,
      preparing: 3,
      ready: 1,
      reminders: 0,
    });
    expect(text).toContain('• 1 entreprise prête à contacter');
    expect(text).toContain('• 1 relance à faire');
    expect(text).toContain('• 0 rappel');
    expect(text).toContain('3 entreprises en préparation.');
  });

  it('warns when the Monday task has been silent', () => {
    expect(
      mondayReminderMessage({ ...input, taskLastCallAt: daysAgo(9) }).text,
    ).toContain(':warning: La veille n’a rien écrit dans HQ depuis 9 jours.');
  });
});

const pick = (name: string, over: Partial<ReadyPick> = {}): ReadyPick => ({
  emailVerified: false,
  name,
  postingAgeDays: 10,
  signal: `Signal ${name}`,
  ...over,
});

describe('rankPicks', () => {
  it('puts a verified email first, then the oldest posting', () => {
    const ranked = rankPicks([
      pick('Fresh', { postingAgeDays: 5 }),
      pick('Old', { postingAgeDays: 60 }),
      pick('Verified', { emailVerified: true, postingAgeDays: 2 }),
      pick('NoPosting', { postingAgeDays: null }),
    ]);
    expect(ranked.map((p) => p.name)).toEqual([
      'Verified',
      'Old',
      'Fresh',
      'NoPosting',
    ]);
  });

  it('keeps the input order on ties and leaves the input untouched', () => {
    const picks = [pick('A'), pick('B')];
    expect(rankPicks(picks).map((p) => p.name)).toEqual(['A', 'B']);
    expect(picks.map((p) => p.name)).toEqual(['A', 'B']);
  });
});

describe('mondayReminderMessage picks', () => {
  it('names the first five ready businesses with their signal, and counts the rest', () => {
    const picks = ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((name) => pick(name));
    const { text } = mondayReminderMessage({ ...input, picks, ready: 7 });
    expect(text).toContain(
      ['', '*À contacter en premier*', '1. *A* : Signal A'].join('\n'),
    );
    expect(text).toContain('5. *E* : Signal E');
    expect(text).not.toContain('*F*');
    expect(text).toContain('Et 2 autres dans la session.');
    expect(
      text.endsWith('<https://weshipit.today/hq/businesses|Ouvrir la session>'),
    ).toBe(true);
  });

  it('says nothing more with five or fewer, and drops a missing signal', () => {
    const { text } = mondayReminderMessage({
      ...input,
      picks: [pick('Solo', { signal: '  ' })],
      ready: 1,
    });
    expect(text).toContain('1. *Solo*\n');
    expect(text).not.toContain('Et ');
  });

  it('escapes Slack control characters in names and signals', () => {
    const { text } = mondayReminderMessage({
      ...input,
      picks: [pick('A&B', { signal: '<!channel> ici' })],
      ready: 1,
    });
    expect(text).toContain('1. *A&amp;B* : &lt;!channel&gt; ici');
  });
});
