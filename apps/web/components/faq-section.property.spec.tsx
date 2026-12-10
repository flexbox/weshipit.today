import fc from 'fast-check';
// The UI barrel pulls ESM-only react-markdown; the schema needs none of it.
jest.mock('@weshipit/ui', () => ({ Faq: () => null }));

// eslint-disable-next-line import/first
import { faqPageSchema, faqs } from './faq-section';

const item = fc.record({
  answer: fc.string({ maxLength: 200 }),
  id: fc.uuid(),
  question: fc.string({ maxLength: 120 }),
});

describe('faqPageSchema (02faa291)', () => {
  it('02faa291: one Question per item, in order, each with an {@type: Answer, text} acceptedAnswer', () => {
    fc.assert(
      fc.property(fc.array(item, { maxLength: 20 }), (items) => {
        const schema = faqPageSchema(items);
        expect(schema['@type']).toBe('FAQPage');
        expect(schema.mainEntity).toHaveLength(items.length);
        schema.mainEntity.forEach((entry, i) => {
          expect(entry['@type']).toBe('Question');
          expect(entry.name).toBe(items[i].question);
          expect(entry.acceptedAnswer).toEqual({
            '@type': 'Answer',
            text: items[i].answer,
          });
        });
      }),
      {
        examples: [
          // The bug: acceptedAnswer was the raw HTML string itself.
          [
            [
              {
                answer: '<p>Yes, <strong>cancel anytime</strong>.</p>',
                id: 'faq-1',
                question: 'Can I cancel?',
              },
            ],
          ],
        ],
      },
    );
  });

  // Proof: JSON.stringify of plain strings and objects always round-trips;
  // the schema holds nothing else (no undefined, functions or dates).
  it('survives the JSON-LD serialization unchanged', () => {
    fc.assert(
      fc.property(fc.array(item, { maxLength: 10 }), (items) => {
        const schema = faqPageSchema(items);
        expect(JSON.parse(JSON.stringify(schema))).toEqual(schema);
      }),
    );
  });

  // Exhaustive over the site's FAQ: Google ignores Question entries with an
  // empty name or answer, and 83842a9c removed HTML from the answers.
  it('the site FAQ has non-empty plain-text questions and answers', () => {
    for (const entry of faqPageSchema(faqs).mainEntity) {
      expect(entry.name.trim()).not.toBe('');
      expect(entry.acceptedAnswer.text.trim()).not.toBe('');
      expect(entry.acceptedAnswer.text).not.toMatch(/<\/?[a-z][^>]*>/i);
    }
    expect(new Set(faqs.map((f) => f.id)).size).toBe(faqs.length);
  });
});
