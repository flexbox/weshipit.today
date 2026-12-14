import {
  computeNextAction,
  contactChannel,
  firstMessageAngle,
  followUpAngle,
  type NextActionInput,
} from './next-action';

const NOW = new Date('2026-12-14T08:00:00Z');
const daysAgo = (days: number) =>
  new Date(NOW.getTime() - days * 24 * 60 * 60 * 1000);
const daysFromNow = (days: number) => daysAgo(-days);

const VERIFIED = {
  emailStatus: 'verified',
  hasLinkedin: true,
  optedOut: false,
} as const;

function input(overrides: Partial<NextActionInput> = {}): NextActionInput {
  return {
    contactedAt: null,
    followUpsDone: 0,
    lastFollowUpDoneAt: null,
    livePostingAgeDays: 10,
    now: NOW,
    primary: VERIFIED,
    remindAt: null,
    status: 'prospect',
    ...overrides,
  };
}

describe('contactChannel', () => {
  it.each([
    ['verified', true, 'email'],
    ['found_unverified', true, 'email'],
    ['found_unverified', false, 'email'],
    ['not_found', true, 'linkedin'],
    ['none', true, 'linkedin'],
    ['not_found', false, null],
    ['none', false, null],
  ] as const)(
    'email %s, LinkedIn %s → %s',
    (emailStatus, hasLinkedin, expected) => {
      expect(
        contactChannel({ emailStatus, hasLinkedin, optedOut: false }),
      ).toBe(expected);
    },
  );

  it('is null without a contact, and for one who opted out', () => {
    expect(contactChannel(null)).toBeNull();
    expect(contactChannel({ ...VERIFIED, optedOut: true })).toBeNull();
  });
});

describe('angles', () => {
  it.each([
    [0, 'reinforcement'],
    [29, 'reinforcement'],
    [30, 'reinforcement'],
    [59, 'reinforcement'],
    [60, 'unfilled_role'],
    [200, 'unfilled_role'],
    [null, 'reinforcement'],
  ] as const)('first message, posting live for %s days → %s', (age, angle) => {
    expect(firstMessageAngle(age)).toBe(angle);
  });

  it('asks whether the hire was made once no posting is live', () => {
    expect(followUpAngle(null)).toBe('hiring_done');
    expect(followUpAngle(12)).toBe('reinforcement');
    expect(followUpAngle(75)).toBe('unfilled_role');
  });
});

describe('computeNextAction for a spotted business', () => {
  it('writes to the verified email', () => {
    expect(computeNextAction(input())).toEqual({
      angle: 'reinforcement',
      channel: 'email',
      dueAt: NOW,
      emailUnverified: false,
      kind: 'first_message',
    });
  });

  it('flags an email that was found but not verified', () => {
    const next = computeNextAction(
      input({ primary: { ...VERIFIED, emailStatus: 'found_unverified' } }),
    );
    expect(next).toMatchObject({ channel: 'email', emailUnverified: true });
  });

  it('falls back to LinkedIn when no email was found', () => {
    const next = computeNextAction(
      input({ primary: { ...VERIFIED, emailStatus: 'not_found' } }),
    );
    expect(next).toMatchObject({ channel: 'linkedin', emailUnverified: false });
  });

  it('pitches a mission when the posting is 60 days old', () => {
    expect(computeNextAction(input({ livePostingAgeDays: 61 }))).toMatchObject({
      angle: 'unfilled_role',
    });
  });

  it('has nothing to do without a contact or a way to reach them', () => {
    expect(computeNextAction(input({ primary: null }))).toBeNull();
    expect(
      computeNextAction(
        input({
          primary: {
            emailStatus: 'not_found',
            hasLinkedin: false,
            optedOut: false,
          },
        }),
      ),
    ).toBeNull();
  });

  it('never writes to a contact who opted out', () => {
    expect(
      computeNextAction(input({ primary: { ...VERIFIED, optedOut: true } })),
    ).toBeNull();
    expect(
      computeNextAction(
        input({
          contactedAt: daysAgo(10),
          primary: { ...VERIFIED, optedOut: true },
          status: 'contacted',
        }),
      ),
    ).toBeNull();
  });
});

describe('computeNextAction after the first message', () => {
  const contacted = (overrides: Partial<NextActionInput> = {}) =>
    input({ contactedAt: daysAgo(3), status: 'contacted', ...overrides });

  it('plans the first follow-up 7 days later', () => {
    expect(computeNextAction(contacted())).toEqual({
      angle: 'reinforcement',
      channel: 'email',
      dueAt: daysFromNow(4),
      emailUnverified: false,
      kind: 'follow_up_1',
    });
  });

  it('plans the second follow-up 21 days after the first message', () => {
    const next = computeNextAction(
      contacted({
        contactedAt: daysAgo(8),
        followUpsDone: 1,
        lastFollowUpDoneAt: daysAgo(1),
      }),
    );
    expect(next).toMatchObject({ dueAt: daysFromNow(13), kind: 'follow_up_2' });
  });

  it('leaves a week after a first follow-up sent late', () => {
    const next = computeNextAction(
      contacted({
        contactedAt: daysAgo(20),
        followUpsDone: 1,
        lastFollowUpDoneAt: daysAgo(1),
      }),
    );
    expect(next).toMatchObject({ dueAt: daysFromNow(6), kind: 'follow_up_2' });
  });

  it('asks whether the hire was made when the posting expired', () => {
    expect(
      computeNextAction(contacted({ livePostingAgeDays: null })),
    ).toMatchObject({ angle: 'hiring_done', kind: 'follow_up_1' });
  });

  it('waits 14 days after the second follow-up, then closes', () => {
    const done = {
      contactedAt: daysAgo(40),
      followUpsDone: 2,
    };
    expect(
      computeNextAction(
        contacted({ ...done, lastFollowUpDoneAt: daysAgo(13) }),
      ),
    ).toBeNull();
    expect(
      computeNextAction(
        contacted({ ...done, lastFollowUpDoneAt: daysAgo(14) }),
      ),
    ).toEqual({ kind: 'close_no_reply' });
  });

  it('plans nothing without the date of the first message', () => {
    expect(computeNextAction(contacted({ contactedAt: null }))).toBeNull();
  });
});

describe('computeNextAction for the other statuses', () => {
  it('reminds a business in discussion on its reminder date', () => {
    const remindAt = daysFromNow(5);
    expect(
      computeNextAction(input({ remindAt, status: 'in_discussion' })),
    ).toEqual({ dueAt: remindAt, kind: 'reminder' });
    expect(computeNextAction(input({ status: 'in_discussion' }))).toBeNull();
  });

  it.each(['customer', 'no_reply', 'disqualified'] as const)(
    'has nothing to do for a %s business',
    (status) => {
      expect(
        computeNextAction(
          input({ contactedAt: daysAgo(30), remindAt: NOW, status }),
        ),
      ).toBeNull();
    },
  );
});
