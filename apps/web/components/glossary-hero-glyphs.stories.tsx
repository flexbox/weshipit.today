import type { Meta, StoryObj } from '@storybook/react';
import { GlossaryHeroGlyphs } from './glossary-hero-glyphs';

const meta: Meta<typeof GlossaryHeroGlyphs> = {
  component: GlossaryHeroGlyphs,
  // The glyphs trace themselves behind the glossary index hero.
  title: 'Animations/GlossaryHeroGlyphs',
};
export default meta;
type Story = StoryObj<typeof GlossaryHeroGlyphs>;

export const Primary: Story = {
  args: { className: 'w-[27rem] text-neutral-900 dark:text-neutral-50' },
};
