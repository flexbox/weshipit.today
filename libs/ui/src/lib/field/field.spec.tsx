import { fireEvent, render } from '@testing-library/react';
import { createRef } from 'react';

import {
  FieldError,
  Input,
  Label,
  LabelHint,
  SearchInput,
  Select,
  Textarea,
} from './field';

describe('Field', () => {
  it('links a label to its input', () => {
    const { getByLabelText } = render(
      <>
        <Label htmlFor="email">
          Email <LabelHint>(work)</LabelHint>
        </Label>
        <Input id="email" size="lg" />
      </>,
    );
    const input = getByLabelText(/Email/);
    expect(input.tagName).toBe('INPUT');
    expect(input.className).toContain('px-3.5');
  });

  it('forwards refs, as react-hook-form needs', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
  });

  it('renders textarea, select and error', () => {
    const { container, getByText } = render(
      <>
        <Textarea />
        <Select size="sm">
          <option>One</option>
        </Select>
        <FieldError>Required</FieldError>
      </>,
    );
    expect(container.querySelector('textarea')?.className).toContain('px-3');
    expect(container.querySelector('select')?.className).toContain('px-2');
    expect(getByText('Required').className).toContain('text-red-600');
  });

  it('renders a named search box with a decorative icon', () => {
    const onChange = jest.fn();
    const { container, getByRole } = render(
      <SearchInput aria-label="Search tools" size="lg" onChange={onChange} />,
    );
    const input = getByRole('searchbox', { name: 'Search tools' });
    expect(input.className).toContain('pl-10');
    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe(
      'true',
    );
    fireEvent.change(input, { target: { value: 'expo' } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
