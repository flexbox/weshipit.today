import { createServerClient } from '@supabase/ssr';
import { type NextRequest, NextResponse } from 'next/server';
import type { Database } from './database.types';
import { hqAuthKeys } from './supabase';

/**
 * Called by `proxy.ts` on every /hq request. When the access token has
 * expired, `getUser()` refreshes it and `setAll` writes the new cookies twice:
 * on the request, so the page's Server Components read the fresh session, and
 * on the response, so the browser keeps it. Server Components can't set
 * cookies themselves. This is not the guard: each page calls
 * `requireOwner()`.
 */
export async function refreshHqSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { key, url } = hqAuthKeys();
  const supabase = createServerClient<Database>(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, options, value } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        for (const [name, value] of Object.entries(headers ?? {})) {
          response.headers.set(name, value);
        }
      },
    },
  });
  await supabase.auth.getUser();
  return response;
}
