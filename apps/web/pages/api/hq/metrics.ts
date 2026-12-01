import type { NextApiRequest, NextApiResponse } from 'next';
import type { Database } from '../../../utils/hq/database.types';
import { type Channel, CHANNELS, fetchAll } from '../../../utils/hq/metrics';
import { getOwner } from '../../../utils/hq/require-owner';
import { getHqAdmin } from '../../../utils/hq/supabase';

/**
 * The /hq/metrics forms post here:
 * - refresh: fetches every source once and stores what came back
 * - manual: stores one number typed in by hand (exact by definition)
 * Failures go back to the page as ?failed=channel:reason pairs.
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end();
  }
  if (!(await getOwner(req, res))) return res.status(401).end();

  const back = (params: Record<string, string> = {}) => {
    const search = new URLSearchParams(params).toString();
    return res.redirect(303, `/hq/metrics${search ? `?${search}` : ''}`);
  };
  const db = getHqAdmin();

  if (req.body?.action === 'refresh') {
    const results = await fetchAll();
    const rows: Database['public']['Tables']['audience_snapshots']['Insert'][] =
      [];
    const failed: string[] = [];
    for (const channel of CHANNELS) {
      const result = results[channel];
      if (result.ok) {
        rows.push({
          channel,
          exact: result.exact,
          source: 'fetch',
          value: result.value,
        });
      } else {
        failed.push(`${channel}: ${result.reason}`);
      }
    }
    if (rows.length > 0) {
      const { error } = await db.from('audience_snapshots').insert(rows);
      if (error) {
        console.error('[hq] metrics: insert failed', error);
        return back({ error: 'Snapshots non enregistrés, réessaie.' });
      }
    }
    return back(failed.length ? { failed: failed.join('\n') } : {});
  }

  if (req.body?.action === 'manual') {
    const channel = req.body.channel as Channel;
    const value = Number(String(req.body.value ?? '').replace(/[\s.,]/g, ''));
    if (!CHANNELS.includes(channel) || !Number.isInteger(value) || value < 0) {
      return back({ error: 'Nombre invalide.' });
    }
    const { error } = await db
      .from('audience_snapshots')
      .insert({ channel, exact: true, source: 'manual', value });
    if (error) {
      console.error('[hq] metrics: manual insert failed', error);
      return back({ error: 'Nombre non enregistré, réessaie.' });
    }
    return back();
  }

  return back({ error: 'Requête invalide.' });
}
