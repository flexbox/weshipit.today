import { conversionForUrl, sectionForUrl } from './analytics';

describe('sectionForUrl', () => {
  const page = 'https://weshipit.today/?utm_source=x';

  it('returns the section id for an anchor on the current page', () => {
    expect(sectionForUrl('https://weshipit.today/#pricing', page)).toBe(
      'pricing',
    );
    expect(sectionForUrl('#faq', page)).toBe('faq');
  });

  it('ignores anchors on other pages or sites', () => {
    expect(sectionForUrl('https://weshipit.today/about#team', page)).toBeNull();
    expect(sectionForUrl('https://davidl.fr/#pricing', page)).toBeNull();
  });

  it('ignores links without a section', () => {
    expect(sectionForUrl('https://weshipit.today/', page)).toBeNull();
    expect(sectionForUrl('https://weshipit.today/#', page)).toBeNull();
  });
});

describe('conversionForUrl', () => {
  it('maps cal.com links to a booked call with the calendar slug', () => {
    expect(conversionForUrl('https://cal.com/davidl/coaching')).toEqual({
      event: 'book_call_clicked',
      properties: { calendar: 'coaching' },
    });
  });

  it('maps Stripe payment links to a checkout', () => {
    expect(
      conversionForUrl('https://buy.stripe.com/5kA03G1sz8wu8GkfZ6'),
    ).toEqual({
      event: 'checkout_clicked',
      properties: { product: 'stripe_5kA03G1sz8wu8GkfZ6' },
    });
  });

  it('maps Gumroad links, with or without a creator subdomain', () => {
    expect(
      conversionForUrl('https://flexbox.gumroad.com/l/expo-checklist'),
    ).toEqual({
      event: 'checkout_clicked',
      properties: { product: 'gumroad_expo-checklist' },
    });
    expect(conversionForUrl('https://gumroad.com/l/road-react-native')).toEqual(
      {
        event: 'checkout_clicked',
        properties: { product: 'gumroad_road-react-native' },
      },
    );
  });

  it('ignores every other link', () => {
    expect(conversionForUrl('https://weshipit.today/pricing')).toBeNull();
    expect(conversionForUrl('https://github.com/flexbox')).toBeNull();
    expect(conversionForUrl('not a url')).toBeNull();
  });
});
