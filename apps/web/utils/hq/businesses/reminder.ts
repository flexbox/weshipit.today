import { escapeSlack } from '../slack';
import { DAY_MS } from './model';

/**
 * The Slack message of Monday 9:00: what waits in the session, and whether
 * the Monday task did its part. Sent even with nothing to do, so a silent
 * Monday means the reminder itself is broken. Pure.
 */

/** Days without a write from the Monday task before the message says so. */
export const TASK_SILENCE_DAYS = 7;

/** How many ready businesses the message names. */
export const PICKS_MAX = 5;

/** A ready business, as the message needs it to rank and name it. */
export interface ReadyPick {
  name: string;
  /** Why now, as the Monday task wrote it. */
  signal: string | null;
  /** The primary contact has a verified email. */
  emailVerified: boolean;
  /** Age of the oldest live posting, null when none is live. */
  postingAgeDays: number | null;
}

/**
 * Who to contact first: a verified email before the rest, then the oldest
 * posting first (a post open for weeks is the clearest need). Stable for ties.
 */
export function rankPicks(picks: readonly ReadyPick[]): ReadyPick[] {
  return [...picks].sort(
    (a, b) =>
      Number(b.emailVerified) - Number(a.emailVerified) ||
      (b.postingAgeDays ?? -1) - (a.postingAgeDays ?? -1),
  );
}

export interface ReminderInput {
  ready: number;
  /** The ready businesses, already ranked: the first PICKS_MAX are named. */
  picks: readonly ReadyPick[];
  followUps: number;
  reminders: number;
  preparing: number;
  /** Last call of the Monday task to HQ; null when it never called. */
  taskLastCallAt: Date | null;
  sessionUrl: string;
  now: Date;
}

const plural = (count: number, one: string, many: string) =>
  `${count} ${count > 1 ? many : one}`;

/** Null when the task wrote recently, else the sentence to show. */
export function taskSilence(
  taskLastCallAt: Date | null,
  now: Date,
): string | null {
  if (!taskLastCallAt) return 'La veille n’a encore rien écrit dans HQ.';
  const days = Math.floor((now.getTime() - taskLastCallAt.getTime()) / DAY_MS);
  return days >= TASK_SILENCE_DAYS
    ? `La veille n’a rien écrit dans HQ depuis ${days} jours.`
    : null;
}

export function mondayReminderMessage(input: ReminderInput): { text: string } {
  const total = input.ready + input.followUps + input.reminders;
  const lines = [
    '*Session du lundi*',
    ...(total === 0
      ? ['Rien à traiter aujourd’hui.']
      : [
          `• ${plural(input.ready, 'entreprise prête à contacter', 'entreprises prêtes à contacter')}`,
          `• ${plural(input.followUps, 'relance à faire', 'relances à faire')}`,
          `• ${plural(input.reminders, 'rappel', 'rappels')}`,
        ]),
    ...(input.preparing > 0
      ? [
          `${plural(input.preparing, 'entreprise', 'entreprises')} en préparation.`,
        ]
      : []),
  ];
  if (input.picks.length > 0) {
    lines.push('', '*À contacter en premier*');
    input.picks.slice(0, PICKS_MAX).forEach((pick, index) => {
      const signal = pick.signal?.trim();
      lines.push(
        `${index + 1}. *${escapeSlack(pick.name)}*${signal ? ` : ${escapeSlack(signal)}` : ''}`,
      );
    });
    const rest = input.picks.length - PICKS_MAX;
    if (rest > 0) {
      lines.push(`Et ${plural(rest, 'autre', 'autres')} dans la session.`);
    }
  }
  const silence = taskSilence(input.taskLastCallAt, input.now);
  if (silence) lines.push(`:warning: ${escapeSlack(silence)}`);
  lines.push('', `<${input.sessionUrl}|Ouvrir la session>`);
  return { text: lines.join('\n') };
}
