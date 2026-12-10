import { cleanup, render } from '@testing-library/react';
import fc from 'fast-check';

import TypeFilter from './type-filter';
import { typeFilterHref } from './type-filter-href';
import kebabCase from 'lodash/kebabCase';
import {
  getVariantFromType,
  types,
} from '../../tool-list/get-variant-from-type';

let mockSearch = '';
jest.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(mockSearch),
  usePathname: () => '/react-native-tools',
}));

// Any type name, including ones with &, /, =, ?, # and spaces like the real
// "Auth & Identity" or "CI/CD & Release".
const typeNameArb = fc.oneof(
  fc.constantFrom(...types.map((t) => t.name)),
  fc.string({ minLength: 1 }),
  fc.stringMatching(/^[A-Za-z&/=?#+% ]{1,20}$/),
);

// Whatever is already in the URL when the filter renders.
const currentSearchArb = fc
  .dictionary(
    fc.stringMatching(/^[a-z]{1,6}$/),
    fc.stringMatching(/^[A-Za-z0-9&]{0,6}$/),
  )
  .map((d) => new URLSearchParams(d).toString());

function assertCleanFilterHref(href: string, name: string) {
  expect(href).toBe(`/react-native-tools?type=${encodeURIComponent(name)}`);
  const url = new URL(href, 'https://weshipit.today');
  expect(url.pathname).toBe('/react-native-tools');
  expect([...url.searchParams.keys()]).toEqual(['type']);
  expect(url.searchParams.get('type')).toBe(name);
}

describe('d8590f6c: type filter links', () => {
  afterEach(cleanup);

  it('d8590f6c: typeFilterHref round-trips the name and carries no other param', () => {
    fc.assert(
      fc.property(typeNameArb, (name) => {
        assertCleanFilterHref(typeFilterHref(name), name);
      }),
      { examples: [['Auth & Identity'], ['CI/CD & Release']] },
    );
  });

  it('d8590f6c: rendered filter links ignore the params already in the URL', () => {
    fc.assert(
      fc.property(currentSearchArb, (search) => {
        mockSearch = search;
        const { container, unmount } = render(<TypeFilter numberOfTools={1} />);
        const hrefs = [...container.querySelectorAll('a')]
          .map((a) => a.getAttribute('href') ?? '')
          .filter((h) => h !== '/react-native-tools');
        unmount();
        expect(hrefs).toHaveLength(types.length);
        hrefs.forEach((href, i) => assertCleanFilterHref(href, types[i].name));
      }),
      // The bug input: another param already in the URL piled onto every link.
      { examples: [['utm_source=x&type=Analytics']], numRuns: 40 },
    );
  });

  // Proof: encodeURIComponent and URLSearchParams decoding are inverse on any
  // well-formed string (encodeURIComponent escapes every char URLSearchParams
  // treats as special: & = + # % and space). A lone surrogate is not well
  // formed and makes encodeURIComponent throw, which fc.string never yields.
  // Distinct names therefore give distinct hrefs.
  it('typeFilterHref is injective', () => {
    fc.assert(
      fc.property(typeNameArb, typeNameArb, (a, b) => {
        expect(typeFilterHref(a) === typeFilterHref(b)).toBe(a === b);
      }),
    );
  });

  // Exhaustive over the static data: one link per type, and the React key
  // (kebabCase of the name) is distinct too, else React drops a filter.
  it('every filter type name is unique and maps to a distinct href and key', () => {
    const names = types.map((t) => t.name);
    expect(new Set(names).size).toBe(names.length);
    expect(new Set(names.map(typeFilterHref)).size).toBe(names.length);
    expect(new Set(names.map((n) => kebabCase(n))).size).toBe(names.length);
  });

  // Exhaustive over the static data: the filter button colour (types[].color)
  // and the card badge colour (getVariantFromType) are two tables of the same
  // fact; they must agree for every type.
  it('types[].color agrees with getVariantFromType for every type', () => {
    for (const t of types) {
      expect(getVariantFromType(t.name)).toBe(t.color);
    }
  });
});
