import { render } from '@testing-library/react';

import { Highlight } from './highlight';

describe('Highlight', () => {
  it('renders a mark with the tone classes', () => {
    const { getByText } = render(<Highlight tone="purple">code</Highlight>);
    const element = getByText('code');
    expect(element.tagName).toBe('MARK');
    expect(element.className).toContain('text-violet-600');
  });

  it('renders as a span when asked', () => {
    const { getByText } = render(<Highlight as="span">code</Highlight>);
    expect(getByText('code').tagName).toBe('SPAN');
  });
});
