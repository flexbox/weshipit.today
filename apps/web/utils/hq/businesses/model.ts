import type { Database } from '../database.types';

/**
 * Vocabulary of the prospecting side of HQ. A Business is a company found by
 * the Monday watch; it is never called a "lead" (a Lead is a newsletter
 * signup). See docs/hq/businesses-spec-fonctionnelle.html.
 */

type Tables = Database['public']['Tables'];
export type Business = Tables['businesses']['Row'];
export type JobPosting = Tables['business_job_postings']['Row'];
export type BusinessContact = Tables['business_contacts']['Row'];
export type BusinessAction = Tables['business_actions']['Row'];
export type BusinessActivity = Tables['business_activities']['Row'];

export const BUSINESS_STATUSES = [
  'prospect',
  'contacted',
  'in_discussion',
  'customer',
  'no_reply',
  'disqualified',
] as const;
export type BusinessStatus = (typeof BUSINESS_STATUSES)[number];

export const STATUS_LABELS: Record<BusinessStatus, string> = {
  contacted: 'Contactée',
  customer: 'Cliente',
  disqualified: 'Écartée',
  in_discussion: 'En discussion',
  no_reply: 'Sans réponse',
  prospect: 'Repérée',
};

export const POSTING_SOURCES = [
  'wttj',
  'reactnative-jobs',
  'linkedin',
  'other',
] as const;
export type PostingSource = (typeof POSTING_SOURCES)[number];

export const POSTING_STATUSES = ['live', 'expired', 'unverifiable'] as const;
export type PostingStatus = (typeof POSTING_STATUSES)[number];

export const EXPIRED_REASONS = [
  'not_found',
  'valid_through',
  'filled',
  'redirected',
  'unreachable',
] as const;
export type ExpiredReason = (typeof EXPIRED_REASONS)[number];

export const EXPIRED_REASON_LABELS: Record<ExpiredReason, string> = {
  filled: 'offre pourvue',
  not_found: 'page introuvable',
  redirected: 'redirigée vers une liste',
  unreachable: 'injoignable',
  valid_through: 'date de validité dépassée',
};

export const EMAIL_STATUSES = [
  'verified',
  'found_unverified',
  'not_found',
  'none',
] as const;
export type EmailStatus = (typeof EMAIL_STATUSES)[number];

export const CONTACT_SOURCES = ['web', 'hunter', 'manual'] as const;
export type ContactSource = (typeof CONTACT_SOURCES)[number];

export const ACTION_KINDS = [
  'first_message',
  'follow_up_1',
  'follow_up_2',
  'reminder',
] as const;
export type ActionKind = (typeof ACTION_KINDS)[number];

export const CHANNELS = ['email', 'linkedin'] as const;
export type Channel = (typeof CHANNELS)[number];

/** Why the message is worth sending now; drives the draft's pitch. */
export const ANGLES = [
  'reinforcement',
  'unfilled_role',
  'hiring_done',
] as const;
export type Angle = (typeof ANGLES)[number];

export const ANGLE_LABELS: Record<Angle, string> = {
  hiring_done: 'recrutement abouti ? onboarding ou audit',
  reinforcement: 'renfort pendant le recrutement',
  unfilled_role: 'poste non pourvu, mission ou intérim technique',
};

export const ACTIVITY_TYPES = [
  'posting_detected',
  'posting_expired',
  'posting_revived',
  'email_found',
  'email_not_found',
  'contacts_found',
  'contacts_not_found',
  'message_sent',
  'replied',
  'call_booked',
  'status_changed',
  'snoozed',
  'note',
] as const;
export type ActivityType = (typeof ACTIVITY_TYPES)[number];

export const ACTIVITY_ACTORS = ['owner', 'task', 'system'] as const;
export type ActivityActor = (typeof ACTIVITY_ACTORS)[number];

export const MAX_CONTACTS_PER_BUSINESS = 3;

export const DAY_MS = 24 * 60 * 60 * 1000;

/** Follow-ups are due 7 and 21 days after the first message. */
export const FOLLOW_UP_1_DAYS = 7;
export const FOLLOW_UP_2_DAYS = 21;
/** A follow-up never comes less than a week after the previous message. */
export const MIN_DAYS_BETWEEN_MESSAGES = 7;
/** Silence after the second follow-up closes the business as "no reply". */
export const NO_REPLY_AFTER_DAYS = 14;
/** A posting that stays live this long changes the pitch to "unfilled role". */
export const UNFILLED_ROLE_DAYS = 60;
/**
 * A posting the daily check can't read counts as live while the Monday task
 * saw it within this many days.
 */
export const VOUCHED_FOR_DAYS = 7;

/** Longest signal, subject and body a draft can hold. */
export const DRAFT_MAX = { body: 4000, signal: 300, subject: 150 } as const;
