/** @jest-environment node */
import {
  FINDER_CREDITS,
  type FinderResult,
  HunterError,
  VERIFIER_CREDITS,
  type HunterClient,
  type VerifierResult,
} from './hunter';
import {
  budgetState,
  DECISION_MAKERS_PER_SEARCH,
  DEFAULT_MONTHLY_BUDGET,
  decisionMakerLimit,
  decisionMakerTitles,
  DOMAIN_SEARCH_COOLDOWN_DAYS,
  emailStatusOf,
  type GuardInput,
  lookUpEmail,
  monthlyBudget,
  monthStart,
  NOT_FOUND_COOLDOWN_DAYS,
  rankDecisionMakers,
  refusal,
  VERIFIED_SCORE,
} from './hunter-budget';
import {
  BUSINESS_STATUSES,
  DAY_MS,
  EMAIL_STATUSES,
  MAX_CONTACTS_PER_BUSINESS,
} from './model';

// Exhaustive loops take seconds, and more when every project runs at once:
// the default of 5 s per test and per hook is too tight for them.
jest.setTimeout(60_000);

const NOW = new Date('2026-03-18T10:00:00Z');
const daysAgo = (days: number, ms = 0) =>
  new Date(NOW.getTime() - days * DAY_MS + ms).toISOString();

/** Credits come in halves: the verifier costs 0.5. */
const REMAINING = [0, 0.5, 1, 1.5, 2, 2.5, 3, 50];
const SCORES = [0, 1, 89, 90, 100];

const FINDER: (FinderResult | 'error')[] = [
  'error',
  { claimed: false, credits: 0, found: false },
  { claimed: true, credits: 0, found: false },
  ...SCORES.flatMap((score) =>
    (['valid', 'accept_all', 'unknown', null] as const).map(
      (verification): FinderResult => ({
        credits: FINDER_CREDITS,
        email: 'ada@alpha.example',
        found: true,
        score,
        verification,
      }),
    ),
  ),
];

const VERIFIER: (VerifierResult | 'error')[] = [
  'error',
  { credits: 0, done: false },
  ...SCORES.flatMap((score) =>
    (
      [
        'valid',
        'invalid',
        'accept_all',
        'webmail',
        'disposable',
        'unknown',
      ] as const
    ).map((status): VerifierResult => ({
      credits: VERIFIER_CREDITS,
      done: true,
      score,
      status,
    })),
  ),
];

function guard(
  over: Partial<GuardInput> & { contact?: Partial<GuardInput['contact']> } = {},
): GuardInput {
  return {
    businessStatus: 'prospect',
    now: NOW,
    remaining: 50,
    ...over,
    contact: {
      email: null,
      email_status: 'none',
      hunter_checked_at: null,
      is_primary: true,
      opted_out: false,
      ...over.contact,
    },
  };
}

/** A Hunter that answers what it is told and counts what it was asked. */
function hunterOf(
  finder: FinderResult | 'error',
  verifier: VerifierResult | 'error',
) {
  const calls: string[] = [];
  const client: HunterClient = {
    account: async () => {
      throw new Error('not used');
    },
    findEmail: async () => {
      calls.push('finder');
      if (finder === 'error') throw new HunterError('unavailable', 'down');
      return finder;
    },
    searchDomain: async () => {
      throw new Error('not used');
    },
    verifyEmail: async () => {
      calls.push('verifier');
      if (verifier === 'error') throw new HunterError('unavailable', 'down');
      return verifier;
    },
  };
  return { calls, client };
}

describe('lookUpEmail, for every budget × finder answer × verifier answer', () => {
  /** 8 budgets × 23 finder answers × 32 verifier answers = 5,888 lookups. */
  const cases = REMAINING.flatMap((remaining) =>
    FINDER.flatMap((finder) =>
      VERIFIER.map((verifier) => ({ finder, remaining, verifier })),
    ),
  );

  async function run({ finder, remaining, verifier }: (typeof cases)[number]) {
    const { calls, client } = hunterOf(finder, verifier);
    const logged: { credits: number; endpoint: string }[] = [];
    const outcome = await lookUpEmail(
      {
        ...guard({ remaining }),
        domain: 'alpha.example',
        firstName: 'Ada',
        lastName: 'Stone',
      },
      {
        hunter: client,
        logUsage: async (endpoint, credits) => {
          logged.push({ credits, endpoint });
        },
      },
    );
    return { calls, logged, outcome };
  }

  it('never spends more than what is left of the month', async () => {
    for (const each of cases) {
      const { logged } = await run(each);
      const spent = logged.reduce((sum, row) => sum + row.credits, 0);
      if (spent > each.remaining) throw new Error(JSON.stringify(each));
    }
  });

  it('asks Hunter nothing when the budget cannot pay a search', async () => {
    for (const each of cases) {
      if (each.remaining >= FINDER_CREDITS) continue;
      const { calls, outcome } = await run(each);
      expect(calls).toEqual([]);
      expect(outcome).toEqual({ ok: false, reason: 'budget_exhausted' });
    }
  });

  it('writes one line in the ledger per answer from Hunter, and reports their sum', async () => {
    for (const each of cases) {
      const { calls, logged, outcome } = await run(each);
      const answered = calls.filter(
        (call) => (call === 'finder' ? each.finder : each.verifier) !== 'error',
      );
      expect(logged.map((row) => row.endpoint)).toEqual(
        answered.map((call) => `email-${call}`),
      );
      if (outcome.ok) {
        expect(outcome.credits).toBe(
          logged.reduce((sum, row) => sum + row.credits, 0),
        );
      }
    }
  });

  it('asks the finder once at most and the verifier once at most, in that order', async () => {
    for (const each of cases) {
      const { calls } = await run(each);
      expect(['', 'finder', 'finder,verifier']).toContain(calls.join(','));
    }
  });

  it('only pays a check when the finder left a doubt', async () => {
    for (const each of cases) {
      const { calls } = await run(each);
      if (!calls.includes('verifier')) continue;
      const { finder } = each;
      if (finder === 'error' || !finder.found) throw new Error('unreachable');
      expect(finder.score).toBeLessThan(VERIFIED_SCORE);
      expect(finder.verification).not.toBe('valid');
    }
  });

  it('answers what the contacts table accepts: an address exactly when one was found', async () => {
    for (const each of cases) {
      const { outcome } = await run(each);
      if (!outcome.ok) continue;
      const { email, email_status: status } = outcome.result;
      expect(EMAIL_STATUSES).toContain(status);
      expect(email === null).toBe(status === 'not_found');
    }
  });

  it('calls an address verified only on a score of 90 or a "valid" from Hunter', async () => {
    for (const each of cases) {
      const { calls, outcome } = await run(each);
      if (!outcome.ok || outcome.result.email_status !== 'verified') continue;
      const { finder, verifier } = each;
      if (finder === 'error' || !finder.found) throw new Error('unreachable');
      const checked =
        calls.includes('verifier') && verifier !== 'error' && verifier.done
          ? verifier
          : null;
      expect(
        finder.score >= VERIFIED_SCORE ||
          finder.verification === 'valid' ||
          (checked !== null &&
            (checked.status === 'valid' || checked.score >= VERIFIED_SCORE)),
      ).toBe(true);
    }
  });

  it('drops an address the check found invalid or disposable', async () => {
    for (const each of cases) {
      const { calls, outcome } = await run(each);
      const { verifier } = each;
      if (!outcome.ok || !calls.includes('verifier')) continue;
      if (verifier === 'error' || !verifier.done) continue;
      if (verifier.status === 'invalid' || verifier.status === 'disposable') {
        expect(outcome.result.email).toBeNull();
      }
    }
  });

  it('keeps an address already paid for when the check fails', async () => {
    for (const each of cases) {
      const { calls, outcome } = await run(each);
      if (!calls.includes('verifier') || each.verifier !== 'error') continue;
      expect(outcome.ok && outcome.result.email_status).toBe(
        'found_unverified',
      );
    }
  });

  it('reports a failure of the finder without a result', async () => {
    for (const each of cases) {
      if (each.finder !== 'error' || each.remaining < FINDER_CREDITS) continue;
      const { outcome } = await run(each);
      expect(outcome).toMatchObject({ ok: false, reason: 'hunter_error' });
    }
  });
});

describe('the score a lookup stores', () => {
  const lookup = (finderScore: number, verifier: VerifierResult) =>
    lookUpEmail(
      {
        ...guard(),
        domain: 'alpha.example',
        firstName: 'Ada',
        lastName: 'Stone',
      },
      {
        hunter: hunterOf(
          {
            credits: 1,
            email: 'ada@alpha.example',
            found: true,
            score: finderScore,
            verification: null,
          },
          verifier,
        ).client,
        logUsage: async () => undefined,
      },
    );
  const stored = async (finderScore: number, verifier: VerifierResult) => {
    const outcome = await lookup(finderScore, verifier);
    return outcome.ok ? outcome.result.hunter_score : undefined;
  };
  const wholeFrom0To100 = (score: number | null | undefined) =>
    score === null || (Number.isInteger(score) && score! >= 0 && score! <= 100);

  it('is a whole number from 0 to 100 for an address that is kept', async () => {
    for (const finderScore of [-5, 0, 12.4, 89.6, 250]) {
      for (const score of [-5, 0, 12.4, 89.6, 250]) {
        const kept = await stored(finderScore, {
          credits: 0.5,
          done: true,
          score,
          status: 'unknown',
        });
        expect(wholeFrom0To100(kept)).toBe(true);
      }
    }
  });

  /**
   * REFUTED: `hunter_score` is "integer check (hunter_score between 0 and
   * 100)" (migration 20261214120000:79). The address that is kept is
   * rounded and bounded (hunter-budget.ts:215); the one the check throws
   * out is stored with the verifier's score as it came (:196), and the
   * client lets any finite number through (hunter.ts:308).
   * Theoretical: Hunter documents whole scores from 0 to 100. If one ever
   * came with a decimal, the update of the contact would be refused after
   * the credits were spent, and the same search would be paid again.
   */
  it.failing(
    'is a whole number from 0 to 100 for an address the check threw out',
    async () => {
      const thrownOut = await stored(40, {
        credits: 0.5,
        done: true,
        score: 12.4,
        status: 'invalid',
      });
      expect(wholeFrom0To100(thrownOut)).toBe(true);
    },
  );
});

describe('refusal, for every status × contact × budget', () => {
  const checked = [
    null,
    daysAgo(NOT_FOUND_COOLDOWN_DAYS, 1),
    daysAgo(NOT_FOUND_COOLDOWN_DAYS),
    daysAgo(0),
  ];
  const cases = BUSINESS_STATUSES.flatMap((businessStatus) =>
    [true, false].flatMap((is_primary) =>
      [true, false].flatMap((opted_out) =>
        [null, 'ada@alpha.example'].flatMap((email) =>
          EMAIL_STATUSES.flatMap((email_status) =>
            checked.flatMap((hunter_checked_at) =>
              REMAINING.map((remaining) =>
                guard({
                  businessStatus,
                  contact: {
                    email,
                    email_status,
                    hunter_checked_at,
                    is_primary,
                    opted_out,
                  },
                  remaining,
                }),
              ),
            ),
          ),
        ),
      ),
    ),
  );

  it('lets a search run only for a reachable primary contact with no email, of a business not set aside, with a credit left', () => {
    expect(cases).toHaveLength(6 * 2 * 2 * 2 * EMAIL_STATUSES.length * 4 * 8);
    for (const input of cases) {
      if (refusal(input) !== null) continue;
      expect(input.businessStatus).not.toBe('disqualified');
      expect(input.contact.opted_out).toBe(false);
      expect(input.contact.is_primary).toBe(true);
      expect(input.contact.email).toBeNull();
      expect(input.remaining).toBeGreaterThanOrEqual(FINDER_CREDITS);
    }
  });

  it('does not search again within 90 days of a search that found nothing, and does on the 90th day', () => {
    for (const input of cases) {
      const { contact } = input;
      if (contact.email_status !== 'not_found' || !contact.hunter_checked_at)
        continue;
      const age = NOW.getTime() - new Date(contact.hunter_checked_at).getTime();
      if (age < NOT_FOUND_COOLDOWN_DAYS * DAY_MS)
        expect(refusal(input)).not.toBeNull();
      else if (refusal(input) !== null)
        expect(refusal(input)).not.toBe('not_found_recently');
    }
  });

  it('never calls Hunter when it refuses', async () => {
    for (const input of cases) {
      const reason = refusal(input);
      if (reason === null) continue;
      const { calls, client } = hunterOf('error', 'error');
      const outcome = await lookUpEmail(
        {
          ...input,
          domain: 'alpha.example',
          firstName: 'Ada',
          lastName: 'Stone',
        },
        { hunter: client, logUsage: async () => undefined },
      );
      expect(outcome).toEqual({ ok: false, reason });
      expect(calls).toEqual([]);
    }
  });
});

describe('budgetState, on a grid of budgets, spendings and plan balances', () => {
  const amounts = [0, 0.5, 1, 49.5, 50, 50.5, 1000];
  const plan = [undefined, null, 0, 0.5, 3, 50, 1000, -2];

  it('leaves between nothing and the budget, never more than Hunter says is left, and less as more is spent', () => {
    for (const budget of amounts) {
      for (const hunterRemaining of plan) {
        let before = Infinity;
        for (const usedThisMonth of amounts) {
          const state = budgetState({ budget, hunterRemaining, usedThisMonth });
          expect(state.remaining).toBeGreaterThanOrEqual(0);
          expect(state.remaining).toBeLessThanOrEqual(
            Math.max(0, budget - usedThisMonth),
          );
          if (typeof hunterRemaining === 'number') {
            expect(state.remaining).toBeLessThanOrEqual(
              Math.max(0, hunterRemaining),
            );
          }
          expect(state.remaining).toBeLessThanOrEqual(before);
          before = state.remaining;
        }
      }
    }
  });
});

describe('monthlyBudget', () => {
  it('reads a number, and falls back to 50 on anything else', () => {
    expect(monthlyBudget('120')).toBe(120);
    expect(monthlyBudget('0')).toBe(0);
    for (const raw of [undefined, '', 'abc', '-1', 'NaN', 'Infinity']) {
      expect(monthlyBudget(raw)).toBe(DEFAULT_MONTHLY_BUDGET);
    }
  });

  /**
   * REFUTED: "anything that is not a budget gives the default". A variable
   * holding only spaces is truthy, and `Number(' ')` is 0, so the budget is
   * 0 and every search is refused as "budget épuisé".
   * Reachable only by a mistake in the environment variables. No credit is
   * lost; the Monday task finds no email and writes LinkedIn drafts.
   */
  it.failing('falls back to 50 on a variable left blank', () => {
    expect(monthlyBudget(' ')).toBe(DEFAULT_MONTHLY_BUDGET);
  });
});

describe('monthStart, for every hour of 2026 to 2030', () => {
  it('is the first instant of the same UTC month, at or before now, and its own start', () => {
    const end = Date.UTC(2031, 0, 1);
    for (let time = Date.UTC(2026, 0, 1); time < end; time += 3_600_000) {
      const now = new Date(time);
      const start = monthStart(now);
      if (
        start.getTime() > time ||
        start.getUTCMonth() !== now.getUTCMonth() ||
        start.getUTCFullYear() !== now.getUTCFullYear() ||
        start.getUTCDate() !== 1 ||
        start.getTime() % DAY_MS !== 0 ||
        monthStart(start).getTime() !== start.getTime() ||
        // One millisecond earlier is the month before.
        monthStart(new Date(start.getTime() - 1)).getTime() >= start.getTime()
      ) {
        throw new Error(now.toISOString());
      }
    }
  });
});

describe('decisionMakerLimit, for every status × contacts × last search × budget', () => {
  const last = [
    null,
    daysAgo(DOMAIN_SEARCH_COOLDOWN_DAYS, 1),
    daysAgo(DOMAIN_SEARCH_COOLDOWN_DAYS),
    daysAgo(0),
  ];
  const cases = BUSINESS_STATUSES.flatMap((businessStatus) =>
    [0, 1, 2, 3, 4].flatMap((contactCount) =>
      last.flatMap((lastSearchAt) =>
        REMAINING.map((remaining) => ({
          businessStatus,
          contactCount,
          lastSearchAt,
          now: NOW,
          remaining,
        })),
      ),
    ),
  );

  it('asks for 1 or 2 people, never more than the free places or the credits left', () => {
    for (const input of cases) {
      const answer = decisionMakerLimit(input);
      if (!answer.ok) continue;
      expect([1, 2]).toContain(answer.limit);
      expect(answer.limit).toBeLessThanOrEqual(DECISION_MAKERS_PER_SEARCH);
      expect(answer.limit).toBeLessThanOrEqual(
        MAX_CONTACTS_PER_BUSINESS - input.contactCount,
      );
      // One credit per person returned: the worst case fits the budget.
      expect(answer.limit).toBeLessThanOrEqual(input.remaining);
      expect(input.businessStatus).not.toBe('disqualified');
    }
  });

  it('searches a business once in 90 days', () => {
    for (const input of cases) {
      if (!input.lastSearchAt) continue;
      const age = NOW.getTime() - new Date(input.lastSearchAt).getTime();
      if (age < DOMAIN_SEARCH_COOLDOWN_DAYS * DAY_MS) {
        expect(decisionMakerLimit(input).ok).toBe(false);
      }
    }
  });

  it('refuses for a reason and only then', () => {
    for (const input of cases) {
      const answer = decisionMakerLimit(input);
      const age = input.lastSearchAt
        ? NOW.getTime() - new Date(input.lastSearchAt).getTime()
        : Infinity;
      const allowed =
        input.businessStatus !== 'disqualified' &&
        input.contactCount < MAX_CONTACTS_PER_BUSINESS &&
        age >= DOMAIN_SEARCH_COOLDOWN_DAYS * DAY_MS &&
        input.remaining >= 1;
      expect(answer.ok).toBe(allowed);
    }
  });
});

describe('who is asked of Hunter, for every headcount from 0 to 2,000 and unknown', () => {
  const KNOWN = [
    'CEO',
    'Co-founder',
    'CTO',
    'Engineering Manager',
    'Head of Mobile',
    'VP Engineering',
  ];
  const person = (position: string | null, confidence = 50) => ({
    confidence,
    email: 'x@alpha.example',
    firstName: 'Ada',
    lastName: 'Stone',
    linkedin: null,
    position,
    sources: [],
    verification: null,
  });

  it('asks for known titles, each once, and ranks a holder of any of them before a stranger', () => {
    for (const headcount of [
      null,
      ...Array.from({ length: 2001 }, (_, n) => n),
    ]) {
      const titles = decisionMakerTitles(headcount);
      expect(titles.length).toBeGreaterThan(0);
      expect(new Set(titles).size).toBe(titles.length);
      for (const title of titles) {
        expect(KNOWN).toContain(title);
        const ranked = rankDecisionMakers(
          [person('Office manager', 100), person(title, 0)],
          titles,
        );
        expect(ranked[0].position).toBe(title);
      }
    }
  });

  it('follows the Monday task: founders under 50, no CTO above 300', () => {
    for (let headcount = 0; headcount <= 2000; headcount += 1) {
      const titles = decisionMakerTitles(headcount);
      expect(titles.includes('CEO')).toBe(headcount < 50);
      expect(titles.includes('CTO')).toBe(headcount <= 300);
      expect(titles.includes('Head of Mobile')).toBe(headcount >= 50);
    }
  });

  it('ranks without losing or inventing anyone, the better title first, then the surer address', () => {
    const titles = decisionMakerTitles(120);
    const positions = [
      null,
      'CTO',
      'Co-founder & CTO',
      'VP of Engineering',
      'Head of Mobile',
      'Engineering Manager',
      'Designer',
    ];
    const people = positions.flatMap((position) => [
      person(position, 20),
      person(position, 80),
    ]);
    const ranked = rankDecisionMakers(people, titles);
    const key = (each: (typeof people)[number]) =>
      `${each.position}|${each.confidence}`;
    expect(ranked.map(key).sort()).toEqual(people.map(key).sort());
    const rank = (position: string | null) =>
      position === null || position === 'Designer'
        ? titles.length
        : titles.findIndex(
            (title) =>
              position.includes(title.replace('VP ', 'VP of ')) ||
              position.includes(title),
          );
    for (let index = 1; index < ranked.length; index += 1) {
      const [a, b] = [ranked[index - 1], ranked[index]];
      expect(rank(a.position)).toBeLessThanOrEqual(rank(b.position));
      if (rank(a.position) === rank(b.position)) {
        expect(a.confidence).toBeGreaterThanOrEqual(b.confidence);
      }
    }
  });

  it('calls an address verified on a "valid" or a confidence of 90, for every confidence from 0 to 100', () => {
    for (let confidence = 0; confidence <= 100; confidence += 1) {
      for (const verification of [
        'valid',
        'accept_all',
        'unknown',
        null,
      ] as const) {
        expect(emailStatusOf({ confidence, verification })).toBe(
          verification === 'valid' || confidence >= 90
            ? 'verified'
            : 'found_unverified',
        );
      }
    }
  });
});
