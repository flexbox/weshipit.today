/** @jest-environment node */
import fc from 'fast-check';
import type { NextApiRequest, NextApiResponse } from 'next';

const mockSendEmail = jest.fn();
const mockAddToAudience = jest.fn();
const mockNotifySlack = jest.fn();
const mockDb = jest.fn();

jest.mock('./supabase', () => ({ getHqAdmin: () => mockDb() }));
jest.mock('./shipmail', () => ({
  sendEmail: (...args: unknown[]) => mockSendEmail(...args),
}));
jest.mock('./audience', () => ({
  addToAudience: (...args: unknown[]) => mockAddToAudience(...args),
}));
jest.mock('./posthog', () => ({ reportLeadFailure: async () => undefined }));
jest.mock('./slack', () => ({
  ...jest.requireActual('./slack'),
  notifySlack: (...args: unknown[]) => mockNotifySlack(...args),
}));

// eslint-disable-next-line import/first
import handler from '../../pages/api/lm/subscribe';
// eslint-disable-next-line import/first
import {
  AGENTIC_SPRINT_WAITLIST_SOURCE,
  agenticSprintWaitlistEmail,
  isNewsletterSource,
  NEWSLETTER_PAGE_SOURCE,
  NEWSLETTER_SOURCE,
  newsletterEmail,
} from './emails';

const ORIGIN = 'https://hq.example.com';

/** The lead already stored for this address, under its first source. */
const storedLead = (source: string) => ({
  access_token: 'access-token',
  email: 'reader@example.com',
  first_name: 'Sam',
  id: 'lead-1',
  marketing_consent: true,
  source,
  unsubscribe_token: 'unsubscribe-token',
});

/**
 * The `leads` table of a returning visitor: the insert hits the unique
 * address, the lookup gives back the row of the first signup.
 */
function leadsOf(lead: ReturnType<typeof storedLead>, returning: boolean) {
  const done = { error: null };
  const lookup = {
    eq: () => lookup,
    is: () => lookup,
    single: async () => ({ data: lead, error: null }),
  };
  const update = {
    eq: () => update,
    then: (r: (v: unknown) => void) => r(done),
  };
  return {
    from: () => ({
      insert: () => ({
        select: () => ({
          single: async () =>
            returning
              ? { data: null, error: { code: '23505' } }
              : { data: lead, error: null },
        }),
      }),
      select: () => lookup,
      update: () => update,
    }),
  };
}

async function subscribe(body: Record<string, unknown>) {
  const json = jest.fn();
  const res = {
    json,
    setHeader: jest.fn(),
    status: jest.fn(() => res),
  } as unknown as NextApiResponse & { status: jest.Mock };
  await handler(
    {
      body,
      headers: { host: 'hq.example.com' },
      method: 'POST',
    } as unknown as NextApiRequest,
    res,
  );
  return { json, status: res.status };
}

/** Every kind of form, and any other source a page could send. */
const source = fc.oneof(
  fc.constantFrom(
    NEWSLETTER_SOURCE,
    NEWSLETTER_PAGE_SOURCE,
    AGENTIC_SPRINT_WAITLIST_SOURCE,
    'r-page',
  ),
  fc.stringMatching(/^[a-z0-9][a-z0-9_-]{0,20}$/),
);

beforeEach(() => {
  process.env.HQ_SITE_URL = ORIGIN;
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
});
afterEach(() => {
  delete process.env.HQ_SITE_URL;
  jest.restoreAllMocks();
});

describe('which email and audience a signup gets (20442fcc)', () => {
  it('20442fcc: the form just submitted picks the email and the audience, whatever source the lead was first stored under', async () => {
    await fc.assert(
      fc.asyncProperty(
        source,
        source,
        fc.boolean(),
        async (firstSource, submitted, returning) => {
          mockSendEmail.mockReset().mockResolvedValue(undefined);
          mockAddToAudience.mockReset().mockResolvedValue(undefined);
          mockNotifySlack.mockReset().mockResolvedValue(undefined);
          const lead = storedLead(returning ? firstSource : submitted);
          mockDb.mockReturnValue(leadsOf(lead, returning));

          const { status } = await subscribe({
            email: lead.email,
            marketing_consent: true,
            source: submitted,
          });

          expect(status).toHaveBeenCalledWith(200);
          expect(mockAddToAudience).toHaveBeenCalledTimes(1);
          expect(mockAddToAudience.mock.calls[0][0]).toMatchObject({
            email: lead.email,
            source: submitted,
          });

          expect(mockSendEmail).toHaveBeenCalledTimes(1);
          const sent = mockSendEmail.mock.calls[0][0] as { text: string };
          const unsubscribeUrl = `${ORIGIN}/api/lm/unsubscribe?t=${lead.unsubscribe_token}`;
          const newsletter = newsletterEmail({ unsubscribeUrl }).text;
          const waitlist = agenticSprintWaitlistEmail({ unsubscribeUrl }).text;
          expect(sent.text === newsletter).toBe(isNewsletterSource(submitted));
          expect(sent.text === waitlist).toBe(
            submitted === AGENTIC_SPRINT_WAITLIST_SOURCE,
          );
        },
      ),
      {
        examples: [
          // The bug: a newsletter subscriber joins the waiting list and gets
          // the newsletter welcome again, in the newsletter audience.
          [NEWSLETTER_SOURCE, AGENTIC_SPRINT_WAITLIST_SOURCE, true],
          [AGENTIC_SPRINT_WAITLIST_SOURCE, NEWSLETTER_PAGE_SOURCE, true],
        ],
        numRuns: 60,
      },
    );
  });
});
