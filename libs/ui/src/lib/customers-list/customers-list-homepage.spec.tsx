import { render } from '@testing-library/react';

import CustomersListHomepage from './customers-list-homepage';
import { customersListFixture } from './customers-list.fixture';

describe('CustomersListHomepage', () => {
  it('should render successfully with []', () => {
    const { baseElement } = render(<CustomersListHomepage customers={[]} />);
    expect(baseElement).toBeTruthy();
  });

  it('should render successfully', () => {
    const { baseElement } = render(
      <CustomersListHomepage customers={customersListFixture} />,
    );
    expect(baseElement).toBeTruthy();
  });
});
