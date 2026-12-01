import { Meta } from '@storybook/react';
import { customersListFixture } from './customers-list.fixture';
import { CustomersList } from './customers-list';

export default {
  component: CustomersList,
  title: 'CustomersList',
} as Meta<typeof CustomersList>;

export const List = {
  args: {
    // The first customer links to a case study.
    customers: customersListFixture.map((customer, index) =>
      index === 0 ? { ...customer, href: '/customers/prismic' } : customer,
    ),
    hrefOnboarding: 'https://cal.com/davidl/weshipit-onboarding',
  },
};
