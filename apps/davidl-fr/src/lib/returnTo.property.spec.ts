import fc from 'fast-check';
import { consumeReturnTo, DEFAULT_RETURN_TO, saveReturnTo } from './returnTo';

const KEY = 'workshop:returnTo';
const AUTH = ['/workshop/login', '/workshop/auth/callback'];
const isSafe = (p: string) =>
  p.startsWith('/workshop') &&
  !p.startsWith('//') &&
  !AUTH.some((a) => p.startsWith(a));

const anyPath = fc.oneof(
  fc.string(),
  fc.string().map((s) => `/workshop${s}`),
  fc.string().map((s) => `/workshop/login${s}`),
  fc.string().map((s) => `//${s}`),
  fc.webUrl(),
);

describe('returnTo: implicit invariants', () => {
  beforeEach(() => localStorage.clear());

  // Proven: consumeReturnTo returns either DEFAULT_RETURN_TO (a safe constant)
  // or a value that passed isSafeReturnTo, which requires a '/workshop' prefix
  // (hence a single leading slash, never protocol-relative or absolute) and no
  // auth-path prefix. So no stored value, even one written by other code, can
  // turn the post-login redirect into an open redirect or a login loop.
  it('consume always yields a same-site, non-auth workshop path, whatever is stored', () => {
    fc.assert(
      fc.property(fc.option(anyPath, { nil: null }), (stored) => {
        localStorage.clear();
        if (stored !== null) localStorage.setItem(KEY, stored);
        const out = consumeReturnTo();
        expect(out.startsWith('/workshop')).toBe(true);
        expect(out.startsWith('//')).toBe(false);
        expect(AUTH.some((a) => out.startsWith(a))).toBe(false);
      }),
      {
        examples: [
          ['//evil.com'],
          ['https://evil.com/workshop'],
          ['/workshop/login?x=1'],
        ],
      },
    );
  });

  // Proven: save stores exactly the safe paths; consume reads, removes, and
  // returns the stored value when safe, so a safe path round-trips once and the
  // second consume sees an empty key and returns the default. Unsafe saves do
  // not touch storage.
  it('save then consume round-trips safe paths exactly once; unsafe saves are ignored', () => {
    fc.assert(
      fc.property(
        fc.option(anyPath, { nil: null }),
        anyPath,
        (previous, path) => {
          localStorage.clear();
          if (previous !== null) saveReturnTo(previous);
          saveReturnTo(path);
          const expected = isSafe(path)
            ? path
            : previous !== null && isSafe(previous)
              ? previous
              : DEFAULT_RETURN_TO;
          expect(consumeReturnTo()).toBe(expected);
          expect(consumeReturnTo()).toBe(DEFAULT_RETURN_TO);
        },
      ),
    );
  });
});
