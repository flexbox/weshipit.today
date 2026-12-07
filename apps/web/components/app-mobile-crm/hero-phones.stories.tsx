import type { Meta, StoryObj } from '@storybook/react';
import { HeroPhones } from './mockups';

/**
 * The /app-mobile-crm hero: two wireframe phones draw themselves with their
 * callouts, then the real phones sweep in over them and the chips land. The
 * wireframe and the reveal run from the `lg` breakpoint up, as on the page.
 */
const meta: Meta<typeof HeroPhones> = {
  component: HeroPhones,
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <div className="min-w-[1024px] overflow-hidden bg-background px-8 py-4 text-neutral-950 dark:text-neutral-200">
        <Story />
      </div>
    ),
  ],
  title: 'Animations/HeroPhones',
};
export default meta;
type Story = StoryObj<typeof HeroPhones>;

export const AppMobileCrm: Story = {};
