import type { Meta, StoryObj } from '@storybook/react';
import { withPageBackdrop } from '../utils/story-backdrop';
import { BlueprintSheet } from './blueprint-sheet';

/**
 * The paper under every blueprint figure: `PhoneSchematic` and the canvas
 * hero animations (`PhoneAnimation`, `SecurityAnimation`, `TeamAnimation`,
 * `AuditAnimation`) all sit on it, so their grid and frame always match.
 * Set the ink with a text colour class.
 */
const meta: Meta<typeof BlueprintSheet> = {
  // The sheet is transparent: show it on the site background, as in prod.
  decorators: [withPageBackdrop],
  // The sheet scales from its own width (container query), so it needs
  // a definite width: the backdrop alone would shrink it to fit.
  parameters: { contentWidth: 'min(570px, 90vw)' },
  component: BlueprintSheet,
  title: 'Animations/BlueprintSheet',
};
export default meta;
type Story = StoryObj<typeof BlueprintSheet>;

export const Primary: Story = {
  args: {
    className: 'w-full max-w-[570px] aspect-[570/650] text-primary',
  },
};
