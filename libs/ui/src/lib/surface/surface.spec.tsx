import { render } from '@testing-library/react';

import { Surface } from './surface';

describe('Surface', () => {
  it('renders the card tokens with default padding', () => {
    const { getByText } = render(<Surface>Content</Surface>);
    const element = getByText('Content');
    expect(element.className).toContain('bg-card');
    expect(element.className).toContain('rounded-xl');
    expect(element.className).toContain('p-6');
  });

  it('adds the hover border when interactive', () => {
    const { getByText } = render(
      <Surface as="li" interactive padding="none">
        Content
      </Surface>,
    );
    const element = getByText('Content');
    expect(element.tagName).toBe('LI');
    expect(element.className).toContain('hover:border-accent/50');
    expect(element.className).not.toContain('p-6');
  });

  it('adds a shadow when raised', () => {
    const { getByText } = render(<Surface elevation="raised">Content</Surface>);
    expect(getByText('Content').className).toContain('shadow-');
  });

  it('outlines the primary tone with the --primary token', () => {
    const { getByText } = render(<Surface tone="primary">Content</Surface>);
    const { className } = getByText('Content');
    expect(className).toContain('ring-primary');
    expect(className).toContain('bg-card');
  });

  it('renders the inverse tone as a dark panel', () => {
    const { getByText } = render(<Surface tone="inverse">Content</Surface>);
    const { className } = getByText('Content');
    expect(className).toContain('bg-slate-900');
    expect(className).toContain('text-white');
  });

  it('swaps the fill with tone', () => {
    const { getByText } = render(<Surface tone="accent">Content</Surface>);
    const { className } = getByText('Content');
    expect(className).toContain('bg-accent/5');
    expect(className).not.toContain('bg-card');
  });
});
