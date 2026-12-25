import {
  type BusinessAction,
  type BusinessContact,
  DAY_MS,
  type EmailStatus,
  type JobPosting,
  VOUCHED_FOR_DAYS,
} from './model';
import { contactChannel } from './next-action';

/**
 * "Nothing unfinished in my list": a business only shows in the Monday
 * session once the research is done. Pure.
 */

type PostingLike = Pick<
  JobPosting,
  'status' | 'first_seen_at' | 'last_seen_at'
>;

/**
 * Postings that count as live: checked live by HQ, or unreadable by the
 * daily check but seen live by the Monday task in the last 7 days.
 */
export function livePostings<T extends PostingLike>(
  postings: readonly T[],
  now: Date,
): T[] {
  const vouchedSince = now.getTime() - VOUCHED_FOR_DAYS * DAY_MS;
  return postings.filter(
    (posting) =>
      posting.status === 'live' ||
      (posting.status === 'unverifiable' &&
        new Date(posting.last_seen_at).getTime() >= vouchedSince),
  );
}

/** Whole days since a posting was first seen. */
export function postingAgeDays(
  posting: Pick<JobPosting, 'first_seen_at'>,
  now: Date,
): number {
  return Math.max(
    0,
    Math.floor(
      (now.getTime() - new Date(posting.first_seen_at).getTime()) / DAY_MS,
    ),
  );
}

/** Age of the oldest live posting, null when none is live. */
export function livePostingAgeDays(
  postings: readonly PostingLike[],
  now: Date,
): number | null {
  const live = livePostings(postings, now);
  if (live.length === 0) return null;
  return Math.max(...live.map((posting) => postingAgeDays(posting, now)));
}

/** What the postings of a business amount to, as one badge on its card. */
export interface PostingSummary {
  /**
   * `live`: HQ read at least one live. `vouched`: none read live, but the
   * Monday task saw one in the last 7 days, which counts as live too.
   * `unverifiable` and `expired`: nothing counts as live any more.
   */
  status: 'live' | 'vouched' | 'unverifiable' | 'expired' | 'none';
  /** How many postings are in that state; live and vouched count together. */
  count: number;
  /** Days since the freshest posting that counts as live was first seen. */
  ageDays: number | null;
}

/**
 * The same rule as `livePostings`, so a card never says "live" about a
 * business that still lacks a live posting.
 */
export function postingSummary(
  postings: readonly PostingLike[],
  now: Date,
): PostingSummary {
  const live = livePostings(postings, now);
  if (live.length > 0) {
    return {
      ageDays: Math.min(...live.map((posting) => postingAgeDays(posting, now))),
      count: live.length,
      status: live.some((posting) => posting.status === 'live')
        ? 'live'
        : 'vouched',
    };
  }
  for (const status of ['unverifiable', 'expired'] as const) {
    const count = postings.filter(
      (posting) => posting.status === status,
    ).length;
    if (count > 0) return { ageDays: null, count, status };
  }
  return { ageDays: null, count: 0, status: 'none' };
}

/** Each label completes the sentence "Il manque : …". */
export const MISSING_LABELS = {
  contact: 'un contact',
  contact_channel: 'un email ou un profil LinkedIn',
  contact_opted_out: 'un contact qui accepte d’être contacté',
  draft: 'un brouillon',
  live_posting: 'une offre en ligne',
  signal: 'une raison de contacter maintenant',
} as const;
export type MissingPiece = keyof typeof MISSING_LABELS;

export interface ReadinessInput {
  contacts: readonly Pick<
    BusinessContact,
    'is_primary' | 'opted_out' | 'email_status' | 'linkedin_url'
  >[];
  postings: readonly PostingLike[];
  /** The open first-message action, if the Monday task wrote one. */
  action: Pick<
    BusinessAction,
    'signal' | 'draft_subject' | 'draft_body' | 'channel'
  > | null;
  now: Date;
}

/** What a spotted business still lacks before it can be contacted. */
export function missingPieces(input: ReadinessInput): MissingPiece[] {
  const missing: MissingPiece[] = [];
  const primary = input.contacts.find((contact) => contact.is_primary);

  if (!primary) {
    missing.push('contact');
  } else if (primary.opted_out) {
    missing.push('contact_opted_out');
  } else if (
    !contactChannel({
      emailStatus: primary.email_status as EmailStatus,
      hasLinkedin: Boolean(primary.linkedin_url),
      optedOut: false,
    })
  ) {
    missing.push('contact_channel');
  }

  if (!input.action?.signal?.trim()) missing.push('signal');
  const hasBody = Boolean(input.action?.draft_body?.trim());
  // An email also needs its subject line.
  const hasSubject =
    input.action?.channel !== 'email' ||
    Boolean(input.action?.draft_subject?.trim());
  if (!hasBody || !hasSubject) missing.push('draft');

  if (livePostings(input.postings, input.now).length === 0) {
    missing.push('live_posting');
  }
  return missing;
}

export const isReady = (input: ReadinessInput) =>
  missingPieces(input).length === 0;
