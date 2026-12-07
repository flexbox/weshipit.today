import type { Meta } from '@storybook/react';
import { Card } from './card';

const Story: Meta<typeof Card> = {
  component: Card,
  title: 'Card',
};
export default Story;

export const Primary = {
  args: {
    children: 'I am a card.',
  },
};

export const Variants = () => (
  <div className="grid gap-4">
    <Card>I am a card.</Card>
    <Card variant="link">I am a link card.</Card>
    <Card variant="primary">I am a primary card.</Card>
    <Card variant="accent">I am an accent card.</Card>
    <Card variant="gradient-purple">I am a gradient-purple card.</Card>
    <Card variant="green">I am a green card.</Card>
    <Card variant="red">I am a red card.</Card>
  </div>
);

export const Sizes = () => (
  <div className="grid gap-4">
    <Card variant="primary" size="sm">
      I am a sm card.
    </Card>
    <Card variant="primary" size="md">
      I am a md card.
    </Card>
    <Card variant="primary" size="lg">
      I am a lg card.
    </Card>
    <Card variant="primary" size="xl">
      I am a xl card.
    </Card>
  </div>
);
