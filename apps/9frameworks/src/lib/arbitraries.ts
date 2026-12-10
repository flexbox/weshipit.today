// Shared fast-check arbitraries for the 9frameworks property tests.
import fc from 'fast-check';

import { FRAMEWORKS } from '../data/catalog';

export const catalogId = fc.constantFrom(...FRAMEWORKS.map((f) => f.id));

// Strings that stress the URL format: reserved separators, whitespace runs,
// astral characters, and names long enough to hit the length caps.
export const trickyText = fc.oneof(
  fc.string(),
  fc.string({ unit: 'binary' }),
  fc
    .array(
      fc.constantFrom(
        'a',
        'B',
        ' ',
        '\t',
        ',',
        '@',
        '~',
        '_',
        '😀',
        'é',
        '%',
        '&',
        '+',
      ),
      {
        maxLength: 50,
      },
    )
    .map((chars) => chars.join('')),
);

export const customToken = trickyText.map((name) => `~${name}`);

export const year = fc.oneof(
  fc.integer({ max: 2100, min: 1970 }),
  fc.integer({ max: 2200, min: 1900 }),
);

export const slotToken = fc.oneof(
  fc.constant('_'),
  fc.constant(''),
  catalogId,
  customToken,
  fc.tuple(catalogId, year).map(([id, y]) => `${id}@${y}`),
  fc.tuple(customToken, year).map(([id, y]) => `${id}@${y}`),
  trickyText,
);

export const slotsParam = fc
  .array(slotToken, { maxLength: 12 })
  .map((tokens) => tokens.join(','));
