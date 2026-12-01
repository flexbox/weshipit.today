import type { Meta, StoryObj } from '@storybook/react';
import { customersListFixture } from './customers-list.fixture';
import { CustomersListMarkee } from './customers-list-markee';

const meta: Meta<typeof CustomersListMarkee> = {
  component: CustomersListMarkee,
  title: 'CustomersListMarkee',
};
export default meta;
type Story = StoryObj<typeof CustomersListMarkee>;

export const Primary: Story = {
  args: {
    customers: customersListFixture,
  },
};
