/** @jest-environment node */
import fc from 'fast-check';
import type { NextApiRequest, NextApiResponse } from 'next';

const OWNER = 'owner@example.com';

const mockRpc = jest.fn();
const mockGenerateLink = jest.fn();
const mockSendEmail = jest.fn();
const mockAuthClient = jest.fn();

jest.mock('./supabase', () => ({
  createHqAuthClient: () => mockAuthClient(),
  getHqAdmin: () => ({
    auth: { admin: { generateLink: mockGenerateLink } },
    rpc: mockRpc,
  }),
}));
jest.mock('./shipmail', () => ({
  sendEmail: (...args: unknown[]) => mockSendEmail(...args),
}));
jest.mock('./require-owner', () => ({
  isOwnerEmail: (email?: string) => email === 'owner@example.com',
}));

// eslint-disable-next-line import/first
import handler from '../../pages/api/hq/login';

async function login(body: unknown) {
  const redirect = jest.fn();
  await handler(
    {
      body,
      headers: { host: 'hq.example.com' },
      method: 'POST',
      // Never the loopback: the local shortcut is not what is tested here.
      socket: { remoteAddress: '203.0.113.7' },
    } as unknown as NextApiRequest,
    { redirect } as unknown as NextApiResponse,
  );
  expect(redirect).toHaveBeenCalledTimes(1);
  return redirect.mock.calls[0] as [number, string];
}

function reset() {
  mockRpc.mockReset();
  mockGenerateLink.mockReset();
  mockSendEmail.mockReset();
  mockAuthClient.mockReset();
}

// Nx loads the app's .env files: with HQ_SITE_URL set, links are built on
// it and not on the request host these properties check.
const siteUrl = process.env.HQ_SITE_URL;
beforeEach(() => {
  delete process.env.HQ_SITE_URL;
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterEach(() => {
  jest.restoreAllMocks();
  if (siteUrl !== undefined) process.env.HQ_SITE_URL = siteUrl;
});

/** A token hash as Supabase makes them, or any other string in its place. */
const tokenHash = fc.oneof(
  fc.stringMatching(/^[a-f0-9]{56}$/),
  fc.string({ minLength: 1 }),
);

describe('HQ login cooldown (6b0dd943)', () => {
  it('6b0dd943: anyone but the owner gets "check your inbox" and reaches neither Supabase nor Shipmail', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.oneof(
          fc.emailAddress(),
          fc.string(),
          fc.constant(undefined),
          fc.array(fc.string(), { maxLength: 2 }),
        ),
        async (email) => {
          fc.pre(typeof email !== 'string' || email.trim() !== OWNER);
          reset();
          expect(await login({ email })).toEqual([303, '/hq/login?sent=1']);
          expect(mockRpc).not.toHaveBeenCalled();
          expect(mockGenerateLink).not.toHaveBeenCalled();
          expect(mockSendEmail).not.toHaveBeenCalled();
        },
      ),
    );
  });

  it('6b0dd943: for any run of requests, a link is made and sent exactly for those that got a slot, so the last link sent stays the valid one', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(fc.tuple(fc.boolean(), tokenHash), {
          maxLength: 8,
          minLength: 1,
        }),
        async (requests) => {
          reset();
          const keys: string[] = [];
          mockSendEmail.mockImplementation(
            async ({ idempotencyKey }: { idempotencyKey: string }) => {
              keys.push(idempotencyKey);
            },
          );
          let nextHash = '';
          mockGenerateLink.mockImplementation(async () => ({
            data: { properties: { hashed_token: nextHash } },
            error: null,
          }));
          for (const [slot, hash] of requests) {
            nextHash = hash;
            mockRpc.mockResolvedValueOnce({ data: slot, error: null });
            // The same answer with or without a slot: nothing to tell apart.
            expect(await login({ email: OWNER })).toEqual([
              303,
              '/hq/login?sent=1',
            ]);
          }
          const granted = requests.filter(([slot]) => slot);
          // Making a link voids the one before: none is made without a slot.
          expect(mockGenerateLink).toHaveBeenCalledTimes(granted.length);
          expect(mockSendEmail).toHaveBeenCalledTimes(granted.length);
          // Each link is new: a reused key would make Shipmail drop the send.
          expect(new Set(keys).size).toBe(granted.length);
          granted.forEach(([, hash], index) => {
            const sent = mockSendEmail.mock.calls[index][0] as {
              text: string;
              to: { address: string };
            };
            expect(sent.to).toEqual({ address: OWNER });
            const [link] = /https:\/\/\S+/.exec(sent.text) ?? [];
            const url = new URL(link ?? '');
            expect(url.origin + url.pathname).toBe(
              'https://hq.example.com/api/hq/auth/callback',
            );
            // The callback reads back the hash as it was made.
            expect(url.searchParams.get('token_hash')).toBe(hash);
          });
        },
      ),
      {
        examples: [
          // The bug: a second request voided the link already in the inbox.
          [
            [
              [true, 'a'.repeat(56)],
              [false, 'b'.repeat(56)],
            ],
          ],
        ],
        numRuns: 50,
      },
    );
  });

  it('6b0dd943: when the slot, the link or the email fails, the answer is the send error and never a sent link', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom('slot', 'link', 'email'),
        fc.string(),
        async (failing, message) => {
          reset();
          const refused = new Error(message);
          mockRpc.mockResolvedValue(
            failing === 'slot'
              ? { data: null, error: refused }
              : { data: true, error: null },
          );
          mockGenerateLink.mockResolvedValue(
            failing === 'link'
              ? { data: null, error: refused }
              : { data: { properties: { hashed_token: 'hash' } }, error: null },
          );
          if (failing === 'email') mockSendEmail.mockRejectedValue(refused);
          expect(await login({ email: OWNER })).toEqual([
            303,
            '/hq/login?error=send',
          ]);
          if (failing !== 'email') expect(mockSendEmail).not.toHaveBeenCalled();
        },
      ),
    );
  });
});
