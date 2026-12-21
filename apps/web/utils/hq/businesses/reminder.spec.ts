import { mondayReminderMessage, taskSilence } from './reminder';

const NOW = new Date('2026-12-14T08:00:00Z');
const daysAgo = (days: number) =>
  new Date(NOW.getTime() - days * 24 * 60 * 60 * 1000);

const input = {
  followUps: 2,
  now: NOW,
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
