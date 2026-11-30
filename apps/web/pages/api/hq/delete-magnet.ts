import type { NextApiRequest, NextApiResponse } from 'next';
import { getOwner } from '../../../utils/hq/require-owner';
import { getHqAdmin } from '../../../utils/hq/supabase';

const FOREIGN_KEY_VIOLATION = '23503';

/**
 * The delete button on a magnet's edit page posts here. A magnet that still
 * has leads is kept (the foreign key is `on delete restrict`), so deleting
 * never takes signups with it: take it offline, or delete its leads first.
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

  const id = req.body?.id;
  if (typeof id !== 'string' || !/^[0-9a-f-]{36}$/i.test(id)) {
    return res.redirect(303, '/hq');
  }
  const back = (error: string) =>
    res.redirect(303, `/hq/magnets/${id}?error=${encodeURIComponent(error)}`);
  const hasLeads = (count: number) =>
    back(
      `Ce magnet a ${count} lead${count > 1 ? 's' : ''}. Mets-le hors ligne, ou supprime ses leads d’abord.`,
    );

  const db = getHqAdmin();
  const { count, error: countError } = await db
    .from('leads')
    .select('id', { count: 'exact', head: true })
    .eq('lead_magnet_id', id);
  if (countError) {
    console.error('[hq] delete-magnet: count failed', countError);
    return back('Suppression impossible, réessaie.');
  }
  if (count) return hasLeads(count);

  const { error } = await db.from('lead_magnets').delete().eq('id', id);
  if (error) {
    // A lead signed up between the count and the delete.
    if (error.code === FOREIGN_KEY_VIOLATION) return hasLeads(1);
    console.error('[hq] delete-magnet: delete failed', error);
    return back('Suppression impossible, réessaie.');
  }
  return res.redirect(303, '/hq');
}
