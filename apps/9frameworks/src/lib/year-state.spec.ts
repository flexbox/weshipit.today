import {
  decodePicks,
  encodePicks,
  fromYearsParams,
  resize,
  toYearsParams,
  yearsHeading,
} from './year-state';

describe('year-state', () => {
  it('round-trips picks, repeats, custom names and blank years', () => {
    const picks = ['jquery', null, 'react', 'react', '~Legend State', null];

    expect(decodePicks(encodePicks(picks), picks.length)).toEqual(picks);
  });

  it('drops unknown ids instead of failing', () => {
    expect(decodePicks('react,not-a-framework,~', 3)).toEqual([
      'react',
      null,
      null,
    ]);
  });

  it('runs from the start year to today when there are no picks', () => {
    const state = fromYearsParams({ s: '2020' }, 2026);

    expect(state.start).toBe(2020);
    expect(state.picks).toHaveLength(7);
  });

  it('keeps the span of a shared grid when viewed in a later year', () => {
    const query = toYearsParams({
      picks: ['rails', 'react', null],
      start: 2024,
      title: 'David & co',
    });
    const params = Object.fromEntries(new URLSearchParams(query));
    const state = fromYearsParams(params, 2030);

    expect(state).toEqual({
      picks: ['rails', 'react', null],
      start: 2024,
      title: 'David & co',
    });
    expect(yearsHeading(state)).toBe(
      "David & co's framework of the year (2024–2026)",
    );
  });

  it('falls back to a ten-year grid on an invalid start year', () => {
    const state = fromYearsParams({ s: '1066' }, 2026);

    expect(state.start).toBe(2017);
    expect(state.picks).toHaveLength(10);
  });

  it('keeps picks by year when the start year moves', () => {
    const state = { picks: ['rails', 'react', 'expo'], start: 2024, title: '' };

    expect(resize(state, 2025, 2026).picks).toEqual(['react', 'expo']);
    expect(resize(state, 2022, 2027).picks).toEqual([
      null,
      null,
      'rails',
      'react',
      'expo',
      null,
    ]);
  });
});
