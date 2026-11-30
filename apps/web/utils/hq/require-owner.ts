import type { User } from '@supabase/supabase-js';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { createHqAuthClient } from './supabase';

export function isOwnerEmail(email: string | null | undefined): boolean {
  const owner = process.env.HQ_OWNER_EMAIL?.trim().toLowerCase();
  return Boolean(owner && email && email.trim().toLowerCase() === owner);
}

/**
 * The signed-in owner, or null. `getUser()` checks the session with Supabase
 * Auth instead of trusting the cookie, so call this in every /api/hq route
 * and Pages Router page that needs the owner. App Router pages call
 * `requireOwner()` from `owner.ts` instead.
 */
export async function getOwner(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<User | null> {
  const supabase = createHqAuthClient(req, res);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user && isOwnerEmail(user.email) ? user : null;
}
