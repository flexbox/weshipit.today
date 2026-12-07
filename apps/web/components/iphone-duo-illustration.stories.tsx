import type { Meta, StoryObj } from '@storybook/react';
import { withPageBackdrop } from '../../../libs/ui/src/lib/utils/story-backdrop';
import { DUO_ZONES } from '../utils/audits/iphone-duo';
import { IphoneDuoIllustration } from './iphone-duo-illustration';

const meta: Meta<typeof IphoneDuoIllustration> = {
  component: IphoneDuoIllustration,
  // On the site background, so the dark-mode strokes sit on a dark page.
  decorators: [withPageBackdrop],
  // One drawing per category of the iPhone Duo Self-Audit, with the label the
  // page gives it.
  title: 'Animations/IphoneDuoIllustration',
};
export default meta;
type Story = StoryObj<typeof IphoneDuoIllustration>;

const zone = (area: string): Story => ({
  args: { area, label: DUO_ZONES[area].summary },
});

export const Fold = zone('fold');
export const Foundation = zone('foundation');
export const Rail = zone('rail');
export const Window = zone('window');
