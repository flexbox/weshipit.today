import {
  isReady,
  livePostingAgeDays,
  livePostings,
  missingPieces,
  type ReadinessInput,
} from './readiness';

const NOW = new Date('2026-12-14T08:00:00Z');
const daysAgo = (days: number) =>
  new Date(NOW.getTime() - days * 24 * 60 * 60 * 1000).toISOString();

const posting = (
  status: string,
  {
    firstSeen = 10,
    lastSeen = 1,
  }: { firstSeen?: number; lastSeen?: number } = {},
) => ({
  first_seen_at: daysAgo(firstSeen),
  last_seen_at: daysAgo(lastSeen),
  status,
});

const contact = (overrides: Record<string, unknown> = {}) => ({
  email_status: 'verified',
  is_primary: true,
  linkedin_url: null,
  opted_out: false,
  ...overrides,
});

function ready(overrides: Partial<ReadinessInput> = {}): ReadinessInput {
  return {
    action: {
      channel: 'email',
      draft_body: 'Bonjour',
      draft_subject: 'Renfort React Native',
      signal: 'Offre publiée il y a 10 jours',
    },
    contacts: [contact()],
    now: NOW,
    postings: [posting('live')],
    ...overrides,
  };
}

describe('livePostings', () => {
  it('keeps live postings and drops expired ones', () => {
    expect(
      livePostings([posting('live'), posting('expired')], NOW),
    ).toHaveLength(1);
  });

  it('keeps an unreadable posting the Monday task saw within 7 days', () => {
    expect(
      livePostings([posting('unverifiable', { lastSeen: 7 })], NOW),
    ).toHaveLength(1);
    expect(
      livePostings([posting('unverifiable', { lastSeen: 8 })], NOW),
    ).toHaveLength(0);
  });
});

describe('livePostingAgeDays', () => {
  it('is the age of the oldest live posting', () => {
    expect(
      livePostingAgeDays(
        [
          posting('live', { firstSeen: 12 }),
          posting('live', { firstSeen: 70 }),
          posting('expired', { firstSeen: 300 }),
        ],
        NOW,
      ),
    ).toBe(70);
  });

  it('is null when no posting is live', () => {
    expect(livePostingAgeDays([posting('expired')], NOW)).toBeNull();
    expect(livePostingAgeDays([], NOW)).toBeNull();
  });
});

describe('missingPieces', () => {
  it('is empty for a business with everything', () => {
    expect(missingPieces(ready())).toEqual([]);
    expect(isReady(ready())).toBe(true);
  });

  it('accepts a LinkedIn message without a subject', () => {
    expect(
      isReady(
        ready({
          action: {
            channel: 'linkedin',
            draft_body: 'Bonjour',
            draft_subject: null,
            signal: 'Offre publiée il y a 10 jours',
          },
          contacts: [
            contact({
              email_status: 'not_found',
              linkedin_url: 'https://www.linkedin.com/in/someone',
            }),
          ],
        }),
      ),
    ).toBe(true);
  });

  it.each([
    ['no contact', { contacts: [] }, ['contact']],
    [
      'no primary contact',
      { contacts: [contact({ is_primary: false })] },
      ['contact'],
    ],
    [
      'a contact who opted out',
      { contacts: [contact({ opted_out: true })] },
      ['contact_opted_out'],
    ],
    [
      'a contact with no email and no LinkedIn profile',
      { contacts: [contact({ email_status: 'not_found' })] },
      ['contact_channel'],
    ],
    ['no action from the task', { action: null }, ['signal', 'draft']],
    [
      'a blank signal',
      {
        action: {
          channel: 'email',
          draft_body: 'Bonjour',
          draft_subject: 'Objet',
          signal: '  ',
        },
      },
      ['signal'],
    ],
    [
      'an email without a subject',
      {
        action: {
          channel: 'email',
          draft_body: 'Bonjour',
          draft_subject: '',
          signal: 'Signal',
        },
      },
      ['draft'],
    ],
    ['no live posting', { postings: [posting('expired')] }, ['live_posting']],
  ] as [string, Partial<ReadinessInput>, string[]][])(
    'reports %s',
    (_label, overrides, expected) => {
      expect(missingPieces(ready(overrides))).toEqual(expected);
      expect(isReady(ready(overrides))).toBe(false);
    },
  );

  it('lists every missing piece at once', () => {
    expect(
      missingPieces({ action: null, contacts: [], now: NOW, postings: [] }),
    ).toEqual(['contact', 'signal', 'draft', 'live_posting']);
  });
});
