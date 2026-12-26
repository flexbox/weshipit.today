import { z } from 'zod';
import { isLinkedinUrl } from './freshness';
import { DRAFT_MAX, POSTING_SOURCES } from './model';

/**
 * Validation of everything that enters the Businesses tables, shared by the
 * MCP tools and the HQ forms.
 */

const DOMAIN =
  /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/;

/**
 * One business = one domain. Accepts a domain or a URL and gives the bare
 * domain ("https://www.Example.com/jobs" → "example.com"), or null.
 */
export function normalizeDomain(input: string): string | null {
  let value = input.trim().toLowerCase();
  if (!value) return null;
  value = value.replace(/^[a-z][a-z0-9+.-]*:\/\//, '');
  value = value.split(/[/?#]/)[0];
  value = value.replace(/^[^@]*@/, '').replace(/:\d+$/, '');
  // Every leading "www.", so the domain stored is the one a lookup finds.
  value = value.replace(/^(www\.)+/, '').replace(/\.$/, '');
  return DOMAIN.test(value) ? value : null;
}

/**
 * A LinkedIn profile URL in one spelling, or null for anything else. Only
 * the address of the profile is kept; the profile itself is never fetched.
 * LinkedIn reads the name of a profile without regard to case, so it is
 * stored in lower case: one profile, one text for the unique index.
 */
export function normalizeLinkedinProfile(input: string): string | null {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    return null;
  }
  if (!isLinkedinUrl(url.href)) return null;
  const match = /^\/in\/([^/]+)\/?$/.exec(url.pathname);
  return match ? `https://www.linkedin.com/in/${match[1].toLowerCase()}` : null;
}

const text = (max: number) => z.string().trim().min(1).max(max);
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => value || null)
    .nullish();

export const httpUrl = z
  .string()
  .trim()
  .max(2000)
  .refine((value) => {
    try {
      return ['http:', 'https:'].includes(new URL(value).protocol);
    } catch {
      return false;
    }
  }, 'URL http(s) attendue');

/** Any id PostgreSQL can compare to a `uuid` column, whatever its version. */
export const uuid = z.guid('identifiant invalide');

const domain = z.string().transform((value, context) => {
  const normalized = normalizeDomain(value);
  if (!normalized) {
    context.addIssue({ code: 'custom', message: 'domaine invalide' });
    return z.NEVER;
  }
  return normalized;
});

const linkedinProfile = z.string().transform((value, context) => {
  const normalized = normalizeLinkedinProfile(value);
  if (!normalized) {
    context.addIssue({
      code: 'custom',
      message: 'URL de profil LinkedIn attendue (linkedin.com/in/…)',
    });
    return z.NEVER;
  }
  return normalized;
});

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date AAAA-MM-JJ');

export const businessInput = z
  .object({
    city: optionalText(120),
    domain,
    headcount: z.number().int().positive().max(1_000_000).nullish(),
    last_funding_amount_eur: z.number().int().positive().nullish(),
    last_funding_date: isoDate.nullish(),
    last_funding_source_url: httpUrl.nullish(),
    name: text(160),
    remote_friendly: z.boolean().nullish(),
    rn_confirmed: z.boolean().optional(),
    rn_evidence_url: httpUrl.nullish(),
  })
  .refine((value) => !value.rn_confirmed || Boolean(value.rn_evidence_url), {
    message: 'rn_evidence_url est obligatoire quand rn_confirmed est vrai',
    path: ['rn_evidence_url'],
  })
  .refine(
    (value) =>
      !(value.last_funding_amount_eur || value.last_funding_date) ||
      Boolean(value.last_funding_source_url),
    {
      message: 'last_funding_source_url est obligatoire avec une levée',
      path: ['last_funding_source_url'],
    },
  );
export type BusinessInput = z.infer<typeof businessInput>;

export const jobPostingInput = z.object({
  business_id: uuid,
  /** `expired`: the page was seen closed (LinkedIn, which HQ never reads). */
  seen: z.enum(['live', 'expired']).default('live'),
  source: z.enum(POSTING_SOURCES),
  title: text(300),
  url: httpUrl,
});
export type JobPostingInput = z.infer<typeof jobPostingInput>;

export const contactInput = z.object({
  business_id: uuid,
  email: z.email().max(320).toLowerCase().nullish(),
  first_name: text(80),
  is_primary: z.boolean().optional(),
  last_name: text(80),
  linkedin_url: linkedinProfile.nullish(),
  /** Public page where the name and role were read. No source, no contact. */
  source_url: httpUrl,
  title: optionalText(160),
});
export type ContactInput = z.infer<typeof contactInput>;

export const actionInput = z.object({
  business_id: uuid,
  draft_body: text(DRAFT_MAX.body),
  draft_subject: optionalText(DRAFT_MAX.subject),
  signal: text(DRAFT_MAX.signal),
});
export type ActionInput = z.infer<typeof actionInput>;

/** One sentence per problem, for a form error or an MCP tool answer. */
export function issuesOf(error: z.ZodError): string {
  return error.issues
    .map((issue) =>
      issue.path.length
        ? `${issue.path.join('.')} : ${issue.message}`
        : issue.message,
    )
    .join(' ; ');
}
