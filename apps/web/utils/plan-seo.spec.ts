import { glossaryTermsIn } from './plan-seo';

const term = (title: string, aliases: string[] = []) => ({
  aliases,
  slug: title.toLowerCase(),
  title,
});
const link = (title: string) => ({ slug: title.toLowerCase(), title });

describe('glossaryTermsIn', () => {
  it('orders terms by their first title or alias, preserving ties and limits', () => {
    const terms = [
      term('React Native', ['RN', 'Native']),
      term('Hermes', ['Engine']),
      term('Expo', ['Engine']),
    ];
    expect(glossaryTermsIn('Engine then Native then Hermes', terms)).toEqual([
      link('Hermes'),
      link('Expo'),
      link('React Native'),
    ]);
    expect(glossaryTermsIn('Engine then Native', terms, 1)).toEqual([
      link('Hermes'),
    ]);
    expect(glossaryTermsIn('Engine then Native', terms, 0)).toEqual([]);
    expect(glossaryTermsIn('RN hermes expo', terms)).toEqual([]);
  });

  it('skips embedded word/hyphen matches but finds later standalone occurrences', () => {
    const terms = [term('Expo')];
    expect(
      glossaryTermsIn('preExpo ExpoGo Expo-CLI _Expo Expo2 (Expo)', terms),
    ).toEqual([link('Expo')]);
    expect(
      glossaryTermsIn('preExpo ExpoGo Expo-CLI _Expo Expo2', terms),
    ).toEqual([]);
    expect(glossaryTermsIn('Expo', terms)).toEqual([link('Expo')]);
    // The existing boundary is ASCII \\w, not a Unicode word boundary.
    expect(glossaryTermsIn('éExpoé', terms)).toEqual([link('Expo')]);
  });

  it('treats punctuation as literal text and allows overlapping candidates', () => {
    const terms = [term('C++'), term('[abc]'), term('.NET'), term('---')];
    expect(glossaryTermsIn('C++ [abc] .NET x--- ---', terms)).toEqual([
      link('C++'),
      link('[abc]'),
      link('.NET'),
      link('---'),
    ]);
    expect(glossaryTermsIn('xa.a.a.a', [term('a.a.a')])).toEqual([
      link('a.a.a'),
    ]);
    expect(
      glossaryTermsIn(']end \\end ^end', [
        term(']end'),
        term('\\end'),
        term('^end'),
      ]),
    ).toEqual([link(']end'), link('\\end'), link('^end')]);
  });

  it('finds shared prefixes and terms nested inside a longer name', () => {
    const terms = [term('React'), term('React Native'), term('Native')];
    expect(glossaryTermsIn('React Native', terms)).toEqual([
      link('React'),
      link('React Native'),
      link('Native'),
    ]);
  });

  it('limits by first occurrence, retaining ties and unlimited/negative slice behavior', () => {
    const terms = [
      term('Native'),
      term('React Native'),
      term('React'),
      term('Expo'),
    ];
    const text = 'React Native then Expo then Native';
    const ordered = [
      link('React Native'),
      link('React'),
      link('Native'),
      link('Expo'),
    ];
    expect(glossaryTermsIn(text, terms, 1)).toEqual([link('React Native')]);
    expect(glossaryTermsIn(text, terms, 2.8)).toEqual([
      link('React Native'),
      link('React'),
    ]);
    expect(glossaryTermsIn(text, terms, Infinity)).toEqual(ordered);
    expect(glossaryTermsIn(text, terms, -1)).toEqual([
      link('React Native'),
      link('React'),
      link('Native'),
    ]);
  });
});
