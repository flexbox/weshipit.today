import {
  DOMAIN_SEARCH_CREDITS_PER_EMAIL,
  type DomainSearchPerson,
  FINDER_CREDITS,
  HunterError,
  VERIFIER_CREDITS,
  type HunterClient,
} from './hunter';
import { DAY_MS, type EmailStatus, MAX_CONTACTS_PER_BUSINESS } from './model';

/**
 * The guard in front of every Hunter call. Hunter credits are few (50 a
 * month by default), so one search per business, for its primary contact,
 * and none that can be avoided. The database and the client are passed in,
 * so the rules are tested without either.
 */

export const DEFAULT_MONTHLY_BUDGET = 50;
/** A search that found nothing isn't tried again before this many days. */
export const NOT_FOUND_COOLDOWN_DAYS = 90;
/** At or above this score the address counts as verified. */
export const VERIFIED_SCORE = 90;

/** The column takes a whole number from 0 to 100, whatever Hunter answers. */
const wholeScore = (score: number) =>
  Math.max(0, Math.min(100, Math.round(score)));

export function monthlyBudget(
  raw = process.env.HUNTER_MONTHLY_CREDIT_BUDGET,
): number {
  const value = Number(raw);
  // A variable left blank is no budget: `Number(' ')` is 0.
  return raw?.trim() && Number.isFinite(value) && value >= 0
    ? value
    : DEFAULT_MONTHLY_BUDGET;
}

/** First instant of the month, UTC: the budget follows the calendar month. */
export function monthStart(now: Date): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

export interface BudgetState {
  budget: number;
  used: number;
  remaining: number;
}

/**
 * What is left this month: the budget minus what HQ spent, and never more
 * than what Hunter says the plan still has.
 */
export function budgetState(input: {
  budget: number;
  usedThisMonth: number;
  hunterRemaining?: number | null;
}): BudgetState {
  const own = Math.max(0, input.budget - input.usedThisMonth);
  const remaining =
    typeof input.hunterRemaining === 'number'
      ? Math.max(0, Math.min(own, input.hunterRemaining))
      : own;
  return { budget: input.budget, remaining, used: input.usedThisMonth };
}

export type RefusalReason =
  | 'disqualified'
  | 'opted_out'
  | 'not_primary'
  | 'email_known'
  | 'not_found_recently'
  | 'budget_exhausted'
  | 'not_configured';

export const REFUSAL_LABELS: Record<RefusalReason, string> = {
  budget_exhausted:
    'Budget Hunter du mois épuisé : passer par LinkedIn, ou réessayer le mois prochain.',
  disqualified: 'Entreprise écartée : aucune recherche.',
  email_known: 'Email déjà connu.',
  not_configured: 'Hunter n’est pas configuré (HUNTER_API_KEY).',
  not_found_recently: `Hunter n’a rien trouvé il y a moins de ${NOT_FOUND_COOLDOWN_DAYS} jours.`,
  not_primary: 'Recherche réservée au contact principal de l’entreprise.',
  opted_out: 'Ce contact refuse d’être contacté : aucune recherche.',
};

export interface GuardInput {
  businessStatus: string;
  contact: {
    is_primary: boolean;
    opted_out: boolean;
    email: string | null;
    email_status: string;
    hunter_checked_at: string | null;
  };
  remaining: number;
  now: Date;
}

/** Null when the search may run, else why not. Checked before any call. */
export function refusal(input: GuardInput): RefusalReason | null {
  const { contact, now } = input;
  if (input.businessStatus === 'disqualified') return 'disqualified';
  if (contact.opted_out) return 'opted_out';
  if (contact.email) return 'email_known';
  if (!contact.is_primary) return 'not_primary';
  if (
    contact.email_status === 'not_found' &&
    contact.hunter_checked_at &&
    now.getTime() - new Date(contact.hunter_checked_at).getTime() <
      NOT_FOUND_COOLDOWN_DAYS * DAY_MS
  ) {
    return 'not_found_recently';
  }
  if (input.remaining < FINDER_CREDITS) return 'budget_exhausted';
  return null;
}

export interface EmailLookup {
  email: string | null;
  email_status: Extract<
    EmailStatus,
    'verified' | 'found_unverified' | 'not_found'
  >;
  hunter_score: number | null;
  /** The person asked Hunter to stop processing their data. */
  claimed: boolean;
}

export type LookupOutcome =
  | { ok: true; result: EmailLookup; credits: number }
  | { ok: false; reason: RefusalReason }
  /** Hunter failed: nothing changes, LinkedIn stays the way in. */
  | { ok: false; reason: 'hunter_error'; error: HunterError };

export interface LookupDeps {
  hunter: HunterClient | null;
  /** Records one call in the ledger; called once per Hunter request. */
  logUsage(
    endpoint: 'email-finder' | 'email-verifier',
    credits: number,
  ): Promise<void>;
}

/**
 * Finds the email of one contact: one finder call, then one verifier call
 * only when the score is under 90, Hunter's own check didn't settle it, and
 * the budget allows it.
 */
export async function lookUpEmail(
  input: GuardInput & {
    domain: string;
    firstName: string;
    lastName: string;
  },
  deps: LookupDeps,
): Promise<LookupOutcome> {
  const reason = refusal(input);
  if (reason) return { ok: false, reason };
  if (!deps.hunter) return { ok: false, reason: 'not_configured' };

  let credits = 0;
  try {
    const found = await deps.hunter.findEmail({
      domain: input.domain,
      firstName: input.firstName,
      lastName: input.lastName,
    });
    credits += found.credits;
    await deps.logUsage('email-finder', found.credits);
    if (!found.found) {
      return {
        credits,
        ok: true,
        result: {
          claimed: found.claimed,
          email: null,
          email_status: 'not_found',
          hunter_score: null,
        },
      };
    }

    let verified =
      found.score >= VERIFIED_SCORE || found.verification === 'valid';
    let score = found.score;
    const canVerify = input.remaining - found.credits >= VERIFIER_CREDITS;
    if (!verified && canVerify) {
      try {
        const check = await deps.hunter.verifyEmail(found.email);
        credits += check.credits;
        await deps.logUsage('email-verifier', check.credits);
        if (check.done) {
          if (check.status === 'invalid' || check.status === 'disposable') {
            return {
              credits,
              ok: true,
              result: {
                claimed: false,
                email: null,
                email_status: 'not_found',
                hunter_score: wholeScore(check.score),
              },
            };
          }
          score = Math.max(score, check.score);
          verified = check.status === 'valid' || check.score >= VERIFIED_SCORE;
        }
      } catch (error) {
        // The address was found and paid for: keep it, unverified.
        if (!(error instanceof HunterError)) throw error;
      }
    }
    return {
      credits,
      ok: true,
      result: {
        claimed: false,
        email: found.email,
        email_status: verified ? 'verified' : 'found_unverified',
        hunter_score: wholeScore(score),
      },
    };
  } catch (error) {
    if (error instanceof HunterError) {
      return { error, ok: false, reason: 'hunter_error' };
    }
    throw error;
  }
}

/* ------------------------------------------------------------------ */
/* Decision-makers (Domain Search)                                      */
/* ------------------------------------------------------------------ */

/** At most this many people per search: each one costs a credit. */
export const DECISION_MAKERS_PER_SEARCH = 2;
/** One search per business in this many days, whatever it returned. */
export const DOMAIN_SEARCH_COOLDOWN_DAYS = 90;

/**
 * The titles asked of Hunter, best first, from the headcount (the same
 * targeting as the Monday task). Hunter matches equivalents: "CTO" also
 * finds "Co-founder & CTO".
 */
export function decisionMakerTitles(headcount: number | null): string[] {
  if (headcount !== null && headcount < 50) {
    return ['CTO', 'Co-founder', 'CEO'];
  }
  if (headcount !== null && headcount > 300) {
    return ['Head of Mobile', 'Engineering Manager'];
  }
  const mid = [
    'CTO',
    'VP Engineering',
    'Head of Mobile',
    'Engineering Manager',
  ];
  // Unknown size: a small company's founders are worth a try too.
  return headcount === null ? [...mid, 'Co-founder', 'CEO'] : mid;
}

const TITLE_PATTERNS: Record<string, RegExp> = {
  CEO: /\b(ceo|chief executive)\b/i,
  'Co-founder': /\b(co-?founder|cofondat|fondat|founder)/i,
  CTO: /\b(cto|chief technology)\b/i,
  'Engineering Manager': /\bengineering manager\b/i,
  'Head of Mobile': /\bhead of (mobile|apps?)\b/i,
  'VP Engineering': /\b(vp|vice president)\b.*\bengineering\b/i,
};

/** Rank of a position in the titles asked: lower is better. */
function titleRank(position: string | null, titles: readonly string[]): number {
  if (!position) return titles.length;
  const index = titles.findIndex((title) =>
    (TITLE_PATTERNS[title] ?? new RegExp(title, 'i')).test(position),
  );
  return index === -1 ? titles.length : index;
}

/** The people, best decision-maker first, then the surest address. */
export function rankDecisionMakers(
  people: readonly DomainSearchPerson[],
  titles: readonly string[],
): DomainSearchPerson[] {
  return [...people].sort(
    (a, b) =>
      titleRank(a.position, titles) - titleRank(b.position, titles) ||
      b.confidence - a.confidence,
  );
}

export type DecisionMakerRefusal =
  | 'disqualified'
  | 'contacts_full'
  | 'searched_recently'
  | 'budget_exhausted'
  | 'not_configured';

export const DECISION_MAKER_REFUSAL_LABELS: Record<
  DecisionMakerRefusal,
  string
> = {
  budget_exhausted:
    'Budget Hunter du mois épuisé : chercher le décideur sur le web, ou réessayer le mois prochain.',
  contacts_full: `Déjà ${MAX_CONTACTS_PER_BUSINESS} contacts pour cette entreprise : c’est le maximum.`,
  disqualified: 'Entreprise écartée : aucune recherche.',
  not_configured: 'Hunter n’est pas configuré (HUNTER_API_KEY).',
  searched_recently: `Hunter a déjà cherché les décideurs de cette entreprise il y a moins de ${DOMAIN_SEARCH_COOLDOWN_DAYS} jours.`,
};

export interface DecisionMakerGuardInput {
  businessStatus: string;
  contactCount: number;
  /** Last Domain Search for this business, null when never. */
  lastSearchAt: string | null;
  remaining: number;
  now: Date;
}

/**
 * How many people the search may return (its limit, so its highest cost),
 * or why it may not run. Checked before any call.
 */
export function decisionMakerLimit(
  input: DecisionMakerGuardInput,
): { ok: true; limit: number } | { ok: false; reason: DecisionMakerRefusal } {
  if (input.businessStatus === 'disqualified') {
    return { ok: false, reason: 'disqualified' };
  }
  const slots = MAX_CONTACTS_PER_BUSINESS - input.contactCount;
  if (slots <= 0) return { ok: false, reason: 'contacts_full' };
  if (
    input.lastSearchAt &&
    input.now.getTime() - new Date(input.lastSearchAt).getTime() <
      DOMAIN_SEARCH_COOLDOWN_DAYS * DAY_MS
  ) {
    return { ok: false, reason: 'searched_recently' };
  }
  const affordable = Math.floor(
    input.remaining / DOMAIN_SEARCH_CREDITS_PER_EMAIL,
  );
  const limit = Math.min(DECISION_MAKERS_PER_SEARCH, slots, affordable);
  if (limit < 1) return { ok: false, reason: 'budget_exhausted' };
  return { limit, ok: true };
}

/** At or above this score, or valid for Hunter, an address is verified. */
export function emailStatusOf(
  person: Pick<DomainSearchPerson, 'confidence' | 'verification'>,
): Extract<EmailStatus, 'verified' | 'found_unverified'> {
  return person.verification === 'valid' || person.confidence >= VERIFIED_SCORE
    ? 'verified'
    : 'found_unverified';
}
