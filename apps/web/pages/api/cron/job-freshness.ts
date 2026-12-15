import type { NextApiRequest, NextApiResponse } from 'next';
import { runFreshnessCheck } from '../../../utils/hq/businesses/freshness-runner';
import { bearerMatches } from '../../../utils/hq/businesses/token';
import { getHqAdmin } from '../../../utils/hq/supabase';

/**
 * 60 seconds is the most Vercel gives this project. The check stops by
 * itself before that (freshness-runner.ts) and leaves the rest for tomorrow.
 */
export const config = { maxDuration: 60 };

/**
 * Daily, from Vercel (apps/web/vercel.json): checks that the job postings
 * are still online, then closes the businesses that stayed silent. Only
 * Vercel may call it: it sends `Authorization: Bearer $CRON_SECRET`.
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
    const summary = await runFreshnessCheck(getHqAdmin());
    console.info('[hq] freshness', summary);
    return res.status(200).json(summary);
  } catch (error) {
    console.error('[hq] freshness: run failed', error);
    return res.status(500).json({ error: 'Freshness check failed' });
  }
}
