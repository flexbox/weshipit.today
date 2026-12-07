import type { Meta, StoryObj } from '@storybook/react';
import { AuditAnimation } from './audit-animation';

const meta: Meta<typeof AuditAnimation> = {
  component: AuditAnimation,
  title: 'Animations/AuditAnimation',
};
export default meta;
type Story = StoryObj<typeof AuditAnimation>;

export const Primary: Story = {
  args: {},
};
