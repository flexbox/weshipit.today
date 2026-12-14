/** @jest-environment node */
import { bearerMatches } from './token';

describe('bearerMatches', () => {
  it('accepts the right token', () => {
    expect(bearerMatches('Bearer s3cret-token', 's3cret-token')).toBe(true);
    expect(bearerMatches('bearer   s3cret-token ', 's3cret-token')).toBe(true);
    expect(bearerMatches(['Bearer s3cret-token'], 's3cret-token')).toBe(true);
  });

  it.each([
    ['a wrong token', 'Bearer nope'],
    ['a token that only starts right', 'Bearer s3cret'],
    ['a longer token', 'Bearer s3cret-token-and-more'],
    ['no scheme', 's3cret-token'],
    ['another scheme', 'Basic s3cret-token'],
    ['an empty header', ''],
    ['no header', undefined],
  ])('refuses %s', (_label, header) => {
    expect(bearerMatches(header, 's3cret-token')).toBe(false);
  });

  it('refuses everything while no secret is configured', () => {
    expect(bearerMatches('Bearer ', undefined)).toBe(false);
    expect(bearerMatches('Bearer undefined', undefined)).toBe(false);
    expect(bearerMatches('Bearer anything', '')).toBe(false);
  });
});
