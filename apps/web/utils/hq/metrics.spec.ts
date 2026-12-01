import { findCount, parseCompactCount } from './metrics';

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

  it('rejects text that is not a count', () => {
    expect(parseCompactCount('abc')).toBeNull();
  });
});

describe('findCount', () => {
  it('reads a rounded YouTube count', () => {
    expect(findCount('"content":"1.13K subscribers"', 'subscribers')).toEqual({
      exact: false,
      ok: true,
      value: 1130,
    });
  });

  it('reads an exact count', () => {
    expect(findCount('<span>812 followers</span>', 'followers')).toEqual({
      exact: true,
      ok: true,
      value: 812,
    });
  });

  it('reports a page without the counter', () => {
    expect(findCount('<html></html>', 'followers').ok).toBe(false);
  });
});
