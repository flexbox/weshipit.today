import { createServerClient } from '@supabase/ssr';
import type { User } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import type { Database } from './database.types';
import { isOwnerEmail } from './require-owner';
import { hqAuthKeys } from './supabase';

/**
 * HQ auth for App Router Server Components. `next/headers` only works under
 * `app/`, so this lives apart from `require-owner.ts`, which API routes and
 * Pages Router pages import.
 */

/**
 * Reads the auth cookies, never writes them: a Server Component can't set
 * cookies. `proxy.ts` refreshes the session before the page renders and
 * passes the fresh cookies on with the request.
 */
async function createHqServerClient() {
  const cookieStore = await cookies();
  const { key, url } = hqAuthKeys();
  return createServerClient<Database>(url, key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll() {
        // Read-only here, see above.
      },
    },
  });
}

/**
 * The signed-in owner, or a redirect to the login page. `getUser()` checks
 * the session with Supabase Auth instead of trusting the cookie. Call it in
 * every HQ page and in its `generateMetadata`: layouts don't re-run on
 * navigation, so they can't guard a page. `cache()` makes the second call
 * in the same request free.
 */
export const requireOwner = cache(async (): Promise<User> => {
  const supabase = await createHqServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !isOwnerEmail(user.email)) redirect('/hq/login');
  return user;
});
