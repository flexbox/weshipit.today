import { Meta } from '@storybook/react';
import { customersListFixture } from './customers-list.fixture';
import { CustomersListHomepage } from './customers-list-homepage';

export default {
  component: CustomersListHomepage,
  title: 'CustomersListHomepage',
} as Meta<typeof CustomersListHomepage>;

export const Homepage = {
  args: {
    customers: customersListFixture,
  },
};
