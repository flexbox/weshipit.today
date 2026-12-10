import fc from 'fast-check';
import { allWorkshops, countChallenges } from '~/pages/api/workshop';
import { findNextChallenge } from './findNextChallenge';
import {
  getChallengeName,
  getChallengeNumber,
  getLastChallengeName,
} from './getGitHubSlug';

const challenges = allWorkshops.flatMap((w) =>
  w.challenges.map((c) => ({ ...c, module: w.id })),
);
const linkHrefs = challenges.map((c) => c.linkHref);

// Exhaustive checks over the static curriculum (pages/api/workshop.ts): each
// is "proven" because it enumerates the whole (finite, static) data set.
describe('workshop curriculum data', () => {
  it('has unique workshop ids, unique linkHrefs and exercises numbered 1..k per workshop', () => {
    const ids = allWorkshops.map((w) => w.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(linkHrefs).size).toBe(linkHrefs.length);
    allWorkshops.forEach((w) => {
      expect(w.challenges.map((c) => c.exercice)).toEqual(
        w.challenges.map((_, i) => i + 1),
      );
    });
  });

  it('every linkHref parses back to its own (module, exercise)', () => {
    challenges.forEach((c) => {
      const id = getLastChallengeName(c.linkHref) as string;
      expect(c.linkHref).toBe(`/workshop/challenges/${id}`);
      expect(getChallengeName(id)).toBe(c.module);
      expect(Number(getChallengeNumber(id))).toBe(c.exercice);
    });
  });

  it('nextLinkHref chain starts at setup and visits every challenge exactly once', () => {
    const byHref = new Map(challenges.map((c) => [c.linkHref, c]));
    const visited: string[] = [];
    let href: string | undefined = '/workshop/challenges/setup';
    while (href !== undefined) {
      expect(byHref.has(href)).toBe(true);
      expect(visited).not.toContain(href);
      visited.push(href);
      href = byHref.get(href)?.nextLinkHref;
    }
    expect([...visited].sort()).toEqual([...linkHrefs].sort());
  });

  it('countChallenges (total minus a hard-coded 2) equals the counted curriculum size', () => {
    const counted = allWorkshops
      .filter((w) => !['setup', 'hackathon'].includes(w.id))
      .reduce((n, w) => n + w.challenges.length, 0);
    expect(countChallenges(allWorkshops)).toBe(counted);
  });
});

describe('findNextChallenge', () => {
  // Proven: linkHrefs are unique (above), so the last matching assignment is
  // the only one and returns that challenge's nextLinkHref.
  it('returns the nextLinkHref of every challenge that has one', () => {
    challenges
      .filter((c) => c.nextLinkHref)
      .forEach((c) =>
        expect(findNextChallenge(c.linkHref)).toBe(c.nextLinkHref),
      );
  });

  // Proven: `result` starts at '/workshop' and is only reassigned on an exact
  // linkHref match.
  // Near misses (a real linkHref plus a suffix, e.g. a query string or hash
  // from router.asPath) are generated too: fc.string() alone almost never
  // lands next to a real href.
  it("falls back to '/workshop' for any unknown path", () => {
    const nearMiss = fc
      .tuple(
        fc.constantFrom(...linkHrefs),
        fc.oneof(
          fc.string({ minLength: 1 }),
          fc.constantFrom('/', '?ref=mail', '#elaboration'),
        ),
      )
      .map(([h, suffix]) => h + suffix);
    fc.assert(
      fc.property(fc.oneof(fc.string(), nearMiss), (s) => {
        fc.pre(!linkHrefs.includes(s));
        expect(findNextChallenge(s)).toBe('/workshop');
      }),
      { examples: [['/workshop/challenges/expo-router-06']] },
    );
  });

  // COUNTEREXAMPLE: '/workshop/challenges/hackathon' (the last challenge has no
  // nextLinkHref). The `as string` cast hides that findNextChallenge returns
  // undefined there, instead of a path such as '/workshop'. Latent today: its
  // only caller, ElaborationCompleted, is rendered by Elaboration only for
  // challenges isCurriculumChallenge accepts, which excludes hackathon.
  it.failing('always returns a string path', () => {
    fc.assert(
      fc.property(fc.oneof(fc.constantFrom(...linkHrefs), fc.string()), (s) => {
        expect(typeof findNextChallenge(s)).toBe('string');
      }),
      { examples: [['/workshop/challenges/hackathon']] },
    );
  });
});
