import { escapeSlack } from '../slack';
import { DAY_MS } from './model';

/**
 * The Slack message of Monday 9:00: what waits in the session, and whether
 * the Monday task did its part. Sent even with nothing to do, so a silent
 * Monday means the reminder itself is broken. Pure.
 */

/** Days without a write from the Monday task before the message says so. */
export const TASK_SILENCE_DAYS = 7;

export interface ReminderInput {
  ready: number;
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
  const silence = taskSilence(input.taskLastCallAt, input.now);
  if (silence) lines.push(`:warning: ${escapeSlack(silence)}`);
  lines.push('', `<${input.sessionUrl}|Ouvrir la session>`);
  return { text: lines.join('\n') };
}
