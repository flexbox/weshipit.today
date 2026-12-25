import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  Dropdown,
  DropdownButton,
  DropdownItem,
  DropdownMenu,
} from './dropdown';

describe('Dropdown', () => {
  it('opens its menu from the button', async () => {
    render(
      <Dropdown>
        <DropdownButton>Statut</DropdownButton>
        <DropdownMenu anchor={undefined}>
          <DropdownItem>Contactée</DropdownItem>
          <DropdownItem href="/hq">HQ</DropdownItem>
        </DropdownMenu>
      </Dropdown>,
    );
    expect(screen.queryByRole('menu')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Statut' }));
    expect(screen.getByRole('menuitem', { name: 'Contactée' })).toBeTruthy();
    expect(
      screen.getByRole('menuitem', { name: 'HQ' }).getAttribute('href'),
    ).toBe('/hq');
  });
});
