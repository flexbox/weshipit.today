/** @jest-environment node */
import { fallbackFollowUp } from './drafts';
import {
  ACTION_KINDS,
  type ActionKind,
  type BusinessAction,
  BUSINESS_STATUSES,
  type BusinessStatus,
  type Channel,
  DAY_MS,
} from './model';
import { loadBundle, syncBusiness } from './repository';
import {
  type BusinessBundle,
  openAction,
  planSync,
  primaryContact,
} from './sync';
import { FakeDb } from './testing/fake-db';

// Exhaustive loops take seconds, and more when every project runs at once:
// the default of 5 s per test and per hook is too tight for them.
jest.setTimeout(60_000);

/**
 * Invariants of `planSync` and of the code that applies its plan
 * (`syncBusiness` in repository.ts), checked on every state of a finite
 * domain, through the in-memory database of `testing/fake-db.ts`.
 *
 * The domain holds one value for each side of every test `planSync` makes
 * (sync.ts:129-243) and `computeNextAction` behind it: each status; a
 * primary contact on email, on LinkedIn, with no way in, opted out, or
 * none; no round, or a round with 0, 1 or 2 follow-ups done; no open
 * action, or one of each kind with its channel, target, body (none, HQ's
 * own text for the current pitch, HQ's own text for another pitch, written
 * by hand) and subject (none, written by hand); no live posting, a young
 * one, an old one; a date before and one after the day a round closes.
 * Combinations that `planSync` cannot tell apart are not repeated (a
 * posting only matters to a contacted business, a reminder date only to
 * one in discussion).
 *
 * This proves the properties for these states, not for every string a
 * draft can hold: the texts are four representatives, not all texts.
 */

const T0 = Date.UTC(2026, 0, 5, 9);
const iso = (ms: number) => new Date(ms).toISOString();
const REMIND_DAY = '2026-02-20';

type Primary = 'none' | 'email' | 'linkedin' | 'unreachable' | 'opted_out';
type Body = 'none' | 'fallback' | 'other_pitch' | 'by_hand';

interface OpenSpec {
  kind: ActionKind;
  channel: Channel | null;
  target: 'primary' | 'other';
  body: Body;
  subject: string | null;
  /** A reminder on the date of the business, or on another one. */
  onDate: boolean;
}

interface Scenario {
  status: BusinessStatus;
  /** Null: no round. Else the number of follow-ups marked done in it. */
  followUpsDone: number | null;
  remind: boolean;
  primary: Primary;
  open: OpenSpec | null;
  posting: 'none' | 'young' | 'old';
  now: number;
}

const OPEN_SPECS: (OpenSpec | null)[] = [
  null,
  ...ACTION_KINDS.flatMap((kind): OpenSpec[] => {
    if (kind === 'reminder') {
      return [true, false].map((onDate) => ({
        body: 'none',
        channel: null,
        kind,
        onDate,
        subject: null,
        target: 'primary',
      }));
    }
    const bodies: Body[] =
      kind === 'first_message'
        ? ['none', 'by_hand']
        : ['none', 'fallback', 'other_pitch', 'by_hand'];
    return (['email', 'linkedin'] as const).flatMap((channel) =>
      (['primary', 'other'] as const).flatMap((target) =>
        bodies.flatMap((body) =>
          [null, 'Objet écrit à la main'].map((subject) => ({
            body,
            channel,
            kind,
            onDate: false,
            subject,
            target,
          })),
        ),
      ),
    );
  }),
];

const PRIMARIES: Primary[] = [
  'none',
  'email',
  'linkedin',
  'unreachable',
  'opted_out',
];

function* scenarios(): Generator<Scenario> {
  for (const status of BUSINESS_STATUSES) {
    const contacted = status === 'contacted';
    const rounds = contacted
      ? [null, 0, 1, 2]
      : status === 'prospect'
        ? [null]
        : [0];
    const postings = contacted
      ? (['none', 'young', 'old'] as const)
      : (['young'] as const);
    const reminds = status === 'in_discussion' ? [false, true] : [false];
    // Before and after the day a round with two follow-ups closes.
    const nows = contacted
      ? [T0 + 22 * DAY_MS, T0 + 36 * DAY_MS]
      : [T0 + 22 * DAY_MS];
    for (const followUpsDone of rounds) {
      for (const remind of reminds) {
        for (const primary of PRIMARIES) {
          for (const open of OPEN_SPECS) {
            for (const posting of postings) {
              for (const now of nows) {
                yield {
                  followUpsDone,
                  now,
                  open,
                  posting,
                  primary,
                  remind,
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

const FIRST_SUBJECT = 'Renfort React Native';
const BY_HAND = 'Bonjour Ada, un mot écrit à la main.\n\nDavid';

function seed(scenario: Scenario) {
  const db = new FakeDb({ now: () => new Date(scenario.now) });
  const inRound = scenario.followUpsDone !== null;
  const [business] = db.insert('businesses', [
    {
      contacted_at: inRound ? iso(T0) : null,
      disqualified_reason:
        scenario.status === 'disqualified' ? 'Hors cible' : null,
      domain: 'alpha.example',
      name: 'Alpha',
      remind_at: scenario.remind ? REMIND_DAY : null,
      status: scenario.status,
    },
  ]);
  const businessId = business.id as string;

  const [other] = db.insert('business_contacts', [
    {
      business_id: businessId,
      email: 'ben@alpha.example',
      email_status: 'verified',
      first_name: 'Ben',
      last_name: 'Rivers',
      source: 'web',
      source_url: 'https://alpha.example/team',
    },
  ]);
  let primaryId: string | null = null;
  if (scenario.primary !== 'none') {
    const withEmail =
      scenario.primary === 'email' || scenario.primary === 'opted_out';
    const [primary] = db.insert('business_contacts', [
      {
        business_id: businessId,
        email: withEmail ? 'ada@alpha.example' : null,
        email_status: withEmail ? 'verified' : 'none',
        first_name: 'Ada',
        is_primary: true,
        last_name: 'Stone',
        linkedin_url:
          scenario.primary === 'linkedin'
            ? 'https://www.linkedin.com/in/ada-stone'
            : null,
        opted_out: scenario.primary === 'opted_out',
        source: 'web',
        source_url: 'https://alpha.example/team',
      },
    ]);
    primaryId = primary.id as string;
  }

  if (scenario.posting !== 'none') {
    db.insert('business_job_postings', [
      {
        business_id: businessId,
        first_seen_at: iso(
          T0 - (scenario.posting === 'old' ? 70 : 10) * DAY_MS,
        ),
        source: 'other',
        title: 'Développeur React Native',
        url: 'https://jobs.example/alpha/react-native',
      },
    ]);
  }

  const done = (kind: ActionKind, day: number) => ({
    business_id: businessId,
    channel: 'email',
    contact_id: primaryId,
    done_at: iso(T0 + day * DAY_MS),
    draft_body: 'Bonjour',
    draft_subject: FIRST_SUBJECT,
    kind,
    updated_at: iso(T0 + day * DAY_MS),
  });
  if (inRound) {
    db.insert('business_actions', [done('first_message', 0)]);
    if ((scenario.followUpsDone ?? 0) >= 1) {
      db.insert('business_actions', [done('follow_up_1', 7)]);
    }
    if ((scenario.followUpsDone ?? 0) >= 2) {
      db.insert('business_actions', [done('follow_up_2', 21)]);
    }
  }

  const { open } = scenario;
  if (open) {
    const pitch = (angle: 'hiring_done' | 'reinforcement' | 'unfilled_role') =>
      fallbackFollowUp({
        angle,
        businessName: 'Alpha',
        channel: open.channel ?? 'email',
        firstName: 'Ada',
        firstSubject: inRound ? FIRST_SUBJECT : null,
        kind: open.kind === 'follow_up_2' ? 'follow_up_2' : 'follow_up_1',
      }).body;
    // The pitch that fits the posting now, and one that does not.
    const current =
      scenario.posting === 'none'
        ? 'hiring_done'
        : scenario.posting === 'old'
          ? 'unfilled_role'
          : 'reinforcement';
    const body = {
      by_hand: BY_HAND,
      fallback: pitch(current),
      none: null,
      other_pitch: pitch(
        current === 'hiring_done' ? 'reinforcement' : 'hiring_done',
      ),
    }[open.body];
    db.insert('business_actions', [
      {
        business_id: businessId,
        channel: open.channel,
        contact_id:
          open.kind === 'reminder'
            ? null
            : open.target === 'other'
              ? other.id
              : primaryId,
        draft_body: body,
        draft_subject: open.subject,
        due_at:
          open.kind === 'reminder'
            ? open.onDate
              ? `${REMIND_DAY}T08:00:00Z`
              : iso(T0 + 3 * DAY_MS)
            : iso(T0 + 7 * DAY_MS),
        kind: open.kind,
        signal: 'Raison écrite par la veille',
        snoozed_until: iso(T0 + 60 * DAY_MS),
      },
    ]);
  }
  db.writes.length = 0;
  return { businessId, db, otherId: other.id as string, primaryId };
}

const nothingToDo = (bundle: BusinessBundle, now: Date) => {
  const plan = planSync(bundle, now);
  return (
    !plan.cancelOpenId && !plan.closeNoReply && !plan.create && !plan.update
  );
};

interface Outcome {
  scenario: Scenario;
  before: BusinessBundle;
  after: BusinessBundle;
  openBefore: BusinessAction | null;
  openAfter: BusinessAction | null;
  /** True when a second sync had nothing to plan and wrote nothing. */
  settled: boolean;
  otherId: string;
}

const OUTCOMES: Outcome[] = [];

beforeAll(async () => {
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
  for (const scenario of scenarios()) {
    const { businessId, db, otherId } = seed(scenario);
    const now = new Date(scenario.now);
    const before = (await loadBundle(db.client, businessId)) as BusinessBundle;
    await syncBusiness(db.client, businessId, now);
    const after = (await loadBundle(db.client, businessId)) as BusinessBundle;
    const stored = db.snapshot();
    await syncBusiness(db.client, businessId, now);
    OUTCOMES.push({
      after,
      before,
      openAfter: openAction(after.actions),
      openBefore: openAction(before.actions),
      otherId,
      scenario,
      settled: nothingToDo(after, now) && db.snapshot() === stored,
    });
  }
});

function forEvery(rule: (outcome: Outcome) => boolean) {
  const broken = OUTCOMES.filter((outcome) => !rule(outcome));
  if (broken.length) {
    throw new Error(
      `${broken.length} of ${OUTCOMES.length} states break it, first: ${JSON.stringify(broken[0].scenario)}`,
    );
  }
}

const isMessage = (action: BusinessAction | null): action is BusinessAction =>
  action !== null && action.kind !== 'reminder';

describe('syncBusiness, on every state of the domain', () => {
  it('covers the domain', () => {
    expect(OUTCOMES.length).toBe([...scenarios()].length);
    expect(OUTCOMES.length).toBeGreaterThan(5000);
  });

  it('is idempotent: a second sync plans nothing and writes nothing', () => {
    forEvery((outcome) => outcome.settled);
  });

  it('leaves at most one open action', () => {
    forEvery(
      ({ after }) =>
        after.actions.filter(
          (action) => !action.done_at && !action.cancelled_at,
        ).length <= 1,
    );
  });

  it('leaves no open action on a customer, a business without reply or one set aside', () => {
    forEvery(
      ({ after, openAfter }) =>
        !['customer', 'disqualified', 'no_reply'].includes(
          after.business.status,
        ) || openAfter === null,
    );
  });

  it('only leaves open the kind of action the status calls for', () => {
    const kinds: Record<string, string[]> = {
      contacted: ['follow_up_1', 'follow_up_2'],
      in_discussion: ['reminder'],
      prospect: ['first_message'],
    };
    forEvery(
      ({ after, openAfter }) =>
        openAfter === null ||
        (kinds[after.business.status] ?? []).includes(openAfter.kind),
    );
  });

  it('never writes a first message itself: only the task or the owner does', () => {
    forEvery(
      ({ openAfter, openBefore }) =>
        openAfter?.kind !== 'first_message' || openAfter.id === openBefore?.id,
    );
  });

  it('only changes the status to close a contacted business as "no reply"', () => {
    forEvery(({ after, before, scenario }) => {
      if (after.business.status === before.business.status) return true;
      return (
        before.business.status === 'contacted' &&
        after.business.status === 'no_reply' &&
        scenario.followUpsDone === 2 &&
        scenario.now >= T0 + 35 * DAY_MS
      );
    });
  });

  it('plans follow-up 2 only once follow-up 1 is done, and no follow-up after two', () => {
    forEvery(({ openAfter, scenario }) => {
      if (openAfter?.kind === 'follow_up_1')
        return scenario.followUpsDone === 0;
      if (openAfter?.kind === 'follow_up_2')
        return scenario.followUpsDone === 1;
      return true;
    });
  });

  it('leaves no open follow-up when the primary contact opted out or cannot be reached', () => {
    forEvery(
      ({ openAfter, scenario }) =>
        !['none', 'opted_out', 'unreachable'].includes(scenario.primary) ||
        !openAfter?.kind.startsWith('follow_up'),
    );
  });

  it('addresses the open message to the primary contact, on the channel that contact has', () => {
    forEvery(({ after, openAfter, scenario }) => {
      if (!isMessage(openAfter)) return true;
      if (scenario.primary !== 'email' && scenario.primary !== 'linkedin')
        return true;
      return (
        openAfter.contact_id === primaryContact(after.contacts)?.id &&
        openAfter.channel === scenario.primary
      );
    });
  });

  it('gives every open email a subject', () => {
    forEvery(
      ({ openAfter, scenario }) =>
        !isMessage(openAfter) ||
        scenario.primary !== 'email' ||
        Boolean(openAfter.draft_subject?.trim()),
    );
  });

  it('never replaces a body written by hand', () => {
    forEvery(
      ({ openAfter, openBefore, scenario }) =>
        scenario.open?.body !== 'by_hand' ||
        openAfter?.id !== openBefore?.id ||
        openAfter?.draft_body === BY_HAND,
    );
  });

  it('never replaces a subject written by hand when the body was written by hand too', () => {
    forEvery(
      ({ openAfter, openBefore, scenario }) =>
        scenario.open?.body !== 'by_hand' ||
        scenario.open.subject === null ||
        openAfter?.id !== openBefore?.id ||
        openAfter?.draft_subject === scenario.open.subject,
    );
  });

  it('never touches a first message beyond its channel, its target and a missing subject', () => {
    forEvery(({ openAfter, openBefore }) => {
      if (
        openBefore?.kind !== 'first_message' ||
        openAfter?.id !== openBefore.id
      )
        return true;
      return (
        openAfter.draft_body === openBefore.draft_body &&
        openAfter.signal === openBefore.signal &&
        openAfter.due_at === openBefore.due_at &&
        openAfter.snoozed_until === openBefore.snoozed_until &&
        (openBefore.draft_subject === null ||
          openAfter.draft_subject === openBefore.draft_subject)
      );
    });
  });

  it('puts the reminder on the date of the business, and drops the snooze of another date', () => {
    forEvery(({ openAfter, openBefore, scenario }) => {
      if (openAfter?.kind !== 'reminder') return true;
      const moved = openBefore?.id === openAfter.id && !scenario.open?.onDate;
      return (
        new Date(openAfter.due_at).getTime() ===
          Date.parse(`${REMIND_DAY}T08:00:00Z`) &&
        (!moved || openAfter.snoozed_until === null)
      );
    });
  });

  it('never marks an action done, and never cancels a done one', () => {
    forEvery(({ after, before }) =>
      after.actions.every((action) => {
        const old = before.actions.find(
          (candidate) => candidate.id === action.id,
        );
        return (
          action.done_at === (old?.done_at ?? null) &&
          !(action.done_at && action.cancelled_at)
        );
      }),
    );
  });
});

describe('syncBusiness, counterexamples', () => {
  /**
   * REFUTED: "no open message for a contact who opted out". The draft of a
   * spotted business is kept whatever its contact became (sync.ts:142-144),
   * and the test on the opt-out is only made before that line returns.
   * `reopen` refuses a primary contact who opted out, so the state below
   * needs another way in: see the stale target in
   * repository.invariants.spec.ts.
   */
  it.failing(
    'leaves no open message when the primary contact opted out',
    () => {
      forEvery(
        ({ openAfter, scenario }) =>
          scenario.primary !== 'opted_out' || !isMessage(openAfter),
      );
    },
  );

  it('the only states that break it: a prospect whose first message was already open', () => {
    const broken = OUTCOMES.filter(
      ({ openAfter, scenario }) =>
        scenario.primary === 'opted_out' && isMessage(openAfter),
    );
    expect(broken.length).toBeGreaterThan(0);
    expect(
      broken.every(
        ({ openAfter, scenario }) =>
          scenario.status === 'prospect' && openAfter?.kind === 'first_message',
      ),
    ).toBe(true);
  });

  /**
   * REFUTED: "a draft edited by hand is never replaced" (sync.ts:210-211).
   * Only the body tells whether a follow-up is still HQ's own text. A
   * subject or a reason edited over an untouched body is overwritten by the
   * next sync.
   */
  it.failing(
    'keeps a subject written by hand over HQ’s own follow-up body',
    () => {
      forEvery(
        ({ openAfter, openBefore, scenario }) =>
          scenario.open === null ||
          scenario.open.subject === null ||
          openAfter?.id !== openBefore?.id ||
          openAfter?.channel !== 'email' ||
          openAfter?.draft_subject === scenario.open.subject,
      );
    },
  );

  /**
   * REFUTED: "a LinkedIn message has no subject" (repository.ts:526 writes
   * null for one). A draft that moves from email to LinkedIn keeps the
   * subject of the email.
   */
  it.failing('leaves no subject on an open LinkedIn message', () => {
    forEvery(
      ({ openAfter, scenario }) =>
        !isMessage(openAfter) ||
        scenario.primary !== 'linkedin' ||
        openAfter.draft_subject === null,
    );
  });
});
