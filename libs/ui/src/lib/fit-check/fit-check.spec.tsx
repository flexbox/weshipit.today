import { render, screen } from '@testing-library/react';

import { FitCheck } from './fit-check';

describe('FitCheck', () => {
  const view = () =>
    render(
      <FitCheck>
        <FitCheck.Yes title="Oui, fonce" items={['A', 'B']} />
        <FitCheck.No title="Passe ton chemin" items={['C']}>
          Une note
        </FitCheck.No>
      </FitCheck>,
    );

  it('renders both card titles as headings', () => {
    view();
    const headings = screen.getAllByRole('heading', { level: 3 });
    expect(headings.map((h) => h.textContent)).toEqual([
      '✅ Oui, fonce',
      '❌ Passe ton chemin',
    ]);
  });

  it('renders one list item per entry in each card', () => {
    view();
    const lists = screen.getAllByRole('list');
    expect(lists[0].querySelectorAll('li')).toHaveLength(2);
    expect(lists[1].querySelectorAll('li')).toHaveLength(1);
  });

  it('renders the note under the list', () => {
    view();
    expect(screen.getByText('Une note')).toBeTruthy();
  });
});
