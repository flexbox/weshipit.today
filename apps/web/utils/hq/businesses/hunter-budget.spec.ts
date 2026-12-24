import {
  type DomainSearchPerson,
  type FinderResult,
  HunterError,
  type HunterClient,
  type VerifierResult,
} from './hunter';
import {
  budgetState,
  decisionMakerLimit,
  decisionMakerTitles,
  emailStatusOf,
  rankDecisionMakers,
  type GuardInput,
  lookUpEmail,
  monthlyBudget,
  monthStart,
  refusal,
} from './hunter-budget';

const NOW = new Date('2026-12-14T08:00:00Z');
const daysAgo = (days: number) =>
  new Date(NOW.getTime() - days * 24 * 60 * 60 * 1000).toISOString();

function guard(
  contact: Partial<GuardInput['contact']> = {},
  overrides: Partial<GuardInput> = {},
): GuardInput {
  return {
    businessStatus: 'prospect',
    contact: {
      email: null,
      email_status: 'none',
      hunter_checked_at: null,
      is_primary: true,
      opted_out: false,
      ...contact,
    },
    now: NOW,
    remaining: 10,
    ...overrides,
  };
}

function mockHunter(
  finder: FinderResult | HunterError,
  verifier?: VerifierResult | HunterError,
) {
  const hunter = {
    account: jest.fn(),
    findEmail: jest.fn(async () => {
      if (finder instanceof HunterError) throw finder;
      return finder;
    }),
    verifyEmail: jest.fn(async () => {
      if (!verifier) throw new Error('the verifier should not be called');
      if (verifier instanceof HunterError) throw verifier;
      return verifier;
    }),
    searchDomain: jest.fn(),
  } satisfies HunterClient;
  const logUsage = jest.fn(async () => undefined);
  return { deps: { hunter, logUsage }, hunter, logUsage };
}

const person = { domain: 'example.com', firstName: 'Jane', lastName: 'Doe' };
const found = (
  score: number,
  verification: 'valid' | 'accept_all' | null = null,
) =>
  ({
    credits: 1,
    email: 'jane@example.com',
    found: true,
    score,
    verification,
  }) as const;

describe('monthlyBudget', () => {
  it.each([
    [undefined, 50],
    ['', 50],
    ['abc', 50],
    ['-5', 50],
    ['25', 25],
    ['0', 0],
  ])('%s → %s', (raw, expected) => {
    expect(monthlyBudget(raw)).toBe(expected);
  });
});

describe('monthStart', () => {
  it('is the first day of the month, UTC', () => {
    expect(monthStart(NOW).toISOString()).toBe('2026-12-01T00:00:00.000Z');
  });
});

describe('budgetState', () => {
  it('subtracts what HQ spent this month', () => {
    expect(budgetState({ budget: 50, usedThisMonth: 12.5 })).toEqual({
      budget: 50,
      remaining: 37.5,
      used: 12.5,
    });
  });

  it('never goes below zero', () => {
    expect(budgetState({ budget: 50, usedThisMonth: 51 }).remaining).toBe(0);
  });

  it('is capped by what the Hunter plan has left', () => {
    expect(
      budgetState({ budget: 50, hunterRemaining: 3, usedThisMonth: 10 })
        .remaining,
    ).toBe(3);
    expect(
      budgetState({ budget: 50, hunterRemaining: null, usedThisMonth: 10 })
        .remaining,
    ).toBe(40);
  });
});

describe('refusal', () => {
  it('lets a first search through', () => {
    expect(refusal(guard())).toBeNull();
  });

  it.each([
    [
      'a disqualified business',
      guard({}, { businessStatus: 'disqualified' }),
      'disqualified',
    ],
    ['a contact who opted out', guard({ opted_out: true }), 'opted_out'],
    [
      'a known email',
      guard({ email: 'jane@example.com', email_status: 'verified' }),
      'email_known',
    ],
    ['a secondary contact', guard({ is_primary: false }), 'not_primary'],
    [
      'a search that found nothing 89 days ago',
      guard({ email_status: 'not_found', hunter_checked_at: daysAgo(89) }),
      'not_found_recently',
    ],
    ['an empty budget', guard({}, { remaining: 0 }), 'budget_exhausted'],
    ['half a credit left', guard({}, { remaining: 0.5 }), 'budget_exhausted'],
  ] as const)('refuses %s', (_label, input, reason) => {
    expect(refusal(input)).toBe(reason);
  });

  it('allows a new search 90 days after one that found nothing', () => {
    expect(
      refusal(
        guard({ email_status: 'not_found', hunter_checked_at: daysAgo(90) }),
      ),
    ).toBeNull();
  });

  it('puts the opt-out before everything but a disqualified business', () => {
    expect(
      refusal(
        guard({ email: 'jane@example.com', opted_out: true }, { remaining: 0 }),
      ),
    ).toBe('opted_out');
  });
});

describe('lookUpEmail', () => {
  it('makes no call when the guard refuses', async () => {
    const { deps, hunter, logUsage } = mockHunter(found(95));
    await expect(
      lookUpEmail({ ...guard({}, { remaining: 0 }), ...person }, deps),
    ).resolves.toEqual({ ok: false, reason: 'budget_exhausted' });
    expect(hunter.findEmail).not.toHaveBeenCalled();
    expect(logUsage).not.toHaveBeenCalled();
  });

  it('says so when Hunter is not configured', async () => {
    await expect(
      lookUpEmail(
        { ...guard(), ...person },
        { hunter: null, logUsage: jest.fn() },
      ),
    ).resolves.toEqual({ ok: false, reason: 'not_configured' });
  });

  it('trusts a score of 90 without calling the verifier', async () => {
    const { deps, hunter, logUsage } = mockHunter(found(90));
    await expect(lookUpEmail({ ...guard(), ...person }, deps)).resolves.toEqual(
      {
        credits: 1,
        ok: true,
        result: {
          claimed: false,
          email: 'jane@example.com',
          email_status: 'verified',
          hunter_score: 90,
        },
      },
    );
    expect(hunter.findEmail).toHaveBeenCalledWith(person);
    expect(hunter.verifyEmail).not.toHaveBeenCalled();
    expect(logUsage).toHaveBeenCalledTimes(1);
    expect(logUsage).toHaveBeenCalledWith('email-finder', 1);
  });

  it('trusts an address the finder already checked as valid', async () => {
    const { deps, hunter } = mockHunter(found(70, 'valid'));
    const outcome = await lookUpEmail({ ...guard(), ...person }, deps);
    expect(outcome).toMatchObject({ result: { email_status: 'verified' } });
    expect(hunter.verifyEmail).not.toHaveBeenCalled();
  });

  it('verifies a score under 90, and logs both calls', async () => {
    const { deps, logUsage } = mockHunter(found(80), {
      credits: 0.5,
      done: true,
      score: 96,
      status: 'valid',
    });
    await expect(lookUpEmail({ ...guard(), ...person }, deps)).resolves.toEqual(
      {
        credits: 1.5,
        ok: true,
        result: {
          claimed: false,
          email: 'jane@example.com',
          email_status: 'verified',
          hunter_score: 96,
        },
      },
    );
    expect(logUsage.mock.calls).toEqual([
      ['email-finder', 1],
      ['email-verifier', 0.5],
    ]);
  });

  it('keeps an address the verifier could not confirm, unverified', async () => {
    const { deps } = mockHunter(found(80, 'accept_all'), {
      credits: 0.5,
      done: true,
      score: 75,
      status: 'accept_all',
    });
    expect(await lookUpEmail({ ...guard(), ...person }, deps)).toMatchObject({
      result: { email_status: 'found_unverified', hunter_score: 80 },
    });
  });

  it('drops an address the verifier calls invalid', async () => {
    const { deps } = mockHunter(found(60), {
      credits: 0.5,
      done: true,
      score: 10,
      status: 'invalid',
    });
    expect(await lookUpEmail({ ...guard(), ...person }, deps)).toMatchObject({
      credits: 1.5,
      result: { email: null, email_status: 'not_found' },
    });
  });

  it('skips the verifier when the budget cannot pay for it', async () => {
    const { deps, hunter } = mockHunter(found(80));
    expect(
      await lookUpEmail({ ...guard({}, { remaining: 1 }), ...person }, deps),
    ).toMatchObject({
      credits: 1,
      result: { email_status: 'found_unverified' },
    });
    expect(hunter.verifyEmail).not.toHaveBeenCalled();
  });

  it('keeps the address when the verifier is still running or fails', async () => {
    const pending = mockHunter(found(80), { credits: 0, done: false });
    expect(
      await lookUpEmail({ ...guard(), ...person }, pending.deps),
    ).toMatchObject({ result: { email_status: 'found_unverified' } });

    const failing = mockHunter(
      found(80),
      new HunterError('unavailable', '503'),
    );
    expect(
      await lookUpEmail({ ...guard(), ...person }, failing.deps),
    ).toMatchObject({
      credits: 1,
      result: { email: 'jane@example.com', email_status: 'found_unverified' },
    });
  });

  it('records a search that found nothing, at no cost', async () => {
    const { deps, logUsage } = mockHunter({
      claimed: false,
      credits: 0,
      found: false,
    });
    await expect(lookUpEmail({ ...guard(), ...person }, deps)).resolves.toEqual(
      {
        credits: 0,
        ok: true,
        result: {
          claimed: false,
          email: null,
          email_status: 'not_found',
          hunter_score: null,
        },
      },
    );
    expect(logUsage).toHaveBeenCalledWith('email-finder', 0);
  });

  it('passes on that the person asked Hunter to stop', async () => {
    const { deps } = mockHunter({ claimed: true, credits: 0, found: false });
    expect(await lookUpEmail({ ...guard(), ...person }, deps)).toMatchObject({
      result: { claimed: true, email_status: 'not_found' },
    });
  });

  it('reports a Hunter outage without changing anything', async () => {
    const error = new HunterError('unavailable', '503');
    const { deps, logUsage } = mockHunter(error);
    await expect(lookUpEmail({ ...guard(), ...person }, deps)).resolves.toEqual(
      { error, ok: false, reason: 'hunter_error' },
    );
    expect(logUsage).not.toHaveBeenCalled();
  });
});

describe('decision-makers', () => {
  const person = (
    position: string | null,
    confidence = 80,
  ): DomainSearchPerson => ({
    confidence,
    email: `${position ?? 'x'}@example.com`.replace(/\s/g, ''),
    firstName: 'Jane',
    lastName: position ?? 'Doe',
    linkedin: null,
    position,
    sources: [],
    verification: null,
  });

  it('asks for the titles the headcount calls for', () => {
    expect(decisionMakerTitles(12)).toEqual(['CTO', 'Co-founder', 'CEO']);
    expect(decisionMakerTitles(120)).toEqual([
      'CTO',
      'VP Engineering',
      'Head of Mobile',
      'Engineering Manager',
    ]);
    expect(decisionMakerTitles(800)).toEqual([
      'Head of Mobile',
      'Engineering Manager',
    ]);
    expect(decisionMakerTitles(null)).toEqual([
      'CTO',
      'VP Engineering',
      'Head of Mobile',
      'Engineering Manager',
      'Co-founder',
      'CEO',
    ]);
  });

  it('puts the best title first, then the surest address', () => {
    const titles = decisionMakerTitles(12);
    const ranked = rankDecisionMakers(
      [
        person('CEO', 99),
        person('Co-founder & CTO', 70),
        person('Head of Sales', 95),
        person('Cofondatrice', 90),
      ],
      titles,
    );
    expect(ranked.map((p) => p.position)).toEqual([
      'Co-founder & CTO',
      'Cofondatrice',
      'CEO',
      'Head of Sales',
    ]);
  });

  const limitInput = (
    overrides: Partial<Parameters<typeof decisionMakerLimit>[0]> = {},
  ) => ({
    businessStatus: 'prospect',
    contactCount: 0,
    lastSearchAt: null,
    now: NOW,
    remaining: 50,
    ...overrides,
  });

  it('returns two people at most, fewer when slots or credits are short', () => {
    expect(decisionMakerLimit(limitInput())).toEqual({ limit: 2, ok: true });
    expect(decisionMakerLimit(limitInput({ contactCount: 2 }))).toEqual({
      limit: 1,
      ok: true,
    });
    expect(decisionMakerLimit(limitInput({ remaining: 1.5 }))).toEqual({
      limit: 1,
      ok: true,
    });
  });

  it('refuses before any call when a rule says no', () => {
    expect(
      decisionMakerLimit(limitInput({ businessStatus: 'disqualified' })),
    ).toEqual({ ok: false, reason: 'disqualified' });
    expect(decisionMakerLimit(limitInput({ contactCount: 3 }))).toEqual({
      ok: false,
      reason: 'contacts_full',
    });
    expect(
      decisionMakerLimit(limitInput({ lastSearchAt: daysAgo(30) })),
    ).toEqual({ ok: false, reason: 'searched_recently' });
    expect(decisionMakerLimit(limitInput({ remaining: 0.5 }))).toEqual({
      ok: false,
      reason: 'budget_exhausted',
    });
  });

  it('searches again once the 90 days have passed', () => {
    expect(
      decisionMakerLimit(limitInput({ lastSearchAt: daysAgo(91) })),
    ).toEqual({ limit: 2, ok: true });
  });

  it('counts an address as verified when Hunter says valid or scores 90+', () => {
    expect(emailStatusOf({ confidence: 60, verification: 'valid' })).toBe(
      'verified',
    );
    expect(emailStatusOf({ confidence: 92, verification: null })).toBe(
      'verified',
    );
    expect(emailStatusOf({ confidence: 80, verification: 'accept_all' })).toBe(
      'found_unverified',
    );
  });
});
