import type { Meta, StoryObj } from '@storybook/react';
import { Text } from '../text/text';
import { Highlight } from './highlight';

const meta: Meta<typeof Highlight> = {
  component: Highlight,
  title: 'Highlight',
  args: { children: 'code', tone: 'accent' },
  argTypes: {
    tone: {
      control: 'inline-radio',
      options: ['accent', 'blue', 'purple', 'yellow', 'green', 'orange', 'red'],
    },
  },
};
export default meta;

type Story = StoryObj<typeof Highlight>;

export const Default: Story = {};

const TONES = [
  'accent',
  'blue',
  'purple',
  'yellow',
  'green',
  'orange',
  'red',
] as const;

export const Tones: Story = {
  render: () => (
    <div className="grid gap-3">
      {TONES.map((tone) => (
        <Text key={tone} variant="h4">
          <Highlight tone={tone}>{tone}</Highlight> free workshop.
        </Text>
      ))}
    </div>
  ),
};

export const InHeading: Story = {
  render: () => (
    <Text variant="h1" as="h1">
      Change your life, learn to <Highlight tone="red">code</Highlight>.
    </Text>
  ),
};
