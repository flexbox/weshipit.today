import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StatusMenu } from './status-menu';

// The anchored menu measures itself; jsdom has no ResizeObserver.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

describe('StatusMenu', () => {
  it('sends the picked status with the form', async () => {
    const sent: Record<string, string>[] = [];
    // jsdom can't navigate: keep the submit and read what it carries.
    document.addEventListener('submit', (event) => {
      event.preventDefault();
      const form = event.target as HTMLFormElement;
      sent.push(
        Object.fromEntries(new FormData(form)) as Record<string, string>,
      );
    });
    render(
      <StatusMenu
        businessId="b1"
        returnTo="/hq/businesses/b1"
        status="prospect"
      />,
    );

    await userEvent.click(
      screen.getByRole('button', { name: 'Changer le statut' }),
    );
    expect(screen.queryByRole('menuitem', { name: 'Repérée' })).toBeNull();
    expect(screen.queryByRole('menuitem', { name: 'Écartée' })).toBeNull();
    await userEvent.click(
      screen.getByRole('menuitem', { name: 'En discussion' }),
    );

    expect(sent).toEqual([
      {
        businessId: 'b1',
        intent: 'set_status:in_discussion',
        returnTo: '/hq/businesses/b1',
      },
    ]);
  });
});
