import { DAY_MS } from './model';

const parisDate = new Intl.DateTimeFormat('en-CA', {
  day: '2-digit',
  month: '2-digit',
  timeZone: 'Europe/Paris',
  year: 'numeric',
});

/**
 * The Paris calendar day a moment falls on, as a number of days since
 * 1970-01-01. Two moments on the same Paris day give the same number, so
 * "due today" doesn't depend on the hour.
 */
export function parisDayNumber(moment: Date): number {
  const [year, month, day] = parisDate.format(moment).split('-').map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / DAY_MS);
}

/** Due today or earlier, on the Paris calendar. */
export function isDue(dueAt: Date, now: Date): boolean {
  return parisDayNumber(dueAt) <= parisDayNumber(now);
}
