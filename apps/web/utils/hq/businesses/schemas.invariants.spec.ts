/** @jest-environment node */
import fc from 'fast-check';
import { isLinkedinUrl } from './freshness';
import {
  contactInput,
  httpUrl,
  normalizeDomain,
  normalizeLinkedinProfile,
} from './schemas';

// Exhaustive loops take seconds, and more when every project runs at once:
// the default of 5 s per test and per hook is too tight for them.
jest.setTimeout(60_000);

/** The CHECK of `businesses.domain`, copied; model.invariants.spec.ts keeps it in step. */
const SQL_DOMAIN =
  /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/;

/** Every string of 0 to `max` characters over an alphabet. */
function* strings(alphabet: string, max: number): Generator<string> {
  yield '';
  if (max === 0) return;
  for (const rest of strings(alphabet, max - 1)) {
    for (const char of alphabet) yield char + rest;
  }
}

/**
 * The domain part is every string of up to 6 characters over one letter,
 * one digit, the hyphen and the dot: the four kinds of character the
 * pattern tells apart. Around it, the wrappings `normalizeDomain` removes.
 * 5,461 cores × 8 prefixes × 7 suffixes. A grid, not every string: this is
 * a test, not a proof.
 */
const CORES = [...new Set(strings('a1-.', 6))];
const PREFIXES = [
  '',
  'https://',
  'HTTP://',
  'www.',
  'https://www.',
  'user@',
  'https://user:pw@',
  '  ',
];
const SUFFIXES = ['', '/', '/jobs?x=1#top', ':8443', '.', '?q', '  '];

describe('normalizeDomain, on a grid of 305,816 spellings', () => {
  it('answers null or a domain the database accepts', () => {
    for (const core of CORES) {
      for (const prefix of PREFIXES) {
        for (const suffix of SUFFIXES) {
          const domain = normalizeDomain(`${prefix}${core}${suffix}`);
          if (domain !== null && !SQL_DOMAIN.test(domain)) {
            throw new Error(`${prefix}${core}${suffix} → ${domain}`);
          }
        }
      }
    }
  });

  it('gives one business the same domain however its address is typed', () => {
    for (const core of CORES) {
      // The two prefixes it cannot see through are in the counterexample below.
      if (!SQL_DOMAIN.test(core) || core.startsWith('www.')) continue;
      for (const prefix of PREFIXES) {
        for (const suffix of SUFFIXES) {
          const typed = `${prefix}${core.toUpperCase()}${suffix}`;
          if (normalizeDomain(typed) !== core) {
            throw new Error(`${typed} → ${normalizeDomain(typed)}`);
          }
        }
      }
    }
  });

  it('never throws, whatever is typed (2,000 runs)', () => {
    fc.assert(
      fc.property(fc.string({ unit: 'binary' }), (typed) => {
        const domain = normalizeDomain(typed);
        return domain === null || SQL_DOMAIN.test(domain);
      }),
      { numRuns: 2000, seed: 20261225 },
    );
  });

  it('is stable on the grid: normalising a stored domain gives it back', () => {
    for (const core of CORES) {
      for (const prefix of PREFIXES) {
        const domain = normalizeDomain(`${prefix}${core}`);
        if (domain !== null && normalizeDomain(domain) !== domain) {
          throw new Error(
            `${prefix}${core} → ${domain} → ${normalizeDomain(domain)}`,
          );
        }
      }
    }
  });

  /**
   * FIXED (was refuted): "the domain stored is the one a second pass would
   * give". The grid above has no letter "w", so it could not see this: one
   * "www." was removed, not all of them, and "www.www.example.com" was
   * stored as "www.example.com" while a later search for that domain
   * looked for "example.com". Every leading "www." is now removed.
   */
  it('is stable for every address: a second pass changes nothing', () => {
    for (const typed of [
      'www.www.example.com',
      'https://WWW.www.www.example.com/jobs',
      'www.example.com',
    ]) {
      const stored = normalizeDomain(typed);
      expect(stored).toBe('example.com');
      expect(normalizeDomain(stored ?? '')).toBe(stored);
    }
    // "www" as a name of its own is kept: only the prefix goes.
    expect(normalizeDomain('wwwexample.com')).toBe('wwwexample.com');
  });
});

describe('normalizeLinkedinProfile', () => {
  const slug = fc.stringMatching(/^[a-z0-9-]{1,30}$/);
  const spelling = fc
    .tuple(
      fc.constantFrom('https', 'http'),
      fc.constantFrom('www.', '', 'fr.', 'uk.'),
      slug,
      fc.constantFrom(
        '',
        '/',
        '?utm_source=share',
        '/?originalSubdomain=fr',
        '#experience',
      ),
    )
    .map(([scheme, sub, name, tail]) => ({
      name,
      url: `${scheme}://${sub}linkedin.com/in/${name}${tail}`,
    }));

  it('keeps one spelling of a profile: https, www, no trailing part (1,000 runs)', () => {
    fc.assert(
      fc.property(spelling, ({ name, url }) => {
        const profile = normalizeLinkedinProfile(url);
        return (
          profile === `https://www.linkedin.com/in/${name}` &&
          normalizeLinkedinProfile(profile) === profile &&
          isLinkedinUrl(profile)
        );
      }),
      { numRuns: 1000, seed: 20261225 },
    );
  });

  it('answers null or a LinkedIn profile address, whatever is typed (2,000 runs)', () => {
    fc.assert(
      fc.property(fc.oneof(fc.string(), fc.webUrl()), (typed) => {
        const profile = normalizeLinkedinProfile(typed);
        return (
          profile === null ||
          /^https:\/\/www\.linkedin\.com\/in\/[^/]+$/.test(profile)
        );
      }),
      { numRuns: 2000, seed: 20261225 },
    );
  });

  it('refuses a page that is not a profile', () => {
    for (const url of [
      'https://www.linkedin.com/company/alpha',
      'https://www.linkedin.com/jobs/view/1',
      'https://www.linkedin.com/in/',
      'https://www.linkedin.com/in/ada/details/experience',
      'https://linkedin.com.example/in/ada',
    ]) {
      expect(normalizeLinkedinProfile(url)).toBeNull();
    }
  });

  /**
   * FIXED (was refuted): "a LinkedIn profile URL in one spelling".
   * LinkedIn reads the name of a profile without regard to case; the
   * unique index on `linkedin_url` compares the text, so the same person
   * could be recorded as two contacts. The name is now stored in lower
   * case. Profiles saved before the fix keep the case they were typed in.
   */
  it('gives one spelling to a profile whatever the case it was copied in', () => {
    expect(
      normalizeLinkedinProfile('https://www.linkedin.com/in/Ada-Stone'),
    ).toBe('https://www.linkedin.com/in/ada-stone');
    expect(
      normalizeLinkedinProfile('https://www.linkedin.com/in/ada-stone'),
    ).toBe('https://www.linkedin.com/in/ada-stone');
  });
});

describe('what the schemas let into the tables', () => {
  it('httpUrl only passes http and https addresses (1,000 runs)', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.webUrl(),
          fc.string(),
          fc.constantFrom(
            'javascript:alert(1)',
            'data:text/html,x',
            'file:///etc/passwd',
            '//example.com',
            'mailto:a@b.co',
          ),
        ),
        (typed) => {
          const parsed = httpUrl.safeParse(typed);
          return (
            !parsed.success || /^https?:$/.test(new URL(parsed.data).protocol)
          );
        },
      ),
      { numRuns: 1000, seed: 20261225 },
    );
  });

  it('a contact always has a first name, a last name and a source page, and a lower-case email', () => {
    const base = {
      business_id: '00000000-0000-4000-8000-000000000001',
      first_name: 'Ada',
      last_name: 'Stone',
      source_url: 'https://alpha.example/team',
    };
    expect(contactInput.safeParse(base).success).toBe(true);
    for (const missing of ['first_name', 'last_name', 'source_url'] as const) {
      expect(
        contactInput.safeParse({ ...base, [missing]: '   ' }).success,
      ).toBe(false);
      expect(
        contactInput.safeParse({ ...base, [missing]: undefined }).success,
      ).toBe(false);
    }
    expect(
      contactInput.parse({ ...base, email: 'Ada@Alpha.Example' }).email,
    ).toBe('ada@alpha.example');
  });
});
