import type { NextApiRequest, NextApiResponse } from 'next';
import { isOwnerEmail } from '../../../../utils/hq/require-owner';
import { createHqAuthClient } from '../../../../utils/hq/supabase';

/**
 * Magic-link landing: redeems the token hash from the HQ sign-in email
 * (see /api/hq/login) for session cookies.
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const tokenHash = req.query.token_hash;
  if (typeof tokenHash !== 'string' || !tokenHash) {
    return res.redirect(303, '/hq/login?error=1');
  }

  const supabase = createHqAuthClient(req, res);
  const { data, error } = await supabase.auth.verifyOtp({
    token_hash: tokenHash,
    type: 'magiclink',
  });
  if (error || !isOwnerEmail(data.user?.email)) {
    if (error) console.error('[hq] callback: sign-in failed', error);
    await supabase.auth.signOut();
    return res.redirect(303, '/hq/login?error=1');
  }
  return res.redirect(303, '/hq');
}
