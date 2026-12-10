import fc from 'fast-check';
import { type Tool, tools } from '../fixtures/tools.fixture';
import {
  filterTools,
  recommendTools,
  stripMarkdown,
  toolPageResult,
  toolSeoDescription,
  toolStaticPaths,
  TOOLS_PATH,
  truncateAtWord,
} from './react-native-tools';

const knownSlugs = new Set(tools.map((t) => t.slug));
const TYPES = ['Analytics', 'Payments', 'CI/CD', 'Database', 'Auth', 'UI'];

const toolArb: fc.Arbitrary<Tool> = fc.record({
  description: fc.option(fc.string({ maxLength: 400 }), { nil: undefined }),
  id: fc.uuid(),
  name: fc.string({ maxLength: 40, minLength: 1 }),
  slug: fc.stringMatching(/^[a-z0-9]{1,6}$/),
  type: fc.uniqueArray(fc.constantFrom(...TYPES), { maxLength: 2 }),
  website_url: fc.webUrl(),
});
/** A directory with unique slugs, like the real fixture. */
const directory = fc.uniqueArray(toolArb, {
  maxLength: 30,
  minLength: 1,
  selector: (t) => t.slug,
});

describe('tool page getStaticProps / getStaticPaths (a30b159e)', () => {
  it('a30b159e: any slug that is not a tool redirects permanently to the directory', () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 40 }), (slug) => {
        fc.pre(!knownSlugs.has(slug));
        expect(toolPageResult(slug, tools)).toEqual({
          redirect: { destination: TOOLS_PATH, permanent: true },
        });
      }),
      // A removed tool used to 404 (fallback: false, notFound).
      { examples: [['removed-tool'], ['realm-'], ['']] },
    );
  });

  it('a30b159e: every known slug renders its own record, and unknown slugs render on demand', () => {
    for (const tool of tools) {
      const result = toolPageResult(tool.slug, tools);
      expect('props' in result && result.props?.record).toBe(tool);
    }
    const paths = toolStaticPaths(tools);
    expect(paths.fallback).toBe('blocking');
    expect(paths.paths.map((p) => p.params.slug).sort()).toEqual(
      [...knownSlugs].sort(),
    );
  });
});

describe('stripMarkdown / truncateAtWord (c083912c)', () => {
  const words = fc
    .array(fc.stringMatching(/^[a-zA-Z0-9,.'-]{1,12}$/), { maxLength: 60 })
    .map((w) => w.join(' '));

  it('c083912c: truncateAtWord keeps short text, otherwise ends in … after a prefix, within max+1', () => {
    fc.assert(
      fc.property(
        fc.oneof(words, fc.string({ maxLength: 400 })),
        fc.integer({ max: 300, min: 1 }),
        (text, max) => {
          const out = truncateAtWord(text, max);
          if (text.length <= max) {
            expect(out).toBe(text);
            return;
          }
          expect(out.endsWith('…')).toBe(true);
          expect(out.length).toBeLessThanOrEqual(max + 1);
          const body = out.slice(0, -1);
          expect(text.startsWith(body)).toBe(true);
          // Cut at a word boundary whenever the kept part has a space.
          if (text.slice(0, max).lastIndexOf(' ') > 0)
            expect(text[body.length]).toBe(' ');
        },
      ),
      {
        examples: [
          // The bug: cut mid-word at 130 characters with '...'.
          [
            'Segment is a customer data platform that collects, unifies, and routes user events from your React Native app to hundreds of analytics destinations.',
            130,
          ],
        ],
      },
    );
  });

  const markdown = fc
    .array(
      fc.oneof(
        fc.stringMatching(/^[a-zA-Z0-9]{1,10}$/),
        fc.stringMatching(/^[a-z]{1,8}$/).map((w) => `**${w}**`),
        fc.stringMatching(/^[a-z]{1,8}$/).map((w) => `_${w}_`),
        fc.stringMatching(/^[a-z]{1,8}$/).map((w) => `\`${w}\``),
        fc
          .tuple(fc.stringMatching(/^[a-z ]{1,10}$/), fc.webUrl())
          .map(([t, u]) => `[${t}](${u})`),
        fc.constantFrom('\n', '\n\n', '  ', '\n1. ', '\n- ', '\n* '),
      ),
      { maxLength: 30 },
    )
    .map((parts) => parts.join(' '));

  it('c083912c: stripMarkdown leaves no links, emphasis or code markers, no double spaces or newlines, and is trimmed', () => {
    fc.assert(
      fc.property(markdown, (md) => {
        const out = stripMarkdown(md);
        expect(out).not.toMatch(/\[[^\]]*\]\([^)]*\)/);
        expect(out).not.toMatch(/[*_`]/);
        expect(out).not.toMatch(/\s{2}|\n/);
        expect(out).toBe(out.trim());
      }),
      {
        examples: [
          [
            'Realm is an **object database** for [React Native](https://x.co).\n\n1. **Install once**',
          ],
        ],
      },
    );
  });

  const longProse = fc.oneof(
    markdown,
    words,
    fc.string({ maxLength: 600 }),
    fc.stringMatching(/^[a-z]{100,300}$/),
  );

  // "About 155": truncateAtWord may add the ellipsis after a full `max`
  // characters, so the bound is 156 (see the it.failing below).
  it('c083912c: the generated meta description stays within about 155 characters for any tool', () => {
    fc.assert(
      fc.property(
        fc.string({ maxLength: 60, minLength: 1 }),
        longProse,
        (name, description) => {
          const seo = toolSeoDescription({ description, name });
          expect(seo.length).toBeLessThanOrEqual(156);
          expect(seo).not.toMatch(/\*\*|\]\(/);
          expect(seo.endsWith('...')).toBe(false);
        },
      ),
    );
  });

  // COUNTEREXAMPLE: a description whose first ~75 characters hold no
  // space (shrunk: name "a", description "a".repeat(135)) gives a 156
  // character description: truncateAtWord(t, max) returns max + 1
  // characters when it cannot cut at a space. Source left unchanged.
  it.failing('the generated meta description is at most 155 characters', () => {
    fc.assert(
      fc.property(
        fc.string({ maxLength: 60, minLength: 1 }),
        longProse,
        (name, description) => {
          expect(
            toolSeoDescription({ description, name }).length,
          ).toBeLessThanOrEqual(155);
        },
      ),
      { examples: [['a', 'a'.repeat(135)]] },
    );
  });

  // Exhaustive over the fixture: every tool page that has no override gets
  // a description of at most 155 characters.
  it('every real tool page has a meta description of at most 155 characters', () => {
    for (const tool of tools) {
      if (tool.seo_description) continue;
      expect(toolSeoDescription(tool).length).toBeLessThanOrEqual(155);
    }
  });
});

describe('recommended tools (2bc60d77)', () => {
  it('2bc60d77: never the current tool, no duplicates, same-type first, and the documented length', () => {
    fc.assert(
      fc.property(directory, fc.nat(), (all, pick) => {
        const record = all[pick % all.length];
        const { recommendedRecords } = recommendTools(all, record);
        const slugs = recommendedRecords.map((r) => r.slug);
        const isSame = (r: Tool) => r.type.some((t) => record.type.includes(t));
        const sameCount = all.filter(
          (r) => r.slug !== record.slug && isSame(r),
        ).length;

        expect(slugs).not.toContain(record.slug);
        expect(new Set(slugs).size).toBe(slugs.length);
        const firstOther = recommendedRecords.findIndex((r) => !isSame(r));
        if (firstOther !== -1)
          expect(
            recommendedRecords.slice(firstOther).every((r) => !isSame(r)),
          ).toBe(true);
        if (sameCount < 3) {
          expect(recommendedRecords).toHaveLength(Math.min(3, all.length - 1));
        } else {
          expect(recommendedRecords.length).toBeLessThanOrEqual(6);
          expect(recommendedRecords.length).toBe(Math.min(6, sameCount));
          expect(recommendedRecords.every(isSame)).toBe(true);
        }
      }),
    );
  });

  it('2bc60d77: on the real directory, a tool with same-type siblings recommends them first', () => {
    for (const record of tools) {
      const { recommendedRecords } = recommendTools(tools, record);
      const sameType = tools.filter(
        (r) =>
          r.slug !== record.slug && r.type.some((t) => record.type.includes(t)),
      );
      expect(recommendedRecords.slice(0, Math.min(sameType.length, 6))).toEqual(
        sameType.slice(0, 6),
      );
    }
  });
});

describe('directory filter (271de140)', () => {
  const records = fc.array(
    fc.record({
      description: fc.option(fc.string({ maxLength: 40 }), { nil: undefined }),
      type: fc.array(fc.constantFrom(...TYPES, 'analytics', 'ANALYTICS'), {
        maxLength: 3,
      }),
    }),
    { maxLength: 20 },
  );
  const casing = fc.constantFrom(
    (s: string) => s,
    (s: string) => s.toLowerCase(),
    (s: string) => s.toUpperCase(),
  );

  it('271de140: never throws on empty types, matches any casing on any of the types, and returns a subset', () => {
    fc.assert(
      fc.property(
        records,
        fc.constantFrom(...TYPES),
        casing,
        (list, type, recase) => {
          const toolType = recase(type);
          const out = filterTools(list, { toolType });
          expect(out.every((r) => list.includes(r))).toBe(true);
          const expected = list.filter((r) =>
            r.type.some((t) => t.toLowerCase() === type.toLowerCase()),
          );
          expect(out).toEqual(expected);
        },
      ),
      {
        examples: [
          // The bug read type[0] only: crashed on [] and missed 2nd types.
          [
            [
              { description: undefined, type: [] },
              { description: 'x', type: ['UI', 'Analytics'] },
            ],
            'Analytics',
            (s: string) => s.toLowerCase(),
          ],
        ],
      },
    );
  });

  // Proof: with no type and no search term both predicates are `true`, so
  // filter keeps every record in order.
  it('no type filter and no search returns every record', () => {
    fc.assert(
      fc.property(records, fc.constantFrom(undefined, ''), (list, toolType) => {
        expect(filterTools(list, { searchTerm: '', toolType })).toEqual(list);
      }),
    );
  });

  // COUNTEREXAMPLE: the filter reads record.type.some(...), so a record
  // with no `type` at all (shrunk: [{ type: undefined }], toolType 'UI')
  // throws "Cannot read properties of undefined". The Tool type says `type`
  // is required and every fixture record has one (checked below), so this
  // only bites if data arrives without the field. Source left unchanged.
  it.failing('never throws for a record with a missing type', () => {
    fc.assert(
      fc.property(fc.constantFrom(...TYPES), (toolType) => {
        expect(() =>
          filterTools([{ type: undefined as unknown as string[] }], {
            toolType,
          }),
        ).not.toThrow();
      }),
    );
  });

  it('every real tool has a type array, so the filter never throws on the fixture', () => {
    for (const tool of tools) expect(Array.isArray(tool.type)).toBe(true);
  });
});

describe('tools fixture invariants', () => {
  // Exhaustive: slugs are the page URLs and the sitemap locs, so they must
  // be unique and URL-safe kebab case.
  it('every slug is unique kebab case', () => {
    const slugs = tools.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('every seo_title fits 43 characters and every seo_description 140–155', () => {
    for (const tool of tools) {
      if (tool.seo_title) expect(tool.seo_title.length).toBeLessThanOrEqual(43);
      if (tool.seo_description) {
        expect(tool.seo_description.length).toBeGreaterThanOrEqual(140);
        expect(tool.seo_description.length).toBeLessThanOrEqual(155);
      }
    }
  });
});
