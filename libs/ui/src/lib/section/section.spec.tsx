import { render } from '@testing-library/react';

import Section from './section';

describe('Section', () => {
  it('renders a divided section with its id by default', () => {
    const { container } = render(<Section id="prix">Content</Section>);
    const section = container.querySelector('section#prix');
    expect(section).toBeTruthy();
    expect(section?.className).toContain('border-t');
    expect(section?.className).toContain('py-24');
  });

  it('adds the card fill when tinted', () => {
    const { container } = render(<Section variant="tinted" />);
    const { className } = container.querySelector('section') as HTMLElement;
    expect(className).toContain('border-t');
    expect(className).toContain('bg-card');
  });

  it('draws the blueprint grid', () => {
    const { container } = render(<Section variant="grid" />);
    const { className } = container.querySelector('section') as HTMLElement;
    expect(className).toContain('bg-[size:2rem_2rem]');
  });

  it('lets className override the spacing', () => {
    const { container } = render(<Section className="py-10" />);
    const section = container.querySelector('section');
    expect(section?.className).toContain('py-10');
    expect(section?.className).not.toContain('py-24');
  });
});
