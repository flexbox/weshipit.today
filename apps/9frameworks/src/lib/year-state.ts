import { MAX_TITLE_LENGTH, resolvePick, sanitizeTitle } from './grid-state';

// "Framework of the year": one pick per year, from the year you started
// coding to today. Picks may repeat — React can win five years in a row.

export const MIN_START_YEAR = 1975;
export const MAX_YEARS = 60;
export { MAX_TITLE_LENGTH };

/** Catalog id, `~Name` for a custom entry, or null for a year left blank. */
export type YearPick = string | null;

export interface YearsState {
  /** One entry per year, `picks[0]` is `start`. */
  start: number;
  title: string;
  picks: YearPick[];
}

const EMPTY_TOKEN = '_';

export function currentYear(): number {
  return new Date().getFullYear();
}

export function defaultStart(end = currentYear()): number {
  return end - 9;
}

export function isValidStart(year: number, end = currentYear()): boolean {
  return Number.isInteger(year) && year >= MIN_START_YEAR && year <= end;
}

export function yearOf(state: YearsState, index: number): number {
  return state.start + index;
}

export function lastYear(state: YearsState): number {
  return state.start + state.picks.length - 1;
}

function decodeToken(token: string): YearPick {
  if (!token || token === EMPTY_TOKEN) return null;
  const resolved = resolvePick({ id: token });
  return resolved ? resolved.framework.id : null;
}

export function encodePicks(picks: YearPick[]): string {
  return picks.map((pick) => pick ?? EMPTY_TOKEN).join(',');
}

export function decodePicks(value: string, length: number): YearPick[] {
  const tokens = value.split(',').slice(0, length);
  return Array.from({ length }, (_, index) => decodeToken(tokens[index] ?? ''));
}

/**
 * Moves the grid to `start`…`end`, keeping every pick whose year is still in
 * range. Used when the start year changes and when an older grid is remixed
 * in a later year.
 */
export function resize(
  state: YearsState,
  start: number,
  end = currentYear(),
): YearsState {
  const length = Math.max(1, Math.min(MAX_YEARS, end - start + 1));
  const picks = Array.from({ length }, (_, index) => {
    const from = start + index - state.start;
    return from >= 0 && from < state.picks.length ? state.picks[from] : null;
  });
  return { ...state, picks, start };
}

export function toYearsParams(state: YearsState): string {
  const params = [
    `s=${state.start}`,
    `p=${encodeURIComponent(encodePicks(state.picks)).replace(/%2C/g, ',')}`,
  ];
  const title = sanitizeTitle(state.title);
  if (title) params.push(`n=${encodeURIComponent(title)}`);
  return params.join('&');
}

/**
 * Shared grids keep the span they were made with: the number of picks in the
 * URL decides the last year, so a 2026 grid still ends in 2026 when viewed
 * later. Without picks, the grid runs from the start year to today.
 */
export function fromYearsParams(
  params: Record<string, string | string[] | undefined>,
  end = currentYear(),
): YearsState {
  const first = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] : value;
  const rawStart = Number(first(params.s));
  const start = isValidStart(rawStart, end) ? rawStart : defaultStart(end);
  const rawPicks = first(params.p);
  const length = rawPicks
    ? Math.min(rawPicks.split(',').length, MAX_YEARS)
    : Math.min(end - start + 1, MAX_YEARS);
  return {
    picks: rawPicks
      ? decodePicks(rawPicks, length)
      : Array.from({ length }, () => null),
    start,
    title: sanitizeTitle(first(params.n)),
  };
}

export function countPicked(picks: YearPick[]): number {
  return picks.filter(Boolean).length;
}

export function yearsHeading(state: YearsState): string {
  const range = `(${state.start}–${lastYear(state)})`;
  const title = state.title.trim();
  if (!title) return `My framework of the year ${range}`;
  const possessive = /s$/i.test(title) ? `${title}'` : `${title}'s`;
  return `${possessive} framework of the year ${range}`;
}
