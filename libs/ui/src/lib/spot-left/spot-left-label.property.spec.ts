import fc from 'fast-check';

import { nextMonthName, spotLeftLabel } from './spot-left-label';

// Independent oracles: plain month tables, not Intl, so the test does not
// restate the implementation.
const EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const FR = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
];

const dateArb = fc.date({
  min: new Date(1971, 0, 1),
  max: new Date(2100, 11, 31, 23, 59, 59),
  noInvalidDate: true,
});

// Days 29 to 31 of any month that has them: where setMonth(+1) overflows.
const endOfMonthArb = fc
  .tuple(
    fc.integer({ min: 1971, max: 2100 }),
    fc.integer({ min: 0, max: 11 }),
    fc.integer({ min: 29, max: 31 }),
  )
  .filter(
    ([y, m, d]) => new Date(y, m, d).getMonth() === m, // the day exists
  )
  .map(([y, m, d]) => new Date(y, m, d, 12));

const langArb = fc.constantFrom<'en' | 'fr'>('en', 'fr');
const table = { en: EN, fr: FR };

describe('1981eeaf: SpotLeft month and plural', () => {
  // The original bug: "{n} spot left in May", a static month, no plural.
  it('1981eeaf: nextMonthName is the month after the date month, Dec -> Jan', () => {
    fc.assert(
      fc.property(dateArb, langArb, (date, lang) => {
        expect(nextMonthName(lang, date)).toBe(
          table[lang][(date.getMonth() + 1) % 12],
        );
      }),
      {
        examples: [
          [new Date(2025, 5, 7), 'en'], // the fix day: June -> July, not May
          [new Date(2025, 11, 15), 'en'], // Dec -> Jan
          [new Date(2025, 0, 31), 'en'], // Jan 31: setMonth(+1) gave March
        ],
      },
    );
  });

  it('1981eeaf: nextMonthName never skips a month on the 29th to 31st', () => {
    fc.assert(
      fc.property(endOfMonthArb, langArb, (date, lang) => {
        expect(nextMonthName(lang, date)).toBe(
          table[lang][(date.getMonth() + 1) % 12],
        );
      }),
      { examples: [[new Date(2026, 2, 31, 12), 'en']] },
    );
  });

  it('1981eeaf: the label is plural iff spotsLeft > 1 and <= 0 is fully booked', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -5, max: 50 }),
        fc.constantFrom(...EN),
        (spotsLeft, month) => {
          const en = spotLeftLabel(spotsLeft, month, 'en');
          const fr = spotLeftLabel(spotsLeft, month, 'fr');
          if (spotsLeft <= 0) {
            expect(en).toBe(`Fully booked for ${month}`);
            expect(fr).toBe(`Complet pour ${month}`);
            return;
          }
          const plural = spotsLeft > 1;
          expect(en).toBe(
            `${spotsLeft} ${plural ? 'spots' : 'spot'} left in ${month} ✨`,
          );
          expect(
            fr.startsWith(`${spotsLeft} ${plural ? 'places ' : 'place '}`),
          ).toBe(true);
          expect(fr.includes(plural ? 'disponibles' : 'disponible ')).toBe(
            true,
          );
          expect(fr.endsWith(` en ${month} ✨`)).toBe(true);
        },
      ),
      {
        examples: [
          [2, 'July'],
          [1, 'July'],
          [0, 'July'],
        ],
      },
    );
  });

  // Proof: the label depends on spotsLeft only through the three cases
  // `<= 0`, `=== 1` (integer in (0,1]) and `> 1`, and inserts monthName
  // verbatim exactly once at the end, so for any month string the label
  // contains it. Checked here for arbitrary month strings.
  it('the label always contains the month verbatim', () => {
    fc.assert(
      fc.property(fc.integer(), fc.string(), langArb, (n, month, lang) => {
        expect(spotLeftLabel(n, month, lang)).toContain(month);
      }),
    );
  });
});
