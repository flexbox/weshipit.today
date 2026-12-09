import { render, screen } from '@testing-library/react';

import { CheckList } from './check-list';

describe('CheckList', () => {
  it('renders one list item per entry', () => {
    render(
      <CheckList>
        <CheckList.Item>First</CheckList.Item>
        <CheckList.Item>Second</CheckList.Item>
      </CheckList>,
    );
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0].textContent).toBe('First');
  });

  it('draws a decorative check before each entry', () => {
    render(
      <CheckList>
        <CheckList.Item>Only</CheckList.Item>
      </CheckList>,
    );
    expect(screen.getByRole('listitem').querySelector('svg')).not.toBeNull();
  });
});
