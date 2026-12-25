import { cleanup, render } from '@testing-library/react';
import fc from 'fast-check';

import Faq, { FaqProps } from './faq';

const textArb = fc.stringMatching(/^[A-Za-z][A-Za-z0-9 ,.']{0,60}\?$/);

const faqsArb: fc.Arbitrary<FaqProps[]> = fc
  .array(fc.record({ answer: textArb, question: textArb }), { maxLength: 6 })
  .map((faqs) => faqs.map((faq, index) => ({ ...faq, id: `faq-${index}` })));

describe('2269ee81: FAQ answers stay in the page and headings stay valid', () => {
  afterEach(cleanup);

  it('2269ee81: every answer is in the DOM, only the first one shown, and no heading sits inside a button', () => {
    fc.assert(
      fc.property(
        faqsArb,
        fc.constantFrom(undefined, '', 'Questions fréquentes'),
        (faqs, title) => {
          const { container, unmount } = render(
            <Faq faqs={faqs} title={title} />,
          );
          const answers = [...container.querySelectorAll('p')];
          const texts = answers.map((p) => p.textContent);
          const shown = answers.map((p) => p.closest('[hidden]') === null);
          const headingsInButtons = container.querySelectorAll(
            'button h1, button h2, button h3, button h4',
          ).length;
          const questions = [...container.querySelectorAll('h3 > button')].map(
            (button) => button.textContent,
          );
          const titles = container.querySelectorAll('h2').length;
          unmount();

          // Closed answers are what Google reads against the FAQPage data.
          expect(texts).toEqual(faqs.map((faq) => faq.answer));
          expect(shown).toEqual(faqs.map((_, index) => index === 0));
          expect(headingsInButtons).toBe(0);
          expect(questions).toEqual(faqs.map((faq) => faq.question));
          // A page with its own heading passes title="": no empty h2.
          expect(titles).toBe(title === '' ? 0 : 1);
        },
      ),
      { numRuns: 25 },
    );
  });
});
