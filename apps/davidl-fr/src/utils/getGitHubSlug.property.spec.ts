import fc from 'fast-check';
import {
  getChallengeName,
  getChallengeNumber,
  getGithubChallengeUrl,
  getGitHubSlug,
  getLastChallengeName,
} from './getGitHubSlug';

// Kebab-case module id whose last segment is never all digits
// (it always contains a letter), e.g. `expo-router`, `a1-2-b`.
const segment = fc.stringMatching(/^[a-z0-9]{1,8}$/);
const lastSegment = fc.stringMatching(/^[a-z0-9]{0,4}[a-z][a-z0-9]{0,4}$/);
const moduleId = fc
  .tuple(fc.array(segment, { maxLength: 4 }), lastSegment)
  .map(([init, last]) => [...init, last].join('-'));
// Exercise numbers as they appear in urls: `1`, `01`, `007`, `12`…
const exerciseNumber = fc.oneof(
  fc.nat({ max: 999 }).map(String),
  fc.stringMatching(/^\d{1,4}$/),
);

describe('getChallengeName', () => {
  // 9577d695: it used to return only the first hyphen segment
  // ('expo-router-01' -> 'expo'). Only a trailing all-digit segment is the
  // exercise number; everything before it is the module id.
  it('9577d695: getChallengeName(`${m}-${n}`) === m and getChallengeName(m) === m for any kebab module id', () => {
    fc.assert(
      fc.property(moduleId, exerciseNumber, (m, n) => {
        expect(getChallengeName(`${m}-${n}`)).toBe(m);
        expect(getChallengeName(m)).toBe(m);
      }),
      {
        examples: [
          ['expo-router', '01'],
          ['react-navigation', '01'],
          ['release', '03'],
        ],
      },
    );
  });
});

describe('getGitHubSlug helpers: implicit invariants', () => {
  // Proven: every function only uses String#split/pop/join/filter and a regex
  // test on strings, none of which throws on any string input.
  it('are total on any string', () => {
    fc.assert(
      fc.property(fc.string(), (s) => {
        getChallengeName(s);
        getChallengeNumber(s);
        getGitHubSlug(s);
        getGithubChallengeUrl(s);
        getLastChallengeName(s);
      }),
    );
  });

  // Proven: for id = `${m}-${n}` with n all digits, split('-') ends with n,
  // which getChallengeName pops and getChallengeNumber returns; joining the
  // rest gives back the exact prefix m (split/join with the same separator is
  // a round-trip). So name + '-' + number reconstructs id, and Elaboration /
  // ChallengeStatus write back the exact (module, exercise) the url encodes.
  it('name and number decompose a numbered challenge id exactly', () => {
    fc.assert(
      fc.property(moduleId, exerciseNumber, (m, n) => {
        const id = `${m}-${n}`;
        expect(getChallengeNumber(id)).toBe(n);
        expect(`${getChallengeName(id)}-${getChallengeNumber(id)}`).toBe(id);
      }),
    );
  });

  // Proven: getGitHubSlug pops the last segment and joins the rest exactly like
  // getChallengeName does when that segment is numeric, so the GitHub slug is
  // always `<module>/<exercise>` for numbered ids.
  it('getGitHubSlug(id) === `${name}/${number}` for numbered ids', () => {
    fc.assert(
      fc.property(moduleId, exerciseNumber, (m, n) => {
        const id = `${m}-${n}`;
        expect(getGitHubSlug(id)).toBe(
          `${getChallengeName(id)}/${getChallengeNumber(id)}`,
        );
        expect(getGithubChallengeUrl(id)).toBe(
          `https://github.com/flexbox/react-native-bootcamp/tree/main/challenges/${m}/${n}.md`,
        );
      }),
    );
  });

  // COUNTEREXAMPLE (fast-check shrinks to "a"; real ids: "setup", "hackathon").
  // getGitHubSlug('setup') === '/setup', so getStaticProps in
  // pages/workshop/challenges/[id].tsx fetches `${CHALLENGE_SOURCE_RAW}//setup.md`
  // and getGithubChallengeUrl('hackathon') ends in `/challenges//hackathon.md`.
  // Expected: no empty path segment in the slug for any challenge id.
  // Checked 2026-12-10: raw.githubusercontent.com redirects `challenges//setup.md`
  // to `challenges/setup.md`, which is a 404 (same for hackathon), and the
  // GitHub tree URL `challenges//hackathon.md` is a 404. getGithubChallengeUrl
  // relies on the '/setup' value as a sentinel, so a fix must update it too.
  it.failing('getGitHubSlug never produces an empty path segment', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          moduleId,
          fc.tuple(moduleId, exerciseNumber).map(([m, n]) => `${m}-${n}`),
        ),
        (id) => {
          expect(getGitHubSlug(id).split('/')).not.toContain('');
        },
      ),
      { examples: [['setup'], ['hackathon']] },
    );
  });

  // Proven: split('/').filter(Boolean) drops the empty pieces produced by
  // leading, doubled and trailing slashes, and pop() returns the last non-empty
  // piece, which is `seg` since seg contains no '/'.
  it('getLastChallengeName returns the last path segment, whatever the slashes', () => {
    fc.assert(
      fc.property(
        fc.array(fc.stringMatching(/^[^/]{0,6}$/), { maxLength: 4 }),
        fc.stringMatching(/^[^/]{1,10}$/),
        fc.stringMatching(/^\/{0,2}$/),
        (prefix, seg, trailing) => {
          const href = `/${[...prefix, seg].join('/')}${trailing}`;
          expect(getLastChallengeName(href)).toBe(seg);
        },
      ),
      { examples: [[['workshop', 'challenges'], 'release-03', '']] },
    );
  });
});
