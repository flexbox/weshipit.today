import {
  BUSINESS_STATUSES,
  DAY_MS,
  EMAIL_STATUSES,
  FOLLOW_UP_1_DAYS,
  FOLLOW_UP_2_DAYS,
  MIN_DAYS_BETWEEN_MESSAGES,
  NO_REPLY_AFTER_DAYS,
  UNFILLED_ROLE_DAYS,
} from './model';
import {
  computeNextAction,
  contactChannel,
  type NextAction,
  type NextActionInput,
} from './next-action';

// Exhaustive loops take seconds, and more when every project runs at once:
// the default of 5 s per test and per hook is too tight for them.
jest.setTimeout(60_000);

/**
 * Invariants of `computeNextAction`, proved by enumeration.
 *
 * The function reads its input through a handful of comparisons only
 * (next-action.ts): the status against five names (lines 94, 97, 105), the
 * primary contact through `contactChannel` (68-70), the posting age against
 * null and 60 days (79, 86), the number of follow-ups against 0 and 1 (119,
 * 128), the dates against null (95, 116, 134), `now` against the closing
 * date (148), and the two candidate dates of the second follow-up against
 * each other (59). Dates are otherwise only shifted by a fixed number of
 * days, so moving every date by the same amount changes nothing.
 *
 * The domain below holds, for each of those comparisons, a value on each
 * side and one on the boundary. Every combination is checked, so each
 * property holds for every input the function can tell apart.
 */

const T0 = Date.UTC(2026, 0, 5, 9);
const at = (ms: number) => new Date(ms);

const PRIMARIES: NextActionInput['primary'][] = [
  null,
  ...[false, true].flatMap((optedOut) =>
    EMAIL_STATUSES.flatMap((emailStatus) =>
      [false, true].map((hasLinkedin) => ({
        emailStatus,
        hasLinkedin,
        optedOut,
      })),
    ),
  ),
];

/** Both sides of "a late first follow-up pushes the second one". */
const LAST_FOLLOW_UPS = [
  null,
  T0 + 7 * DAY_MS,
  T0 + 14 * DAY_MS - 1,
  T0 + 14 * DAY_MS,
  T0 + 14 * DAY_MS + 1,
  T0 + 30 * DAY_MS,
];

const AGES = [null, 0, UNFILLED_ROLE_DAYS - 1, UNFILLED_ROLE_DAYS, 400];
const FOLLOW_UPS_DONE = [-1, 0, 1, 2, 3];
const REMIND = T0 + 3 * DAY_MS;

function* everyInput(): Generator<NextActionInput> {
  for (const status of BUSINESS_STATUSES) {
    for (const primary of PRIMARIES) {
      for (const contactedAt of [null, T0]) {
        for (const followUpsDone of FOLLOW_UPS_DONE) {
          for (const last of LAST_FOLLOW_UPS) {
            const closesAt = (last ?? contactedAt ?? T0) + 14 * DAY_MS;
            for (const livePostingAgeDays of AGES) {
              for (const remindAt of [null, REMIND]) {
                for (const now of [
                  T0,
                  closesAt - 1,
                  closesAt,
                  closesAt + 1,
                  closesAt + 400 * DAY_MS,
                ]) {
                  yield {
                    contactedAt: contactedAt === null ? null : at(contactedAt),
                    followUpsDone,
                    lastFollowUpDoneAt: last === null ? null : at(last),
                    livePostingAgeDays,
                    now: at(now),
                    primary,
                    remindAt: remindAt === null ? null : at(remindAt),
                    status,
                  };
                }
              }
            }
          }
        }
      }
    }
  }
}

const INPUTS = [...everyInput()];
const isMessage = (
  next: NextAction,
): next is Extract<NextAction, { channel: unknown }> =>
  next !== null && 'channel' in next;

/** Checks `rule` on every input and reports the first one that breaks it. */
function forEvery(rule: (input: NextActionInput, next: NextAction) => boolean) {
  for (const input of INPUTS) {
    if (!rule(input, computeNextAction(input))) {
      throw new Error(`broken for ${JSON.stringify(input)}`);
    }
  }
}

describe('computeNextAction, for every input it can tell apart', () => {
  it('covers the domain', () => {
    expect(INPUTS).toHaveLength(6 * 17 * 2 * 5 * 6 * 5 * 2 * 5);
  });

  it('answers each status with the kinds that status allows, and never throws', () => {
    const allowed: Record<string, (string | null)[]> = {
      contacted: ['follow_up_1', 'follow_up_2', 'close_no_reply', null],
      customer: [null],
      disqualified: [null],
      in_discussion: ['reminder', null],
      no_reply: [null],
      prospect: ['first_message', null],
    };
    forEvery((input, next) =>
      allowed[input.status].includes(next?.kind ?? null),
    );
  });

  it('never plans a message without a primary contact who can be reached', () => {
    forEvery(
      (input, next) =>
        !isMessage(next) || contactChannel(input.primary) !== null,
    );
  });

  it('never plans a message for a contact who opted out', () => {
    forEvery((input, next) => !isMessage(next) || !input.primary?.optedOut);
  });

  it('writes by email exactly when an email was found, else by LinkedIn', () => {
    forEvery((input, next) => {
      if (!isMessage(next)) return true;
      const hasEmail = ['verified', 'found_unverified'].includes(
        input.primary?.emailStatus ?? '',
      );
      return (
        next.channel === (hasEmail ? 'email' : 'linkedin') &&
        (hasEmail || Boolean(input.primary?.hasLinkedin)) &&
        next.emailUnverified ===
          (input.primary?.emailStatus === 'found_unverified')
      );
    });
  });

  it('plans the first message of a reachable prospect for now', () => {
    forEvery(
      (input, next) =>
        input.status !== 'prospect' ||
        (contactChannel(input.primary) === null
          ? next === null
          : next?.kind === 'first_message' &&
            next.dueAt.getTime() === input.now.getTime()),
    );
  });

  it('reminds a business in discussion exactly when it has a date, on that date', () => {
    forEvery(
      (input, next) =>
        input.status !== 'in_discussion' ||
        (input.remindAt === null
          ? next === null
          : next?.kind === 'reminder' && next.dueAt === input.remindAt),
    );
  });

  it('plans nothing for a contacted business without the date of its first message', () => {
    forEvery(
      (input, next) =>
        input.status !== 'contacted' ||
        input.contactedAt !== null ||
        next === null,
    );
  });

  it('plans the first follow-up 7 days after the first message', () => {
    forEvery(
      (input, next) =>
        next?.kind !== 'follow_up_1' ||
        (input.followUpsDone <= 0 &&
          next.dueAt.getTime() === T0 + FOLLOW_UP_1_DAYS * DAY_MS),
    );
  });

  it('plans the second follow-up after the first one: 21 days in, and a week after it at least', () => {
    forEvery((input, next) => {
      if (next?.kind !== 'follow_up_2') return true;
      const planned = T0 + FOLLOW_UP_2_DAYS * DAY_MS;
      const afterFirst =
        input.lastFollowUpDoneAt === null
          ? planned
          : input.lastFollowUpDoneAt.getTime() +
            MIN_DAYS_BETWEEN_MESSAGES * DAY_MS;
      return (
        input.followUpsDone === 1 &&
        next.dueAt.getTime() === Math.max(planned, afterFirst) &&
        // Later than the date the first follow-up was due.
        next.dueAt.getTime() > T0 + FOLLOW_UP_1_DAYS * DAY_MS
      );
    });
  });

  it('closes as "no reply" exactly 14 days after the second follow-up, and not before', () => {
    forEvery((input, next) => {
      const reachable =
        input.status === 'contacted' &&
        contactChannel(input.primary) !== null &&
        input.contactedAt !== null &&
        input.followUpsDone >= 2;
      const closesAt =
        (input.lastFollowUpDoneAt ?? input.contactedAt ?? at(T0)).getTime() +
        NO_REPLY_AFTER_DAYS * DAY_MS;
      return (
        (next?.kind === 'close_no_reply') ===
        (reachable && input.now.getTime() >= closesAt)
      );
    });
  });

  it('stays closed once closed: a later `now` never reopens the question', () => {
    const closed = new Set<string>();
    const key = (input: NextActionInput) =>
      JSON.stringify({ ...input, now: null });
    // Inputs come in increasing `now` for each combination of the rest.
    forEvery((input, next) => {
      const was = closed.has(key(input));
      if (next?.kind === 'close_no_reply') closed.add(key(input));
      return !was || next?.kind === 'close_no_reply';
    });
    expect(closed.size).toBeGreaterThan(0);
  });

  it('pitches a first message on the age of the posting, never on "hiring done"', () => {
    forEvery(
      (input, next) =>
        next?.kind !== 'first_message' ||
        next.angle ===
          (input.livePostingAgeDays !== null &&
          input.livePostingAgeDays >= UNFILLED_ROLE_DAYS
            ? 'unfilled_role'
            : 'reinforcement'),
    );
  });

  it('asks a follow-up whether the hire was made exactly when no posting is live', () => {
    forEvery(
      (input, next) =>
        !isMessage(next) ||
        next.kind === 'first_message' ||
        (next.angle === 'hiring_done') === (input.livePostingAgeDays === null),
    );
  });
});

/**
 * REFUTED: "a contacted business always has a next step". With no way to
 * reach the primary contact, the answer is null whatever the follow-ups
 * and however long ago they were sent: nothing is planned, and the business
 * is never closed as "no reply" either. `week.ts` then files it under
 * "waiting" (two follow-ups sent), which is not what happened.
 */
describe('computeNextAction, counterexample', () => {
  it.failing('gives a contacted business a follow-up or a closing date', () => {
    for (const input of INPUTS) {
      if (input.status !== 'contacted' || input.contactedAt === null) continue;
      // Long after every deadline of the round.
      const next = computeNextAction({
        ...input,
        now: at(T0 + 1000 * DAY_MS),
      });
      expect(next).not.toBeNull();
    }
  });

  it('minimal case: contacted, two follow-ups done, primary contact without email or LinkedIn', () => {
    expect(
      computeNextAction({
        contactedAt: at(T0),
        followUpsDone: 2,
        lastFollowUpDoneAt: at(T0 + 21 * DAY_MS),
        livePostingAgeDays: null,
        now: at(T0 + 1000 * DAY_MS),
        primary: { emailStatus: 'none', hasLinkedin: false, optedOut: false },
        remindAt: null,
        status: 'contacted',
      }),
    ).toBeNull();
  });
});
