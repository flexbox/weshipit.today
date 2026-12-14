import type { NextApiRequest, NextApiResponse } from 'next';
import { baseUrl } from '../../../utils/hq/base-url';
import { mondayReminderMessage } from '../../../utils/hq/businesses/reminder';
import {
  loadBundles,
  taskLastCallAt,
} from '../../../utils/hq/businesses/repository';
import { bearerMatches } from '../../../utils/hq/businesses/token';
import { weekView } from '../../../utils/hq/businesses/week';
import { notifySlack } from '../../../utils/hq/slack';
import { getHqAdmin } from '../../../utils/hq/supabase';

/**
 * Monday 9:00, Paris time, from Vercel (apps/web/vercel.json): one Slack
 * message with what waits in the session. Sent even with nothing to do.
 * Only Vercel may call it: it sends `Authorization: Bearer $CRON_SECRET`.
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (!bearerMatches(req.headers.authorization, process.env.CRON_SECRET)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).end();
  }
  try {
    const db = getHqAdmin();
    const now = new Date();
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
        sessionUrl: `${baseUrl(req.headers)}/hq/businesses`,
        taskLastCallAt: lastCall,
      }),
    );
    return res.status(200).json(counts);
  } catch (error) {
    console.error('[hq] monday reminder failed', error);
    return res.status(500).json({ error: 'Reminder failed' });
  }
}
