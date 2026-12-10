import fc from 'fast-check';
import { type CsvCell, toCsv } from './csv';

/** A strict RFC 4180 reader, written for the test. */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && cell === '') quoted = true;
    else if (c === ',') {
      row.push(cell);
      cell = '';
    } else if (c === '\r' && text[i + 1] === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i += 1;
    } else cell += c;
  }
  row.push(cell);
  rows.push(row);
  return rows;
}

const FORMULA = /^[=+\-@\t\r]/;
const cell: fc.Arbitrary<CsvCell> = fc.oneof(
  fc.string({ maxLength: 12 }),
  fc.constantFrom(
    '=1+1',
    '+cmd',
    '-2',
    '@SUM(A1)',
    '\t=x',
    'a,b',
    'say "hi"',
    'line\r\nbreak',
    '\n',
  ),
  fc.integer(),
  fc.boolean(),
  fc.constant(null),
  fc.constant(undefined),
);

/** What a spreadsheet should show for a cell. */
const shown = (c: CsvCell) =>
  c === null || c === undefined
    ? ''
    : typeof c === 'string' && FORMULA.test(c)
      ? `'${c}`
      : String(c);

describe('toCsv', () => {
  // Proof: every cell containing '"', ',', CR or LF is quoted with '"'
  // doubled, which is exactly what RFC 4180 readers undo; other cells are
  // written as they are. Rows are joined with CRLF, never found unquoted
  // inside a cell. So parsing gives back each displayed cell, row by row.
  it('round-trips through an RFC 4180 reader, with formula cells neutralised', () => {
    fc.assert(
      fc.property(
        fc
          .integer({ max: 5, min: 1 })
          .chain((width) =>
            fc.tuple(
              fc.array(fc.string({ maxLength: 8 }), {
                maxLength: width,
                minLength: width,
              }),
              fc.array(fc.array(cell, { maxLength: width, minLength: width }), {
                maxLength: 6,
              }),
            ),
          ),
        ([headers, rows]) => {
          const parsed = parseCsv(toCsv(headers, rows));
          expect(parsed).toEqual([
            headers.map(shown),
            ...rows.map((r) => r.map(shown)),
          ]);
        },
      ),
      {
        examples: [[[['name'], [['=HYPERLINK("http://x")'], ['a,"b"\r\nc']]]]],
      },
    );
  });

  // Proof: a string cell matching FORMULA_START gets a leading "'", and
  // quoting only adds a leading '"'; so no visitor string reaches a
  // spreadsheet starting with = + - @ tab or CR.
  it('no string cell starts with a formula character once read back', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.array(fc.string({ maxLength: 10 }), {
            maxLength: 3,
            minLength: 1,
          }),
          { maxLength: 5 },
        ),
        (rows) => {
          const width = rows[0]?.length ?? 1;
          const fixed = rows.map((r) =>
            Array.from({ length: width }, (_, i) => r[i] ?? ''),
          );
          for (const row of parseCsv(
            toCsv(Array(width).fill('h'), fixed),
          ).slice(1))
            for (const value of row) expect(value).not.toMatch(FORMULA);
        },
      ),
    );
  });
});
