import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FirstMessageForm } from './first-message-form';

const ideas = [
  { body: 'Bonjour Jane, un', label: 'la première', subject: 'renfort' },
  { body: 'Bonjour Jane, deux', label: 'la seconde', subject: 'mission' },
];

const props = {
  businessId: 'b1',
  channel: 'email' as const,
  ideas,
  returnTo: '/hq/businesses/b1',
  suggestedSignal: 'Offre « Dev » en ligne depuis 12 jours',
};

const field = (name: string) =>
  screen.getByRole('textbox', { name }) as HTMLInputElement;
const generate = () =>
  userEvent.click(screen.getByRole('button', { name: 'Générer une idée' }));

describe('FirstMessageForm', () => {
  afterEach(() => jest.restoreAllMocks());

  it('fills the subject and the message, and the reason left empty', async () => {
    render(<FirstMessageForm {...props} />);
    await generate();

    expect(field('Objet').value).toBe('renfort');
    expect(field('Message (email)').value).toBe('Bonjour Jane, un');
    expect(field('Pourquoi maintenant').value).toBe(
      'Offre « Dev » en ligne depuis 12 jours',
    );
    expect(screen.getByRole('status').textContent).toBe(
      'Idée 1 sur 2 : la première',
    );
  });

  it('shows the next idea at each click, then the first again', async () => {
    const confirm = jest.spyOn(window, 'confirm');
    render(<FirstMessageForm {...props} />);
    await generate();
    await generate();
    expect(field('Message (email)').value).toBe('Bonjour Jane, deux');
    expect(field('Objet').value).toBe('mission');
    await generate();
    expect(field('Message (email)').value).toBe('Bonjour Jane, un');
    expect(confirm).not.toHaveBeenCalled();
  });

  it('keeps the reason already written', async () => {
    render(<FirstMessageForm {...props} />);
    await userEvent.type(field('Pourquoi maintenant'), 'Levée de fonds');
    await generate();
    expect(field('Pourquoi maintenant').value).toBe('Levée de fonds');
  });

  it('asks before replacing a message written or reworked by hand', async () => {
    const confirm = jest.spyOn(window, 'confirm').mockReturnValue(false);
    render(<FirstMessageForm {...props} />);
    await userEvent.type(field('Message (email)'), 'Mon message');
    await generate();
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(field('Message (email)').value).toBe('Mon message');
    expect(field('Objet').value).toBe('');

    confirm.mockReturnValue(true);
    await generate();
    expect(field('Message (email)').value).toBe('Bonjour Jane, un');
    await userEvent.type(field('Objet'), ' mobile');
    confirm.mockReturnValue(false);
    await generate();
    expect(field('Objet').value).toBe('renfort mobile');
    expect(field('Message (email)').value).toBe('Bonjour Jane, un');
  });

  it('sends what is in the fields with « Enregistrer le brouillon »', async () => {
    const sent: Record<string, string>[] = [];
    // jsdom can't navigate: keep the submit and read what it carries.
    const keep = (event: SubmitEvent) => {
      event.preventDefault();
      sent.push(
        Object.fromEntries(
          new FormData(event.target as HTMLFormElement, event.submitter),
        ) as Record<string, string>,
      );
    };
    document.addEventListener('submit', keep);
    render(<FirstMessageForm {...props} />);
    await generate();
    await userEvent.click(
      screen.getByRole('button', { name: 'Enregistrer le brouillon' }),
    );
    document.removeEventListener('submit', keep);

    expect(sent).toEqual([
      {
        body: 'Bonjour Jane, un',
        businessId: 'b1',
        intent: 'set_action',
        returnTo: '/hq/businesses/b1',
        signal: 'Offre « Dev » en ligne depuis 12 jours',
        subject: 'renfort',
      },
    ]);
  });

  it('has no subject for LinkedIn, and no button without an idea', async () => {
    const { rerender } = render(
      <FirstMessageForm
        {...props}
        channel="linkedin"
        ideas={[{ body: 'Bonjour Jane', label: 'courte', subject: null }]}
      />,
    );
    await generate();
    expect(screen.queryByRole('textbox', { name: 'Objet' })).toBeNull();
    expect(field('Message (LinkedIn)').value).toBe('Bonjour Jane');

    rerender(<FirstMessageForm {...props} ideas={[]} suggestedSignal={null} />);
    expect(
      screen.queryByRole('button', { name: 'Générer une idée' }),
    ).toBeNull();
  });
});
