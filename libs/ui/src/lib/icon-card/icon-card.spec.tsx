import { MapPinIcon } from '@heroicons/react/24/outline';
import { render, screen } from '@testing-library/react';

import { IconCard, IconCardGrid } from './icon-card';

describe('IconCard', () => {
  it('renders the title as an h3 with its text', () => {
    render(
      <IconCard icon={MapPinIcon} title="La fiche">
        Sur place.
      </IconCard>,
    );
    expect(
      screen.getByRole('heading', { level: 3, name: 'La fiche' }),
    ).toBeTruthy();
    expect(screen.getByText('Sur place.')).toBeTruthy();
  });

  it('accepts another heading level', () => {
    render(
      <IconCard icon={MapPinIcon} title="La fiche" titleAs="h4">
        Text
      </IconCard>,
    );
    expect(screen.getByRole('heading', { level: 4 })).toBeTruthy();
  });

  it('lays cards out in a responsive grid', () => {
    const { container } = render(
      <IconCardGrid>
        <span>a</span>
      </IconCardGrid>,
    );
    expect((container.firstElementChild as HTMLElement).className).toContain(
      'lg:grid-cols-3',
    );
  });
});
