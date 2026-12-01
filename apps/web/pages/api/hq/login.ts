import type { NextApiRequest, NextApiResponse } from 'next';
import { baseUrl } from '../../../utils/hq/base-url';
import { isOwnerEmail } from '../../../utils/hq/require-owner';
import { createHqAuthClient, getHqAdmin } from '../../../utils/hq/supabase';

/**
 * `next dev` on localhost only: Supabase's built-in mailer allows 2 auth
 * emails an hour, and the link would point to HQ_SITE_URL anyway. So the
 * secret key makes the magic link and the server redeems it at once, which
 * sets the session cookies without any email.
 */
function isLocalDev(req: NextApiRequest): boolean {
  // The socket, not the Host header: `next dev` listens on every interface,
  // and anyone on the network can send "Host: localhost".
  const ip = req.socket.remoteAddress ?? '';
  return (
    process.env.NODE_ENV === 'development' &&
    ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(ip)
  );
}

/**
 * Sends the magic link, only to HQ_OWNER_EMAIL. Any other address gets the
 * same "check your inbox" answer, so the form doesn't reveal the owner.
 * The PKCE verifier lands in a cookie here, so open the link in this browser.
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end();
  }

  const email =
    typeof req.body?.email === 'string' ? req.body.email.trim() : '';
  if (isOwnerEmail(email) && isLocalDev(req)) {
    const { data, error } = await getHqAdmin().auth.admin.generateLink({
      email,
      type: 'magiclink',
    });
    if (!error) {
      const verified = await createHqAuthClient(req, res).auth.verifyOtp({
        token_hash: data.properties.hashed_token,
        type: 'magiclink',
      });
      if (!verified.error) return res.redirect(303, '/hq');
      console.error('[hq] login: local sign-in failed', verified.error);
    } else {
      console.error('[hq] login: local sign-in failed', error);
    }
    return res.redirect(303, '/hq/login?error=send');
  }

  if (isOwnerEmail(email)) {
    const { error } = await createHqAuthClient(req, res).auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${baseUrl(req.headers)}/api/hq/auth/callback`,
        shouldCreateUser: false,
      },
    });
    if (error) {
      // Only the owner address reaches Supabase, so this tells whoever typed
      // it that it's the owner's. Accepted: the link still goes to that inbox.
      console.error('[hq] login: magic link failed', error);
      return res.redirect(303, '/hq/login?error=send');
    }
  }

  return res.redirect(303, '/hq/login?sent=1');
}
