import { render, screen } from '@testing-library/react';

import { SectionHeader } from './section-header';

describe('SectionHeader', () => {
  it('renders the title as an h2 by default', () => {
    render(
      <SectionHeader>
        <SectionHeader.Eyebrow>Tarif</SectionHeader.Eyebrow>
        <SectionHeader.Title>Un prix fixe</SectionHeader.Title>
      </SectionHeader>,
    );
    expect(
      screen.getByRole('heading', { level: 2, name: 'Un prix fixe' }),
    ).toBeTruthy();
    expect(screen.getByText('Tarif')).toBeTruthy();
  });

  it('centres through the root and lets the lead follow', () => {
    const { container } = render(
      <SectionHeader>
        <SectionHeader.Lead>Lead</SectionHeader.Lead>
      </SectionHeader>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.dataset['align']).toBe('center');
    expect(root.className).toContain('data-[align=center]:text-center');
    expect(screen.getByText('Lead').className).toContain(
      'group-data-[align=center]/section-header:mx-auto',
    );
  });

  it('keeps the left variant flush left', () => {
    const { container } = render(
      <SectionHeader align="left">
        <SectionHeader.Title as="h3">Title</SectionHeader.Title>
      </SectionHeader>,
    );
    expect((container.firstElementChild as HTMLElement).dataset['align']).toBe(
      'left',
    );
    expect(screen.getByRole('heading', { level: 3 })).toBeTruthy();
  });
});
