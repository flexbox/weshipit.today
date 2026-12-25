import { cleanup, render } from '@testing-library/react';
import fc from 'fast-check';

import { RecordProps } from './record-types';
import { ToolCard } from './tool-card';
import { ToolList } from './tool-list';

// react-markdown is ESM-only and Jest runs CommonJS. The real one wraps
// text in a <p>, which is what broke the card: keep that here.
jest.mock('react-markdown', () => ({
  __esModule: true,
  default: ({ children }: { children: string }) => <p>{children}</p>,
}));

const airtableIdArb = fc.stringMatching(/^rec[A-Za-z0-9]{14}$/);

const recordArb: fc.Arbitrary<RecordProps> = fc.record(
  {
    description: fc.string({ maxLength: 300 }),
    id: airtableIdArb,
    name: fc.stringMatching(/^[A-Za-z][A-Za-z0-9 ]{0,20}$/),
    pricing: fc.array(fc.constantFrom('Free', 'Freemium', 'Paid'), {
      maxLength: 2,
    }),
    slug: fc.stringMatching(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    type: fc.uniqueArray(fc.constantFrom('Analytics', 'Backend', 'UI'), {
      maxLength: 3,
    }),
    website_url: fc.webUrl(),
  },
  { requiredKeys: ['id', 'name', 'slug', 'type', 'website_url'] },
);

// What the browser does not allow inside a paragraph: it closes the <p>
// early, and the page React hydrates no longer matches the server HTML.
const BLOCKS_IN_PARAGRAPH = 'p p, p div, p ul, p ol, p h1, p h2, p h3, p h4';

describe('tool cards keep their markup valid', () => {
  let errors: jest.SpyInstance;

  beforeEach(() => {
    errors = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    errors.mockRestore();
    cleanup();
  });

  it('5196fc5c: no paragraph holds another block, whatever the record', () => {
    fc.assert(
      fc.property(recordArb, (record) => {
        errors.mockClear();
        const { container, unmount } = render(<ToolCard {...record} />);
        const nested = container.querySelectorAll(BLOCKS_IN_PARAGRAPH).length;
        unmount();
        expect(nested).toBe(0);
        // React says so too, with "<p> cannot be a descendant of <p>".
        expect(errors).not.toHaveBeenCalled();
      }),
      {
        // The bug: any card with a description and a price.
        examples: [
          [
            {
              description: 'Collect, clean and control customer data.',
              id: 'recSeGmEnT0000001',
              name: 'Segment',
              pricing: ['Freemium'],
              slug: 'segment',
              type: ['Analytics'],
              website_url: 'https://segment.com/',
            },
          ],
        ],
        numRuns: 40,
      },
    );
  });

  it('b8ca5159: a list of records with distinct ids renders without a React key warning', () => {
    fc.assert(
      fc.property(
        fc.uniqueArray(recordArb, {
          maxLength: 6,
          minLength: 2,
          selector: (record) => record.id,
        }),
        (records) => {
          errors.mockClear();
          const { container, unmount } = render(<ToolList records={records} />);
          const cards = container.querySelectorAll('a').length;
          unmount();
          expect(cards).toBe(records.length);
          expect(errors).not.toHaveBeenCalled();
        },
      ),
      { numRuns: 25 },
    );
  });
});
