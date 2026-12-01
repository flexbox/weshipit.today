import { render } from '@testing-library/react';
import { customersListFixture } from './customers-list.fixture';
import { CustomersList } from './customers-list';

describe('CustomersList', () => {
  it('should render successfully', () => {
    const { baseElement } = render(
      <CustomersList
        customers={customersListFixture}
        hrefOnboarding="https://cal.com/davidl/weshipit-onboarding"
      />,
    );
    expect(baseElement).toBeTruthy();
  });
});
