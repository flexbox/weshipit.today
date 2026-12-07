import type { Meta, StoryObj } from '@storybook/react';
import { withPageBackdrop } from '../utils/story-backdrop';
import { PhoneAnimation } from './phone-animation';

const meta: Meta<typeof PhoneAnimation> = {
  // The sheet is transparent: show it on the site background, as in prod.
  decorators: [withPageBackdrop],
  component: PhoneAnimation,
  title: 'Animations/PhoneAnimation',
};
export default meta;
type Story = StoryObj<typeof PhoneAnimation>;

export const Primary: Story = {
  args: {},
};
