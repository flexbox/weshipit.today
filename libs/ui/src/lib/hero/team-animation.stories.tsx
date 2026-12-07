import type { Meta, StoryObj } from '@storybook/react';
import { withPageBackdrop } from '../utils/story-backdrop';
import { TeamAnimation } from './team-animation';

const meta: Meta<typeof TeamAnimation> = {
  // The sheet is transparent: show it on the site background, as in prod.
  decorators: [withPageBackdrop],
  component: TeamAnimation,
  title: 'Animations/TeamAnimation',
};
export default meta;
type Story = StoryObj<typeof TeamAnimation>;

export const Primary: Story = {
  args: {},
};
