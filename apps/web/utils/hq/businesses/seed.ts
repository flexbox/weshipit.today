import { z } from 'zod';
import { POSTING_SOURCES } from './model';
import {
  type Db,
  disqualify,
  saveNote,
  upsertBusiness,
  upsertJobPosting,
} from './repository';
import {
  type BusinessInput,
  businessInput,
  httpUrl,
  issuesOf,
} from './schemas';

/**
 * Imports businesses from a file David wrote and reviewed. The file lives
 * outside git (the repository is public). Nothing here looks an email up,
 * and nothing is invented: an entry holds only what was read somewhere.
 */

const BUSINESS_KEYS = [
  'city',
  'domain',
  'headcount',
  'last_funding_amount_eur',
  'last_funding_date',
  'last_funding_source_url',
  'name',
  'remote_friendly',
  'rn_confirmed',
  'rn_evidence_url',
] as const;
const EXTRA_KEYS = ['disqualified_reason', 'note', 'postings'] as const;
const KNOWN_KEYS = new Set<string>([...BUSINESS_KEYS, ...EXTRA_KEYS]);

const extras = z.object({
  /** Sets the business aside with this reason. */
  disqualified_reason: z.string().trim().min(1).max(300).nullish(),
  /** What is already known; shown on the sheet of the business. */
  note: z.string().trim().min(1).max(2000).nullish(),
  /** Only postings whose exact URL was seen. */
  postings: z
    .array(
      z.object({
        source: z.enum(POSTING_SOURCES),
        title: z.string().trim().min(1).max(300),
        url: httpUrl,
      }),
    )
    .default([]),
});

export interface SeedEntry {
  business: BusinessInput;
  disqualifiedReason: string | null;
  note: string | null;
  postings: z.infer<typeof extras>['postings'];
}

export type SeedParse =
  { ok: true; entries: SeedEntry[] } | { ok: false; errors: string[] };

/** Reads the file's content; every problem is reported, none is skipped. */
export function parseSeed(raw: unknown): SeedParse {
  if (!Array.isArray(raw)) {
    return { errors: ['Le fichier doit contenir une liste.'], ok: false };
  }
  const errors: string[] = [];
  const entries: SeedEntry[] = [];
  const domains = new Set<string>();

  raw.forEach((item, index) => {
    const label = `Entrée ${index + 1}`;
    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      errors.push(`${label} : un objet est attendu.`);
      return;
    }
    const record = item as Record<string, unknown>;
    const name = typeof record.name === 'string' ? ` (${record.name})` : '';
    const unknown = Object.keys(record).filter((key) => !KNOWN_KEYS.has(key));
    if (unknown.length > 0) {
      errors.push(`${label}${name} : champ inconnu ${unknown.join(', ')}.`);
      return;
    }
    const business = businessInput.safeParse(record);
    const rest = extras.safeParse(record);
    if (!business.success || !rest.success) {
      for (const result of [business, rest]) {
        if (!result.success) {
          errors.push(`${label}${name} : ${issuesOf(result.error)}.`);
        }
      }
      return;
    }
    if (domains.has(business.data.domain)) {
      errors.push(
        `${label}${name} : le domaine ${business.data.domain} est en double.`,
      );
      return;
    }
    domains.add(business.data.domain);
    entries.push({
      business: business.data,
      disqualifiedReason: rest.data.disqualified_reason ?? null,
      note: rest.data.note ?? null,
      postings: rest.data.postings,
    });
  });

  return errors.length > 0 ? { errors, ok: false } : { entries, ok: true };
}

export interface SeedReport {
  created: string[];
  existing: string[];
  postings: number;
  disqualified: string[];
}

/**
 * Writes the entries. Running it twice changes nothing the second time: a
 * business is found by its domain, a posting by its URL, a note is only
 * written when the business has none, and a business that David already
 * set aside or moved on is not touched.
 */
export async function importSeed(
  db: Db,
  entries: SeedEntry[],
  now = new Date(),
): Promise<SeedReport> {
  const report: SeedReport = {
    created: [],
    disqualified: [],
    existing: [],
    postings: 0,
  };
  for (const entry of entries) {
    const { business, created } = await upsertBusiness(db, entry.business);
    (created ? report.created : report.existing).push(business.domain);

    if (entry.note && !business.note) {
      await saveNote(
        db,
        business.id,
        { note: entry.note, remindAt: business.remind_at },
        now,
      );
    }
    for (const posting of entry.postings) {
      const result = await upsertJobPosting(
        db,
        { ...posting, business_id: business.id, seen: 'live' },
        'owner',
        now,
      );
      if (result.created) report.postings += 1;
    }
    if (entry.disqualifiedReason && business.status === 'prospect') {
      await disqualify(db, business.id, entry.disqualifiedReason, now);
      report.disqualified.push(business.domain);
    }
  }
  return report;
}

/** The domains of the file that HQ already knows. Reads only. */
export async function knownDomains(
  db: Db,
  entries: SeedEntry[],
): Promise<Set<string>> {
  const domains = entries.map((entry) => entry.business.domain);
  if (domains.length === 0) return new Set();
  const { data, error } = await db
    .from('businesses')
    .select('domain')
    .in('domain', domains);
  if (error) throw error;
  return new Set(data.map((row) => row.domain));
}
