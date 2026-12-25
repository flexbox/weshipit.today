/** @jest-environment node */
import fc from 'fast-check';
import { bearerMatches } from './token';

// Exhaustive loops take seconds, and more when every project runs at once:
// the default of 5 s per test and per hook is too tight for them.
jest.setTimeout(60_000);

/** A secret as a password manager makes one: printable, no space. */
const secret = fc.stringMatching(/^[!-~]{1,64}$/);

describe('bearerMatches', () => {
  it('lets a caller in exactly when the header carries the secret (2,000 runs)', () => {
    fc.assert(
      fc.property(secret, secret, (configured, sent) => {
        return (
          bearerMatches(`Bearer ${configured}`, configured) &&
          bearerMatches(`bearer   ${configured}  `, configured) &&
          bearerMatches([`Bearer ${configured}`, 'Bearer other'], configured) &&
          bearerMatches(`Bearer ${sent}`, configured) === (sent === configured)
        );
      }),
      { numRuns: 2000, seed: 20261225 },
    );
  });

  it('lets nobody in without a configured secret, whatever is sent (1,000 runs)', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.string(),
          secret.map((value) => `Bearer ${value}`),
        ),
        (header) => {
          return (
            !bearerMatches(header, undefined) && !bearerMatches(header, '')
          );
        },
      ),
      { numRuns: 1000, seed: 20261225 },
    );
    expect(bearerMatches('Bearer ', '')).toBe(false);
    expect(bearerMatches('Bearer undefined', undefined)).toBe(false);
  });

  it('refuses a header that is not "Bearer <one word>" (1,000 runs)', () => {
    fc.assert(
      fc.property(
        secret,
        fc.constantFrom('', 'Basic ', 'Token ', 'Bearer', 'Bearer: '),
        (configured, scheme) => {
          return (
            !bearerMatches(`${scheme}${configured}`, configured) &&
            !bearerMatches(`Bearer ${configured} extra`, configured) &&
            !bearerMatches(undefined, configured) &&
            !bearerMatches([], configured)
          );
        },
      ),
      { numRuns: 1000, seed: 20261225 },
    );
  });

  /**
   * A secret pasted with a space or a line break in it can never be sent:
   * the header is read as one word. It fails closed (every machine caller
   * gets a 401), which is the safe side; noted so the 401 is not a mystery.
   */
  it('a secret holding a space or a line break lets nobody in (current behaviour)', () => {
    expect(bearerMatches('Bearer abc def', 'abc def')).toBe(false);
    expect(bearerMatches('Bearer abc\n', 'abc\n')).toBe(false);
  });
});
