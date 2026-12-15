import { createHash, timingSafeEqual } from 'node:crypto';

/**
 * Checks the `Authorization: Bearer …` header of a machine caller (the
 * Monday task on the MCP route, Vercel on the scheduled routes) against a
 * secret from the environment.
 */

const digest = (value: string) => createHash('sha256').update(value).digest();

/**
 * True only when a secret is configured and the header carries it. Both
 * sides are hashed first, so the comparison takes the same time whatever
 * the length or the content of what was sent.
 */
export function bearerMatches(
  header: string | string[] | undefined,
  secret: string | undefined,
): boolean {
  if (!secret) return false;
  const value = Array.isArray(header) ? header[0] : header;
  const match = /^Bearer\s+(\S+)\s*$/i.exec(value ?? '');
  if (!match) return false;
  return timingSafeEqual(digest(match[1]), digest(secret));
}
