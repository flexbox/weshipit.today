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

  it('fills with the accent on hover with the interactive transition', () => {
    const { getByText } = render(
      <Surface as="li" transition="interactive" padding="none">
        Content
      </Surface>,
    );
    const element = getByText('Content');
    expect(element.tagName).toBe('LI');
    expect(element.className).toContain('hover:bg-accent');
    expect(element.className).toContain('hover:**:text-inherit');
    expect(element.className).toContain('has-[:focus-visible]:bg-accent');
    expect(element.className).not.toContain('p-6');
  });

  it('lifts onto a shadow on hover with the shadow transition', () => {
    const { getByText } = render(
      <Surface transition="shadow">Content</Surface>,
    );
    const { className } = getByText('Content');
    expect(className).toContain('hover:shadow-');
    expect(className).toContain('has-[:focus-visible]:shadow-');
    expect(className).not.toContain('hover:bg-accent');
  });

  it('adds a shadow when raised', () => {
    const { getByText } = render(<Surface elevation="raised">Content</Surface>);
    expect(getByText('Content').className).toContain('shadow-');
  });

  it('outlines the primary variant in --primary on the card colour', () => {
    const { getByText } = render(<Surface variant="primary">Content</Surface>);
    const { className } = getByText('Content');
    expect(className).toContain('border-primary');
    expect(className).toContain('ring-primary');
    expect(className).toContain('bg-card');
  });

  it('drops the primary outline ring on the gradient block', () => {
    const { getByText } = render(
      <Surface variant="primary" gradient>
        Content
      </Surface>,
    );
    const { className } = getByText('Content');
    expect(className).toContain('ring-0');
    expect(className).not.toContain('ring-1');
  });

  it('fills primary and accent with a gradient and white copy', () => {
    const { getByText } = render(
      <Surface variant="accent" gradient>
        Content
      </Surface>,
    );
    const { className } = getByText('Content');
    expect(className).toContain('from-indigo-500');
    expect(className).toContain('text-white');
    expect(className).not.toContain('text-neutral-950');
  });

  it('marks itself as a hover area for animated icons', () => {
    const { getByText } = render(<Surface>Content</Surface>);
    expect(getByText('Content').hasAttribute('data-animate-icons')).toBe(true);
  });

  it('renders the inverse variant as a dark panel', () => {
    const { getByText } = render(<Surface variant="inverse">Content</Surface>);
    const { className } = getByText('Content');
    expect(className).toContain('bg-slate-900');
    expect(className).toContain('text-white');
  });

  it('swaps the fill with variant', () => {
    const { getByText } = render(<Surface variant="accent">Content</Surface>);
    const { className } = getByText('Content');
    expect(className).toContain('bg-accent/5');
    expect(className).not.toContain('bg-card');
  });
});
