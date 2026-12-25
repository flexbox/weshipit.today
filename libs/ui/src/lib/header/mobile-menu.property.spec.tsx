import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import fc from 'fast-check';

import MobileMenu from './mobile-menu';

// Links inside the page (#pricing): the menu must close by itself, since
// the browser does not load a new page that would remove it.
const linkArb = fc.record({
  href: fc.stringMatching(/^#[a-z]{1,10}$/),
  name: fc.stringMatching(/^[A-Z][a-z]{2,10}$/),
});

describe('17084a99: the mobile menu closes when one of its links is clicked', () => {
  afterEach(cleanup);

  it('17084a99: every navigation link and the secondary link call onClose', () => {
    fc.assert(
      fc.property(
        fc.uniqueArray(linkArb, {
          maxLength: 5,
          minLength: 1,
          selector: (link) => link.name,
        }),
        fc.boolean(),
        (links, withCallToActionLink) => {
          const [callToActionLink, ...navigation] = links;
          const expected = withCallToActionLink ? links : navigation;
          const closed: string[] = [];
          for (const link of expected) {
            const onClose = jest.fn();
            const { unmount } = render(
              <MobileMenu
                callToActionLink={
                  withCallToActionLink ? callToActionLink : undefined
                }
                navigation={navigation}
                onClose={onClose}
                open
              />,
            );
            fireEvent.click(screen.getByRole('link', { name: link.name }));
            if (onClose.mock.calls.length > 0) closed.push(link.name);
            unmount();
          }
          expect(closed).toEqual(expected.map((link) => link.name));
        },
      ),
      {
        // The bug: tapping "Pricing" scrolled the page behind an open menu.
        examples: [
          [
            [
              { href: '#contact', name: 'Contact' },
              { href: '#services', name: 'Services' },
              { href: '#pricing', name: 'Pricing' },
            ],
            true,
          ],
        ],
        numRuns: 10,
      },
    );
  });
});
