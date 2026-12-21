import { parisDayNumber } from './dates';

/**
 * The bet behind this tool: holding the Monday session every week brings
 * replies, then calls, then a customer. These counters say whether it holds,
 * and flag the four signals that would call it off. Nothing is ever blocked.
 * Pure.
 */

/** Businesses closed without a reply before the approach is questioned. */
export const NO_REPLY_LIMIT = 50;
export const SKIPPED_MONDAYS_LIMIT = 3;
export const CALL_DEADLINE_MONTHS = 3;
export const CUSTOMER_DEADLINE_MONTHS = 6;

export interface BetInput {
  businesses: readonly { id: string; status: string }[];
  activities: readonly {
    business_id: string;
    type: string;
    created_at: string;
    detail?: unknown;
  }[];
  now: Date;
}

export interface BetCounters {
  /** Businesses that received a first message. */
  contacted: number;
  closedNoReply: number;
  replies: number;
  calls: number;
  customers: number;
  /** Weeks with at least one message marked done. */
  weeksHeld: number;
  /** Full weeks without a message, counted back from last week. */
  weeksSkippedInARow: number;
  /** Date of the first message marked done, null before it. */
  startedAt: string | null;
  callDeadline: string | null;
  customerDeadline: string | null;
  alerts: BetAlert[];
}

export type BetAlert =
  'mondays_skipped' | 'no_call' | 'no_customer' | 'no_reply_limit';

export const BET_ALERT_LABELS: Record<BetAlert, string> = {
  mondays_skipped: `${SKIPPED_MONDAYS_LIMIT} lundis sautés de suite`,
  no_call: `${CALL_DEADLINE_MONTHS} mois sans appel`,
  no_customer: `${CUSTOMER_DEADLINE_MONTHS} mois sans client`,
  no_reply_limit: `${NO_REPLY_LIMIT} entreprises closes sans réponse`,
};

/**
 * The Monday (as a day number) of the week a moment falls in, on the Paris
 * calendar: a message sent on Monday at 00:30 in Paris belongs to that
 * Monday.
 */
export function weekOf(moment: Date): number {
  const dayNumber = parisDayNumber(moment);
  // 1970-01-01 was a Thursday: day 4 is the first Monday.
  return dayNumber - ((((dayNumber - 4) % 7) + 7) % 7);
}

export function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  const day = result.getUTCDate();
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + months);
  const lastDay = new Date(
    Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0),
  ).getUTCDate();
  result.setUTCDate(Math.min(day, lastDay));
  return result;
}

const isFirstMessage = (detail: unknown) =>
  typeof detail === 'object' &&
  detail !== null &&
  (detail as { kind?: unknown }).kind === 'first_message';

export function betCounters({
  activities,
  businesses,
  now,
}: BetInput): BetCounters {
  const sent = activities.filter(
    (activity) => activity.type === 'message_sent',
  );
  const distinct = (type: string) =>
    new Set(
      activities
        .filter((activity) => activity.type === type)
        .map((activity) => activity.business_id),
    ).size;

  const contacted = new Set(
    sent
      .filter((activity) => isFirstMessage(activity.detail))
      .map((activity) => activity.business_id),
  ).size;
  const closedNoReply = businesses.filter(
    (business) => business.status === 'no_reply',
  ).length;
  const customers = businesses.filter(
    (business) => business.status === 'customer',
  ).length;
  const calls = distinct('call_booked');

  const sentAt = sent.map((activity) => new Date(activity.created_at));
  const weeks = new Set(sentAt.map(weekOf));
  const startedAt =
    sentAt.length > 0
      ? new Date(Math.min(...sentAt.map((date) => date.getTime())))
      : null;

  // The current week isn't over, so it can't count as skipped.
  let weeksSkippedInARow = 0;
  if (startedAt) {
    const firstWeek = weekOf(startedAt);
    for (let week = weekOf(now) - 7; week >= firstWeek; week -= 7) {
      if (weeks.has(week)) break;
      weeksSkippedInARow += 1;
    }
    // A message this week ends the streak.
    if (weeks.has(weekOf(now))) weeksSkippedInARow = 0;
  }

  const callDeadline = startedAt && addMonths(startedAt, CALL_DEADLINE_MONTHS);
  const customerDeadline =
    startedAt && addMonths(startedAt, CUSTOMER_DEADLINE_MONTHS);

  const alerts: BetAlert[] = [];
  if (weeksSkippedInARow >= SKIPPED_MONDAYS_LIMIT)
    alerts.push('mondays_skipped');
  if (callDeadline && now >= callDeadline && calls === 0)
    alerts.push('no_call');
  if (customerDeadline && now >= customerDeadline && customers === 0) {
    alerts.push('no_customer');
  }
  if (closedNoReply >= NO_REPLY_LIMIT) alerts.push('no_reply_limit');

  return {
    alerts,
    callDeadline: callDeadline?.toISOString() ?? null,
    calls,
    closedNoReply,
    contacted,
    customerDeadline: customerDeadline?.toISOString() ?? null,
    customers,
    replies: distinct('replied'),
    startedAt: startedAt?.toISOString() ?? null,
    weeksHeld: weeks.size,
    weeksSkippedInARow,
  };
}
