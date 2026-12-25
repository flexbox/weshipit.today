import { notifySlack } from '../slack';
import { mondayReminderMessage } from './reminder';
import { type Db, loadBundles, taskLastCallAt } from './repository';
import { viewsOf, weekView } from './week';

export interface ReminderCounts {
  ready: number;
  followUps: number;
  reminders: number;
  preparing: number;
}

/** Slack did not take the message; everything before it worked. */
export class SlackRefusedError extends Error {}

/**
 * Counts what waits in the session and posts the Monday message to Slack.
 * Throws SlackRefusedError when Slack refuses it, and the database's own
 * error when the counts can't be read. Shared by the Monday schedule and by
 * the button in HQ.
 */
export async function sendMondayReminder(
  db: Db,
  sessionUrl: string,
  now = new Date(),
): Promise<ReminderCounts> {
  const [bundles, lastCall] = await Promise.all([
    loadBundles(db, { statuses: ['prospect', 'contacted', 'in_discussion'] }),
    taskLastCallAt(db),
  ]);
  const week = weekView(viewsOf(bundles, now));
  const counts = {
    followUps: week.followUps.length,
    preparing: week.preparing.length,
    ready: week.ready.length,
    reminders: week.reminders.length,
  };
  const message = mondayReminderMessage({
    ...counts,
    now,
    sessionUrl,
    taskLastCallAt: lastCall,
  });
  try {
    await notifySlack(message);
  } catch (error) {
    throw new SlackRefusedError('Slack refused the Monday reminder', {
      cause: error,
    });
  }
  return counts;
}
