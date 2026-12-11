import { render } from '@testing-library/react';

import Pricing from './pricing';

// heroicons-animated ships ESM only, which ts-jest cannot load.
jest.mock(
  '@heroicons-animated/react/arrow-right',
  () => ({ ArrowRightIcon: () => null }),
  { virtual: true },
);

describe('Pricing', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<Pricing />);
    expect(baseElement).toBeTruthy();
  });

  it('renders the French plans and a custom heading', () => {
    const { getByRole, getByText, queryByText } = render(
      <Pricing lang="fr" title="Combien coûte un expert React Native ?" />,
    );
    expect(
      getByRole('heading', {
        level: 2,
        name: 'Combien coûte un expert React Native ?',
      }),
    ).toBeTruthy();
    expect(getByText('Audit Kickstart')).toBeTruthy();
    expect(getByText('Sur mesure')).toBeTruthy();
    expect(queryByText('Pricing that scales with you')).toBeNull();
  });
});
