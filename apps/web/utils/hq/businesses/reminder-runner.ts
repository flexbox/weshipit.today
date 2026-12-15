import { notifySlack } from '../slack';
import { mondayReminderMessage } from './reminder';
import { type Db, loadBundles, taskLastCallAt } from './repository';
import { weekView } from './week';

export interface ReminderCounts {
  ready: number;
  followUps: number;
  reminders: number;
  preparing: number;
}

/**
 * Counts what waits in the session and posts the Monday message to Slack.
 * Throws when Slack refuses it. Shared by the Monday schedule and by the
 * button in HQ.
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
  const week = weekView(bundles, now);
  const counts = {
    followUps: week.followUps.length,
    preparing: week.preparing.length,
    ready: week.ready.length,
    reminders: week.reminders.length,
  };
  await notifySlack(
    mondayReminderMessage({
      ...counts,
      now,
      sessionUrl,
      taskLastCallAt: lastCall,
    }),
  );
  return counts;
}
