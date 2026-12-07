import type { Meta, StoryObj } from '@storybook/react';
import { withPageBackdrop } from '../utils/story-backdrop';
import { AuditAnimation } from './audit-animation';

const meta: Meta<typeof AuditAnimation> = {
  // The sheet is transparent: show it on the site background, as in prod.
  decorators: [withPageBackdrop],
  component: AuditAnimation,
  title: 'Animations/AuditAnimation',
};
export default meta;
type Story = StoryObj<typeof AuditAnimation>;

export const Primary: Story = {
  args: {},
};
