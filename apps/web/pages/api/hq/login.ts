import { randomUUID } from 'node:crypto';
import type { NextApiRequest, NextApiResponse } from 'next';
import { baseUrl } from '../../../utils/hq/base-url';
import { signInEmail } from '../../../utils/hq/emails';
import { isOwnerEmail } from '../../../utils/hq/require-owner';
import { sendEmail } from '../../../utils/hq/shipmail';
import { createHqAuthClient, getHqAdmin } from '../../../utils/hq/supabase';

/**
 * `next dev` on localhost only: the server makes the link and redeems it at
 * once, which sets the session cookies without any email.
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
 * Makes a one-time sign-in link for the owner and returns its token hash,
 * which /api/hq/auth/callback (or verifyOtp directly) redeems. Making a link
 * voids the previous one.
 */
async function newSignInTokenHash(email: string): Promise<string> {
  const { data, error } = await getHqAdmin().auth.admin.generateLink({
    email,
    type: 'magiclink',
  });
  if (error) throw error;
  return data.properties.hashed_token;
}

/** True at most once a minute; see the login_cooldown migration. */
async function claimLoginSlot(): Promise<boolean> {
  const { data, error } = await getHqAdmin().rpc('claim_login_slot');
  if (error) throw error;
  return data;
}

/**
 * Sends the magic link, only to HQ_OWNER_EMAIL. Any other address gets the
 * same "check your inbox" answer, so the form doesn't reveal the owner.
 * The link is made here and sent through Shipmail, not Supabase's mailer: it
 * carries a token hash, so it works in any browser, with no verifier cookie
 * that the next request overwrites (PKCE failed with bad_code_verifier).
 * Supabase keeps one link per user: asking again voids the previous one.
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
  if (!isOwnerEmail(email)) return res.redirect(303, '/hq/login?sent=1');

  if (isLocalDev(req)) {
    try {
      const { error } = await createHqAuthClient(req, res).auth.verifyOtp({
        token_hash: await newSignInTokenHash(email),
        type: 'magiclink',
      });
      if (error) throw error;
      return res.redirect(303, '/hq');
    } catch (error) {
      console.error('[hq] login: local sign-in failed', error);
      return res.redirect(303, '/hq/login?error=send');
    }
  }

  try {
    // Within the cooldown nothing is sent, so the last link stays valid, and
    // the answer is the same "check your inbox" as for any other address.
    if (!(await claimLoginSlot())) {
      return res.redirect(303, '/hq/login?sent=1');
    }
    const url = new URL(`${baseUrl(req.headers)}/api/hq/auth/callback`);
    url.searchParams.set('token_hash', await newSignInTokenHash(email));
    await sendEmail({
      ...signInEmail(url.toString()),
      // A fresh key on purpose: each link is new and voids the previous one,
      // so there is no earlier send to reuse. The cooldown stops repeats.
      idempotencyKey: `hq-login-${randomUUID()}`,
      to: { address: email },
    });
  } catch (error) {
    // Only the owner address gets here, so this tells whoever typed it that
    // it's the owner's. Accepted: the link still goes to that inbox.
    console.error('[hq] login: magic link failed', error);
    return res.redirect(303, '/hq/login?error=send');
  }

  return res.redirect(303, '/hq/login?sent=1');
}
