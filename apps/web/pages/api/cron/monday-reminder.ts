import type { NextApiRequest, NextApiResponse } from 'next';
import { baseUrl } from '../../../utils/hq/base-url';
import { sendMondayReminder } from '../../../utils/hq/businesses/reminder-runner';
import { bearerMatches } from '../../../utils/hq/businesses/token';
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
    const counts = await sendMondayReminder(
      getHqAdmin(),
      `${baseUrl(req.headers)}/hq/businesses`,
    );
    return res.status(200).json(counts);
  } catch (error) {
    console.error('[hq] monday reminder failed', error);
    return res.status(500).json({ error: 'Reminder failed' });
  }
}
