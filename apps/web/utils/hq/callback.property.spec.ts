/**
 * @jest-environment node
 */
import fc from 'fast-check';
import type { NextApiRequest, NextApiResponse } from 'next';

const mockVerifyOtp = jest.fn();
const mockSignOut = jest.fn();
const mockCreateClient = jest.fn(() => ({
  auth: { signOut: mockSignOut, verifyOtp: mockVerifyOtp },
}));
jest.mock('./supabase', () => ({
  createHqAuthClient: () => mockCreateClient(),
}));
jest.mock('./require-owner', () => ({
  isOwnerEmail: (email?: string) => email === 'owner@example.com',
}));

// eslint-disable-next-line import/first
import handler from '../../pages/api/hq/auth/callback';

function call(query: Record<string, unknown>) {
  const redirect = jest.fn();
  const res = { redirect } as unknown as NextApiResponse;
  return handler({ query } as unknown as NextApiRequest, res).then(
    () => redirect.mock.calls,
  );
}

beforeEach(() => {
  mockVerifyOtp.mockReset();
  mockSignOut.mockReset();
  mockCreateClient.mockClear();
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
});

/** Anything a query string can hold that is not a non-empty string. */
const badTokenHash = fc.oneof(
  fc.constant(undefined),
  fc.constant(''),
  fc.array(fc.string(), { maxLength: 3 }),
);

describe('HQ auth callback token_hash guard (6b0dd943)', () => {
  it('6b0dd943: redirects to /hq/login?error=1 for any token_hash that is not a non-empty string, without touching Supabase', async () => {
    await fc.assert(
      fc.asyncProperty(
        badTokenHash,
        fc.option(fc.string({ minLength: 1 }), { nil: undefined }),
        async (tokenHash, code) => {
          mockCreateClient.mockClear();
          const calls = await call({ code, token_hash: tokenHash });
          expect(calls).toEqual([[303, '/hq/login?error=1']]);
          expect(mockCreateClient).not.toHaveBeenCalled();
        },
      ),
      {
        examples: [
          [[], undefined],
          ['', undefined],
          [['a', 'b'], undefined],
        ],
      },
    );
  });

  it('6b0dd943: redeems any non-empty string token_hash with verifyOtp(magiclink) and lets the owner in', async () => {
    await fc.assert(
      fc.asyncProperty(fc.string({ minLength: 1 }), async (tokenHash) => {
        mockVerifyOtp.mockReset();
        mockVerifyOtp.mockResolvedValue({
          data: { user: { email: 'owner@example.com' } },
          error: null,
        });
        const calls = await call({ token_hash: tokenHash, type: 'magiclink' });
        expect(mockVerifyOtp).toHaveBeenCalledWith({
          token_hash: tokenHash,
          type: 'magiclink',
        });
        expect(calls).toEqual([[303, '/hq']]);
      }),
    );
  });

  it('signs out and refuses anyone but the owner, or a failed verification', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1 }),
        fc.oneof(fc.emailAddress(), fc.constant(undefined)),
        fc.boolean(),
        async (tokenHash, email, fails) => {
          fc.pre(email !== 'owner@example.com' || fails);
          mockSignOut.mockReset();
          mockVerifyOtp.mockResolvedValue({
            data: { user: email ? { email } : null },
            error: fails ? new Error('expired') : null,
          });
          const calls = await call({ token_hash: tokenHash });
          expect(calls).toEqual([[303, '/hq/login?error=1']]);
          expect(mockSignOut).toHaveBeenCalledTimes(1);
        },
      ),
    );
  });
});
