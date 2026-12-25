import { addMonths, weekOf } from './bet';
import { isDue, parisDayNumber } from './dates';
import { DAY_MS } from './model';

// Exhaustive loops take seconds, and more when every project runs at once:
// the default of 5 s per test and per hook is too tight for them.
jest.setTimeout(60_000);

/**
 * Invariants of the calendar helpers, proved by enumeration over 2015–2035:
 * every hour of those 21 years, both sides of every Paris midnight to the
 * millisecond, and so each of the 42 clock changes of Europe/Paris.
 *
 * The oracle is written from the rule itself, without `Intl`: Paris is on
 * UTC+2 from the last Sunday of March at 01:00 UTC to the last Sunday of
 * October at 01:00 UTC, and on UTC+1 the rest of the year (EU directive
 * 2000/84/EC, in force for the whole range).
 */

const HOUR = 60 * 60 * 1000;
const FROM = Date.UTC(2015, 0, 1);
const TO = Date.UTC(2036, 0, 1);

/** 01:00 UTC on the last Sunday of a month. */
function lastSunday(year: number, month: number): number {
  const lastDay = new Date(Date.UTC(year, month + 1, 0));
  return Date.UTC(year, month, lastDay.getUTCDate() - lastDay.getUTCDay(), 1);
}

function parisOffset(ms: number): number {
  const year = new Date(ms).getUTCFullYear();
  return ms >= lastSunday(year, 2) && ms < lastSunday(year, 9)
    ? 2 * HOUR
    : HOUR;
}

/** Days since 1970-01-01 of the Paris calendar day, from the rule. */
const expectedDay = (ms: number) => Math.floor((ms + parisOffset(ms)) / DAY_MS);

/** Every hour of the range, then both sides of every Paris midnight. */
function* moments(): Generator<number> {
  for (let ms = FROM; ms < TO; ms += HOUR) yield ms;
  for (let day = FROM; day < TO; day += DAY_MS) {
    for (const offset of [HOUR, 2 * HOUR]) {
      // Midnight in Paris is 23:00 or 22:00 UTC the day before.
      yield day - offset - 1;
      yield day - offset;
    }
  }
}

describe('parisDayNumber, every hour and every midnight of 2015–2035', () => {
  it('is the Paris calendar day, across all 42 clock changes', () => {
    let checked = 0;
    for (const ms of moments()) {
      if (parisDayNumber(new Date(ms)) !== expectedDay(ms)) {
        throw new Error(`wrong day for ${new Date(ms).toISOString()}`);
      }
      checked += 1;
    }
    expect(checked).toBe((TO - FROM) / HOUR + ((TO - FROM) / DAY_MS) * 4);
  });

  it('never goes back in time, and moves one day at a time', () => {
    let previous = parisDayNumber(new Date(FROM));
    for (let ms = FROM + HOUR; ms < TO; ms += HOUR) {
      const day = parisDayNumber(new Date(ms));
      if (day !== previous && day !== previous + 1) {
        throw new Error(`jump at ${new Date(ms).toISOString()}`);
      }
      previous = day;
    }
  });

  it('changes at midnight in Paris, to the millisecond, on the two clock-change days too', () => {
    for (const year of [2026, 2027]) {
      for (const month of [2, 9]) {
        const change = lastSunday(year, month);
        const sunday = Math.floor(change / DAY_MS) * DAY_MS;
        // The day starts on the old offset and ends on the new one.
        const before = month === 2 ? HOUR : 2 * HOUR;
        const after = month === 2 ? 2 * HOUR : HOUR;
        const start = sunday - before;
        const end = sunday + DAY_MS - after;
        expect(parisDayNumber(new Date(start - 1))).toBe(sunday / DAY_MS - 1);
        expect(parisDayNumber(new Date(start))).toBe(sunday / DAY_MS);
        expect(parisDayNumber(new Date(end - 1))).toBe(sunday / DAY_MS);
        expect(parisDayNumber(new Date(end))).toBe(sunday / DAY_MS + 1);
        // 23 hours in March, 25 in October.
        expect((end - start) / HOUR).toBe(month === 2 ? 23 : 25);
      }
    }
  });
});

describe('a reminder date, every day of 2015–2035', () => {
  // sync.ts turns `remind_at` (a day) into 08:00 UTC of that day.
  const dueMoment = (day: string) => new Date(`${day}T08:00:00Z`);

  it('falls on the same day in Paris, so it is due from that morning and not the evening before', () => {
    for (let ms = FROM; ms < TO; ms += DAY_MS) {
      const day = new Date(ms).toISOString().slice(0, 10);
      const dayNumber = ms / DAY_MS;
      const due = dueMoment(day);
      if (parisDayNumber(due) !== dayNumber) throw new Error(day);
      // Not due at 23:59 Paris the day before, due at 00:00 Paris that day.
      const midnight = ms - parisOffset(ms - 2 * HOUR);
      if (
        isDue(due, new Date(midnight - 1)) ||
        !isDue(due, new Date(midnight))
      ) {
        throw new Error(`due at the wrong moment: ${day}`);
      }
    }
  });
});

describe('weekOf, every hour of 2015–2035', () => {
  it('is the Monday of the Paris week the moment falls in', () => {
    for (let ms = FROM; ms < TO; ms += HOUR) {
      const day = expectedDay(ms);
      const monday = weekOf(new Date(ms));
      // 1970-01-05, day 4, was a Monday.
      if ((monday - 4) % 7 !== 0 || monday > day || day - monday > 6) {
        throw new Error(`not its Monday: ${new Date(ms).toISOString()}`);
      }
      if (new Date(monday * DAY_MS).getUTCDay() !== 1) {
        throw new Error(`not a Monday: ${new Date(ms).toISOString()}`);
      }
    }
  });

  it('puts Monday 00:00 Paris in the new week and Sunday 23:59:59.999 in the old one', () => {
    for (let ms = FROM; ms < TO; ms += DAY_MS) {
      if (new Date(ms).getUTCDay() !== 1) continue;
      const midnight = ms - parisOffset(ms - 2 * HOUR);
      const week = ms / DAY_MS;
      if (
        weekOf(new Date(midnight)) !== week ||
        weekOf(new Date(midnight - 1)) !== week - 7
      ) {
        throw new Error(new Date(ms).toISOString());
      }
    }
  });
});

describe('addMonths, every day of 2015–2035 and 1 to 12 months', () => {
  const daysIn = (year: number, month: number) =>
    new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

  it('lands in the month asked, on the same day or the last one of a shorter month, at the same time', () => {
    for (let ms = FROM; ms < TO; ms += DAY_MS) {
      const date = new Date(ms + 13 * HOUR + 37 * 60_000 + 59_123);
      for (let months = 1; months <= 12; months += 1) {
        const result = addMonths(date, months);
        const index = date.getUTCMonth() + months;
        const year = date.getUTCFullYear() + Math.floor(index / 12);
        const month = index % 12;
        const day = Math.min(date.getUTCDate(), daysIn(year, month));
        const expected = Date.UTC(year, month, day, 13, 37, 59, 123);
        if (result.getTime() !== expected) {
          throw new Error(`${date.toISOString()} + ${months}`);
        }
      }
    }
  });

  it('keeps the order of two dates and never mutates its argument', () => {
    for (const months of [3, 6]) {
      let previous = Number.NEGATIVE_INFINITY;
      for (let ms = FROM; ms < TO; ms += DAY_MS) {
        const date = new Date(ms);
        const result = addMonths(date, months).getTime();
        if (result < previous || date.getTime() !== ms) {
          throw new Error(new Date(ms).toISOString());
        }
        previous = result;
      }
    }
  });
});
