import type { Meta, StoryObj } from '@storybook/react';
import { withPageBackdrop } from '../utils/story-backdrop';
import { PhoneAnimation } from './phone-animation';

const meta: Meta<typeof PhoneAnimation> = {
  // The sheet is transparent: show it on the site background, as in prod.
  decorators: [withPageBackdrop],
  // The sheet scales from its own width (container query), so it needs
  // a definite width: the backdrop alone would shrink it to fit.
  parameters: { contentWidth: 'min(672px, 90vw)' },
  component: PhoneAnimation,
  title: 'Animations/PhoneAnimation',
};
export default meta;
type Story = StoryObj<typeof PhoneAnimation>;

export const Primary: Story = {
  args: {},
};
