import { cleanup, render } from '@testing-library/react';
import fc from 'fast-check';

import { FitCheck } from './fit-check';

const textArb = fc.stringMatching(/^[A-Za-z][A-Za-z0-9 ,.']{0,40}$/);

/** The text a screen reader reads: everything outside aria-hidden. */
function spokenText(node: Element): string {
  const copy = node.cloneNode(true) as Element;
  copy.querySelectorAll('[aria-hidden="true"]').forEach((el) => el.remove());
  return copy.textContent ?? '';
}

describe('e6e71f0c: FitCheck marks are decoration', () => {
  afterEach(cleanup);

  it('e6e71f0c: a screen reader reads each card title without its ✅ or ❌', () => {
    fc.assert(
      fc.property(
        textArb,
        textArb,
        fc.array(textArb, { maxLength: 4 }),
        (yes, no, items) => {
          const { container, unmount } = render(
            <FitCheck>
              <FitCheck.Yes items={items} title={yes} />
              <FitCheck.No items={items} title={no} />
            </FitCheck>,
          );
          const headings = [...container.querySelectorAll('h3')];
          const seen = headings.map((heading) => heading.textContent);
          const spoken = headings.map(spokenText);
          unmount();

          expect(seen).toEqual([`✅ ${yes}`, `❌ ${no}`]);
          expect(spoken).toEqual([yes, no]);
        },
      ),
      { numRuns: 30 },
    );
  });
});
