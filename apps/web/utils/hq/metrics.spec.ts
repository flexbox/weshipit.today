import {
  COUNT_PATTERNS,
  findCount,
  parseCompactCount,
  parseManualCount,
} from './metrics';

describe('parseCompactCount', () => {
  it.each([
    ['1.13K', 1130],
    ['20K', 20000],
    ['1,2K', 1200],
    ['3,454', 3454],
    ['1.2M', 1200000],
    ['453', 453],
  ])('%s → %d', (text, expected) => {
    expect(parseCompactCount(text)).toBe(expected);
  });

  it.each(['abc', '.', ',', '...', ''])('rejects %j', (text) => {
    expect(parseCompactCount(text)).toBeNull();
  });
});

describe('findCount', () => {
  // Shapes copied from the real pages (2026-12-01).
  const youtube =
    '"description":"Join 450 subscribers of my newsletter"' +
    '{"metadataParts":[{"text":{"content":"1.13K subscribers"},"accessibilityLabel":"1.13 thousand subscribers"}]}';
  const linkedin = `
    <div class="not-first-middot">
      <span>
        20K followers
      </span>
    </div>
    <div class="base-aside-card__metadata"><div>3K followers</div></div>`;

  it('reads the YouTube header count, not a number in the description', () => {
    expect(findCount(youtube, COUNT_PATTERNS.youtube)).toEqual({
      exact: false,
      ok: true,
      value: 1130,
    });
  });

  it('reads the LinkedIn profile count, not a suggested profile', () => {
    expect(findCount(linkedin, COUNT_PATTERNS.linkedin)).toEqual({
      exact: false,
      ok: true,
      value: 20000,
    });
  });

  it('reads an exact count after a non-breaking space', () => {
    expect(
      findCount('"content":"812 subscribers"', COUNT_PATTERNS.youtube),
    ).toEqual({ exact: true, ok: true, value: 812 });
  });

  it('never turns "... subscribers" into 0', () => {
    expect(
      findCount('"content":"... subscribers"', COUNT_PATTERNS.youtube).ok,
    ).toBe(false);
  });

  it('reports a page without the counter', () => {
    expect(findCount('<html></html>', COUNT_PATTERNS.linkedin).ok).toBe(false);
  });
});

describe('parseManualCount', () => {
  it.each([
    ['20412', 20412],
    ['20 412', 20412],
    ['20 412', 20412],
    ['20.412', 20412],
    ['20,412', 20412],
    ['1 234 567', 1234567],
    [' 453 ', 453],
    ['0', 0],
  ])('%j → %d', (text, expected) => {
    expect(parseManualCount(text)).toBe(expected);
  });

  it.each(['', '   ', '1,5', '1.5', '20K', '20 41', '-3', '99999999999'])(
    'refuses %j',
    (text) => {
      expect(parseManualCount(text)).toBeNull();
    },
  );
});
