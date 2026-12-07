import type { Meta, StoryObj } from '@storybook/react';
import { withPageBackdrop } from '../utils/story-backdrop';
import { PhoneSchematic } from './phone-schematic';

const meta: Meta<typeof PhoneSchematic> = {
  // The sheet is transparent: show it on the site background, as in prod.
  decorators: [withPageBackdrop],
  // The sheet scales from its own width (container query), so it needs
  // a definite width: the backdrop alone would shrink it to fit.
  parameters: { contentWidth: 'min(570px, 90vw)' },
  component: PhoneSchematic,
  // Draws itself once it scrolls into view, like the podcast phone preview.
  title: 'Animations/PhoneSchematic',
};
export default meta;
type Story = StoryObj<typeof PhoneSchematic>;

export const Primary: Story = {
  args: { className: 'max-w-[570px] text-primary' },
};

export const WithScreen: Story = {
  args: {
    children: (
      <div className="grid h-full place-items-center text-sm font-semibold">
        Your app here
      </div>
    ),
    className: 'max-w-[570px] text-primary',
    figure: 'FIG.002',
  },
};
