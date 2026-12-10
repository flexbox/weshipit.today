import fc from 'fast-check';

import extractDomainName from './extract-domain-name';

const label = fc.stringMatching(/^[a-z0-9]([a-z0-9-]{0,8}[a-z0-9])?$/);
const tld = fc.constantFrom('com', 'dev', 'io', 'team', 'app', 'co');

// A host of 2 or 3 labels: "expo.dev", "docs.expo.dev", "www.runway.team".
// These are the shapes the fix was written for (b2679f36).
const host23 = fc
  .tuple(fc.option(label, { nil: undefined }), label, tld)
  .map(([sub, name, t]) => (sub ? `${sub}.${name}.${t}` : `${name}.${t}`));

// Any host of 2 to 5 labels.
const anyHost = fc
  .tuple(fc.array(label, { minLength: 1, maxLength: 4 }), tld)
  .map(([labels, t]) => [...labels, t].join('.'));

const scheme = fc.constantFrom('', 'http://', 'https://');
const trailing = fc.constantFrom('', '/', '//');
const path = fc
  .array(fc.stringMatching(/^[a-z0-9-]{1,8}$/), { minLength: 1, maxLength: 3 })
  .map((parts) => '/' + parts.join('/'));

function isSuffixOfHost(result: string, host: string) {
  return result === host || host.endsWith('.' + result);
}

describe('b2679f36: extractDomainName', () => {
  it('b2679f36: no scheme, no slash, insensitive to scheme and trailing slash, a suffix of the host', () => {
    fc.assert(
      fc.property(host23, scheme, trailing, (host, s, t) => {
        const result = extractDomainName(`${s}${host}${t}`);
        expect(result).not.toBeNull();
        const r = result as string;
        expect(r).not.toMatch(/^https?:/);
        expect(r).not.toContain('/');
        expect(r).toBe(extractDomainName(host));
        expect(isSuffixOfHost(r, host)).toBe(true);
        // Subdomains (www., docs.) are dropped from a 3-label host.
        expect(r.split('.')).toHaveLength(2);
      }),
      {
        // The bug inputs: the inline helper kept www. and docs.
        examples: [
          ['www.runway.team', 'https://', '/'],
          ['docs.expo.dev', 'https://', ''],
        ],
      },
    );
  });

  it('b2679f36: null maps to null', () => {
    expect(extractDomainName(null)).toBeNull();
  });

  // Proof of totality: the only operations are trimEnd, startsWith, slice,
  // includes, split, endsWith and indexing with a template literal, none of
  // which throws on a string; an out-of-range index gives `undefined`, which
  // the template literal turns into the text "undefined" without throwing.
  it('is total: never throws on any string and always returns a string', () => {
    fc.assert(
      fc.property(fc.string({ unit: 'binary' }), (s) => {
        expect(typeof extractDomainName(s)).toBe('string');
      }),
    );
  });

  // Proof: it does not rely on trimEnd (lodash trimEnd is grapheme-aware and
  // keeps a '/' followed by a combining mark, e.g. "a/\u0301"). If the
  // trimmed string contains '/', the result is split('/')[0], which has no
  // '/'. Otherwise the string has no '/' at all, so the dotted rejoin of its
  // parts and split('/')[0] have none either.
  it('never contains a slash, for any string', () => {
    fc.assert(
      fc.property(fc.string({ unit: 'binary' }), (s) => {
        expect(extractDomainName(s)).not.toContain('/');
      }),
      { examples: [['a.b.c/\u0301'], ['x//']] },
    );
  });

  // The narrow form of idempotence that holds: on a bare 2 or 3 label host
  // (no path), the result has 2 labels and maps to itself.
  it('is idempotent on bare 2 or 3 label hosts', () => {
    fc.assert(
      fc.property(scheme, host23, trailing, (s, h, t) => {
        const once = extractDomainName(`${s}${h}${t}`);
        expect(extractDomainName(once)).toBe(once);
      }),
    );
  });

  // COUNTEREXAMPLE (kept failing, source not fixed). Shrunk:
  //   host = "a.a.a.com"  ->  "a.a"   (expected a suffix such as "a.com")
  // A host of 4+ labels returns labels [1] and [2], which is not the
  // registrable domain and not even a suffix of the host.
  it.failing('the result is a suffix of the host for any host', () => {
    fc.assert(
      fc.property(anyHost, (host) => {
        const r = extractDomainName(`https://${host}/`) as string;
        expect(isSuffixOfHost(r, host)).toBe(true);
      }),
    );
  });

  // COUNTEREXAMPLE (kept failing, source not fixed). Shrunk:
  //   "https://a.a.com"   -> "a.com"
  //   "https://a.a.com/a" -> "a.a.com"
  // With a path the subdomain is kept, without one it is dropped. That is
  // why LOCAL_LOGO_DOMAINS holds "www.airship.com" or "docs.amplify.aws":
  // those logos only match when the tool's website_url has a path.
  it.failing('adding a path does not change the domain', () => {
    fc.assert(
      fc.property(anyHost, path, (host, p) => {
        expect(extractDomainName(`https://${host}${p}`)).toBe(
          extractDomainName(`https://${host}`),
        );
      }),
    );
  });

  // COUNTEREXAMPLE (kept failing, source not fixed). Shrunk:
  //   "https://a.a.com/a" -> "a.a.com" -> "a.com"
  // Same root cause: not idempotent, so a domain computed once (the logo
  // manifest) may not be found again from the domain alone.
  it.failing('is idempotent', () => {
    fc.assert(
      fc.property(scheme, anyHost, fc.option(path, { nil: '' }), (s, h, p) => {
        const once = extractDomainName(`${s}${h}${p}`);
        expect(extractDomainName(once)).toBe(once);
      }),
    );
  });

  // COUNTEREXAMPLE (kept failing, source not fixed). Shrunk:
  //   "https://a.borg" is fine, but "https://a.a.borg" -> "a.a.borg"
  //   (expected "a.borg"): the .org exception tests endsWith('org') on the
  //   text, not the last label, so any TLD ending in "org" keeps subdomains.
  it.failing('the .org exception only applies to the .org TLD', () => {
    fc.assert(
      fc.property(
        label,
        label,
        fc.stringMatching(/^[a-z]{1,3}org$/),
        (a, b, t) => {
          expect(extractDomainName(`https://${a}.${b}.${t}`)).toBe(`${b}.${t}`);
        },
      ),
    );
  });
});
