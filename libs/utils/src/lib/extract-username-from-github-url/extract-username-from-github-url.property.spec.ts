import fc from 'fast-check';

import extractUsernameFromGithubUrl from './extract-username-from-github-url';

// GitHub usernames: alphanumerics and single inner hyphens, up to 39 chars.
const user = fc.stringMatching(/^[A-Za-z0-9](-?[A-Za-z0-9]){0,19}$/);
const rest = fc
  .array(fc.stringMatching(/^[A-Za-z0-9._-]{1,10}$/), { maxLength: 3 })
  .map((parts) => parts.map((p) => '/' + p).join(''));
const trailing = fc.constantFrom('', '/');
const scheme = fc.constantFrom('https://', 'http://');
const otherHost = fc
  .stringMatching(/^[a-z0-9.-]{1,20}$/)
  .filter((h) => h !== 'github.com');

describe('f9c0d4a1: extractUsernameFromGithubUrl', () => {
  it('f9c0d4a1: https://github.com/<user>[/...][/] gives <user>', () => {
    fc.assert(
      fc.property(scheme, user, rest, trailing, (s, u, r, t) => {
        expect(
          extractUsernameFromGithubUrl(`${s}github.com/${u}${r}${t}`),
        ).toBe(u);
      }),
      { examples: [['https://', 'expo', '/expo', '/']] },
    );
  });

  it('f9c0d4a1: any other host gives null', () => {
    fc.assert(
      fc.property(scheme, otherHost, user, rest, (s, h, u, r) => {
        expect(extractUsernameFromGithubUrl(`${s}${h}/${u}${r}`)).toBeNull();
      }),
      // The bug input: split('/')[3] returned "username" for any host.
      { examples: [['https://', 'gitlab.com', 'username', '']] },
    );
  });

  it('f9c0d4a1: an empty string and https://github.com/ give null', () => {
    expect(extractUsernameFromGithubUrl('')).toBeNull();
    expect(extractUsernameFromGithubUrl('https://github.com/')).toBeNull();
    expect(extractUsernameFromGithubUrl('http://github.com/')).toBeNull();
  });

  // Proof: the result is either null or split('/')[3], an element of a split
  // on '/', which cannot contain '/'. Totality: split and indexing never
  // throw on a string.
  it('f9c0d4a1: the result never contains a slash, for any string', () => {
    fc.assert(
      fc.property(fc.string(), (s) => {
        const r = extractUsernameFromGithubUrl(s);
        if (typeof r === 'string') expect(r).not.toContain('/');
      }),
    );
  });

  // COUNTEREXAMPLE (kept failing, source not fixed). Shrunk:
  //   "https://github.com" -> undefined (expected null)
  // split('/')[3] is undefined when the URL has no third slash; the
  // `=== ''` check does not catch it, so the declared `string | null`
  // return type is broken and callers testing `=== null` miss it.
  it.failing('always returns a string or null, never undefined', () => {
    fc.assert(
      fc.property(fc.string(), (s) => {
        const r = extractUsernameFromGithubUrl(s);
        expect(r === null || typeof r === 'string').toBe(true);
      }),
      { examples: [['https://github.com']] },
    );
  });

  // COUNTEREXAMPLE (kept failing, source not fixed). Shrunk:
  //   "https://github.com/a?x" -> "a?x"  ;  "https://github.com/a#x" -> "a#x"
  // A query or a hash right after the username is returned as part of it.
  it.failing('the result is a valid GitHub username', () => {
    fc.assert(
      fc.property(fc.string(), (s) => {
        const r = extractUsernameFromGithubUrl(s);
        if (r) expect(r).toMatch(/^[A-Za-z0-9-]+$/);
      }),
      { examples: [['https://github.com/a?x']] },
    );
  });

  // COUNTEREXAMPLE (kept failing, source not fixed). Shrunk:
  //   "https://GitHub.com/a" -> null (expected "a")
  // Hosts are case-insensitive but the check is an exact string compare.
  it.failing('the host check is case-insensitive', () => {
    fc.assert(
      fc.property(user, (u) => {
        expect(extractUsernameFromGithubUrl(`https://GitHub.com/${u}`)).toBe(u);
      }),
    );
  });
});
