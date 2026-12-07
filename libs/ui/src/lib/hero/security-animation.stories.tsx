import type { Meta, StoryObj } from '@storybook/react';
import { withPageBackdrop } from '../utils/story-backdrop';
import { SecurityAnimation } from './security-animation';

const meta: Meta<typeof SecurityAnimation> = {
  // The sheet is transparent: show it on the site background, as in prod.
  decorators: [withPageBackdrop],
  component: SecurityAnimation,
  title: 'Animations/SecurityAnimation',
};
export default meta;
type Story = StoryObj<typeof SecurityAnimation>;

export const Primary: Story = {
  args: {},
};
