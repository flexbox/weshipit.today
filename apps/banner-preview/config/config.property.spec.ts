import { CONFIG } from './config';

// Exhaustive over the static config: each platform field has a hard length
// limit, written as a comment next to it. Counted in code points, which is
// what LinkedIn, Spotify and YouTube count (X counts emoji as 2, checked
// separately).
const length = (text: string) => [...text].length;

describe('profile config limits', () => {
  it.each([
    ['linkedIn.headline', CONFIG.linkedIn.headline, 220],
    ['spotify.showName', CONFIG.spotify.showName, 100],
    ['spotify.creatorName', CONFIG.spotify.creatorName, 80],
    ['spotify.description', CONFIG.spotify.description, 600],
    ['youtube.title', CONFIG.youtube.title, 100],
    ['youtube.description', CONFIG.youtube.description, 1000],
    ['x.description', CONFIG.x.description, 160],
  ])('%s fits in %i characters', (_name, text, max) => {
    expect(length(text)).toBeLessThanOrEqual(max);
  });

  // YouTube counts the 3–30 characters after the '@'.
  it('YouTube handle is @ followed by 3–30 characters', () => {
    expect(CONFIG.youtube.handle).toMatch(/^@[\w.-]{3,30}$/);
  });

  // X weighs every emoji as 2 characters.
  it('X bio fits 160 weighted characters', () => {
    const weighted = [...CONFIG.x.description].reduce(
      (sum, char) =>
        sum +
        (/\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(char)
          ? 2
          : 1),
      0,
    );
    expect(weighted).toBeLessThanOrEqual(160);
  });
});
