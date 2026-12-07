import { render } from '@testing-library/react';
import {
  CheckIcon,
  SparklesIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { SparklesIcon as SparklesSolid } from '@heroicons/react/20/solid';
import { Icon } from './icon';

describe('Icon', () => {
  it('renders a decorative md icon that inherits its colour', () => {
    const { container } = render(<Icon icon={XMarkIcon} />);
    const svg = container.querySelector('svg');
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.getAttribute('data-slot')).toBe('icon');
    expect(svg?.getAttribute('class')).toContain('size-5');
    expect(svg?.getAttribute('class')).not.toContain('text-');
  });

  it('colours checks green by default, overridable', () => {
    const { container, rerender } = render(<Icon icon={CheckIcon} />);
    expect(container.querySelector('svg')?.getAttribute('class')).toContain(
      'text-green-600',
    );
    rerender(<Icon icon={CheckIcon} tone="inherit" />);
    expect(container.querySelector('svg')?.getAttribute('class')).not.toContain(
      'text-green-600',
    );
  });

  it.each([SparklesIcon, SparklesSolid])(
    'paints a lone sparkle yellow',
    (sparkles) => {
      const { container } = render(<Icon icon={sparkles} />);
      expect(container.querySelector('svg')?.getAttribute('class')).toContain(
        'text-yellow-500',
      );
    },
  );

  it('lets a sparkle in a list take the list tone', () => {
    const { container } = render(<Icon icon={SparklesIcon} tone="accent" />);
    const className = container.querySelector('svg')?.getAttribute('class');
    expect(className).toContain('text-accent');
    expect(className).not.toContain('text-yellow-500');
  });

  it('applies the size and tone tokens', () => {
    const { container } = render(
      <Icon icon={CheckIcon} size="sm" tone="accent" />,
    );
    const className = container.querySelector('svg')?.getAttribute('class');
    expect(className).toContain('size-4');
    expect(className).toContain('text-accent');
  });

  it('exposes a label as an image name', () => {
    const { getByRole } = render(<Icon icon={CheckIcon} label="Yes" />);
    expect(getByRole('img', { name: 'Yes' })).toBeTruthy();
  });
});
