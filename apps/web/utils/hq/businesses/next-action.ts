import {
  type Angle,
  type BusinessStatus,
  type Channel,
  DAY_MS,
  type EmailStatus,
  FOLLOW_UP_1_DAYS,
  FOLLOW_UP_2_DAYS,
  MIN_DAYS_BETWEEN_MESSAGES,
  NO_REPLY_AFTER_DAYS,
  UNFILLED_ROLE_DAYS,
} from './model';

/**
 * What a business needs next, from its current state alone. Pure: the open
 * action row in the database is only a copy of this answer, so a write that
 * failed halfway is repaired by computing it again.
 */

export interface NextActionInput {
  status: BusinessStatus;
  /** When the first message of the current round was marked done. */
  contactedAt: Date | null;
  /** Reminder date of a business in discussion. */
  remindAt: Date | null;
  primary: {
    optedOut: boolean;
    emailStatus: EmailStatus;
    hasLinkedin: boolean;
  } | null;
  /**
   * Age in days of the oldest posting that counts as live, null when none
   * does (see `livePostings`).
   */
  livePostingAgeDays: number | null;
  /** Follow-ups marked done since `contactedAt`. */
  followUpsDone: number;
  lastFollowUpDoneAt: Date | null;
  now: Date;
}

export type NextAction =
  | {
      kind: 'first_message' | 'follow_up_1' | 'follow_up_2';
      channel: Channel;
      angle: Angle;
      dueAt: Date;
      /** The email was found but not verified: the UI shows a badge. */
      emailUnverified: boolean;
    }
  | { kind: 'reminder'; dueAt: Date }
  /** No message left to send: the business is closed without a reply. */
  | { kind: 'close_no_reply' }
  | null;

const addDays = (date: Date, days: number) =>
  new Date(date.getTime() + days * DAY_MS);

const later = (a: Date, b: Date) => (a.getTime() >= b.getTime() ? a : b);

const hasEmail = (status: EmailStatus) =>
  status === 'verified' || status === 'found_unverified';

/** Email when one was found, LinkedIn otherwise, null with neither. */
export function contactChannel(
  primary: NextActionInput['primary'],
): Channel | null {
  if (!primary || primary.optedOut) return null;
  if (hasEmail(primary.emailStatus)) return 'email';
  return primary.hasLinkedin ? 'linkedin' : null;
}

/**
 * A posting still live after 60 days is a role nobody filled. Under 60 days
 * the pitch is a reinforcement while they hire. The brief only names the
 * under-30 and over-60 cases; 30 to 59 days fall with the first.
 */
export function firstMessageAngle(livePostingAgeDays: number | null): Angle {
  return livePostingAgeDays !== null && livePostingAgeDays >= UNFILLED_ROLE_DAYS
    ? 'unfilled_role'
    : 'reinforcement';
}

/** With no posting left live, a follow-up asks whether the hire was made. */
export function followUpAngle(livePostingAgeDays: number | null): Angle {
  return livePostingAgeDays === null
    ? 'hiring_done'
    : firstMessageAngle(livePostingAgeDays);
}

export function computeNextAction(input: NextActionInput): NextAction {
  const { now, primary, status } = input;

  if (status === 'in_discussion') {
    return input.remindAt ? { dueAt: input.remindAt, kind: 'reminder' } : null;
  }
  if (status !== 'prospect' && status !== 'contacted') return null;

  // An opted-out contact blocks every message, whatever the rest says.
  const channel = contactChannel(primary);
  if (!channel || !primary) return null;
  const emailUnverified =
    channel === 'email' && primary.emailStatus === 'found_unverified';

  if (status === 'prospect') {
    return {
      angle: firstMessageAngle(input.livePostingAgeDays),
      channel,
      dueAt: now,
      emailUnverified,
      kind: 'first_message',
    };
  }

  // Contacted. Without the date of the first message nothing can be planned.
  if (!input.contactedAt) return null;
  const angle = followUpAngle(input.livePostingAgeDays);

  if (input.followUpsDone <= 0) {
    return {
      angle,
      channel,
      dueAt: addDays(input.contactedAt, FOLLOW_UP_1_DAYS),
      emailUnverified,
      kind: 'follow_up_1',
    };
  }
  if (input.followUpsDone === 1) {
    const planned = addDays(input.contactedAt, FOLLOW_UP_2_DAYS);
    return {
      angle,
      channel,
      // A late first follow-up pushes the second one a week further.
      dueAt: input.lastFollowUpDoneAt
        ? later(
            planned,
            addDays(input.lastFollowUpDoneAt, MIN_DAYS_BETWEEN_MESSAGES),
          )
        : planned,
      emailUnverified,
      kind: 'follow_up_2',
    };
  }
  const closesAt = addDays(
    input.lastFollowUpDoneAt ?? input.contactedAt,
    NO_REPLY_AFTER_DAYS,
  );
  return now.getTime() >= closesAt.getTime()
    ? { kind: 'close_no_reply' }
    : null;
}
