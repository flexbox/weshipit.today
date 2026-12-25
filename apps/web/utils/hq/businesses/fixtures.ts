import type {
  Business,
  BusinessAction,
  BusinessContact,
  JobPosting,
} from './model';
import type { BusinessBundle } from './sync';

/** Rows for the specs of this folder. Not imported by the app. */

export const NOW = new Date('2026-12-14T08:00:00Z');
export const daysAgo = (days: number) =>
  new Date(NOW.getTime() - days * 24 * 60 * 60 * 1000).toISOString();
export const daysFromNow = (days: number) => daysAgo(-days);

export const business = (overrides: Partial<Business> = {}): Business => ({
  city: null,
  contacted_at: null,
  created_at: daysAgo(30),
  disqualified_reason: null,
  domain: 'example.com',
  headcount: null,
  id: 'business-1',
  last_funding_amount_eur: null,
  last_funding_date: null,
  last_funding_source_url: null,
  name: 'Acme',
  note: null,
  remind_at: null,
  remote_friendly: null,
  rn_confirmed: false,
  rn_evidence_url: null,
  status: 'prospect',
  updated_at: daysAgo(1),
  ...overrides,
});

export const contact = (
  overrides: Partial<BusinessContact> = {},
): BusinessContact => ({
  business_id: 'business-1',
  created_at: daysAgo(30),
  email: 'jane@example.com',
  email_status: 'verified',
  first_name: 'Jane',
  hunter_checked_at: null,
  hunter_score: null,
  id: 'contact-1',
  is_primary: true,
  last_name: 'Doe',
  linkedin_url: null,
  opted_out: false,
  source: 'web',
  source_fetched_at: daysAgo(30),
  source_url: 'https://example.com/team',
  title: 'CTO',
  ...overrides,
});

export const posting = (overrides: Partial<JobPosting> = {}): JobPosting => ({
  business_id: 'business-1',
  check_failures: 0,
  expired_reason: null,
  first_seen_at: daysAgo(12),
  id: 'posting-1',
  last_checked_at: daysAgo(1),
  last_seen_at: daysAgo(1),
  source: 'wttj',
  status: 'live',
  title: 'Développeur React Native',
  url: 'https://jobs.example.com/acme/react-native',
  valid_through: null,
  ...overrides,
});

let actionId = 0;
export const action = (
  overrides: Partial<BusinessAction> = {},
): BusinessAction => ({
  business_id: 'business-1',
  cancelled_at: null,
  channel: 'email',
  contact_id: 'contact-1',
  created_at: daysAgo(30),
  done_at: null,
  draft_body: 'Bonjour Jane',
  draft_subject: 'Renfort React Native',
  due_at: daysAgo(30),
  id: `action-${(actionId += 1)}`,
  kind: 'first_message',
  signal: 'Offre publiée il y a 12 jours',
  snoozed_until: null,
  updated_at: daysAgo(30),
  ...overrides,
});

export const bundle = (
  overrides: Partial<BusinessBundle> = {},
): BusinessBundle => ({
  actions: [],
  business: business(),
  contacts: [contact()],
  postings: [posting()],
  ...overrides,
});

/** Spotted with nothing missing: due now, or snoozed to a later day. */
export const readyBundle = (
  id: string,
  firstSeenDays: number,
  snoozedDays?: number,
): BusinessBundle =>
  bundle({
    actions: [
      action({
        snoozed_until:
          snoozedDays === undefined ? null : daysFromNow(snoozedDays),
      }),
    ],
    business: business({ id, name: id }),
    postings: [posting({ first_seen_at: daysAgo(firstSeenDays) })],
  });

/** Contacted a week ago, first follow-up due in `dueDays` (negative: late). */
export const followUpBundle = (id: string, dueDays: number): BusinessBundle =>
  bundle({
    actions: [
      action({ done_at: daysAgo(7) }),
      action({ due_at: daysFromNow(dueDays), kind: 'follow_up_1' }),
    ],
    business: business({ contacted_at: daysAgo(7), id, status: 'contacted' }),
  });
