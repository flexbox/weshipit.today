import type { Meta, StoryObj } from '@storybook/react';
import { Badge } from '../badge/badge';
import { Surface } from '../surface/surface';
import { withPageBackdrop } from '../utils/story-backdrop';
import { CheckList } from './check-list';

const items = [
  'Ton app iPhone et Android, à ton nom et aux couleurs de l’entreprise',
  'Clients, chantiers, photos, notes dictées, tâches du jour',
  'Notes et photos gardées même sans réseau',
  'Chacun ne voit que ses chantiers',
];

const meta: Meta<typeof CheckList> = {
  component: CheckList,
  decorators: [withPageBackdrop],
  parameters: {
    contentWidth: '420px',
    docs: {
      description: {
        component:
          'What an offer includes, one `CheckList.Item` per line. Long lines wrap under the text, not under the check.',
      },
    },
    layout: 'fullscreen',
  },
  render: () => (
    <CheckList>
      {items.map((item) => (
        <CheckList.Item key={item}>{item}</CheckList.Item>
      ))}
    </CheckList>
  ),
  title: 'CheckList',
};
export default meta;
type Story = StoryObj<typeof CheckList>;

export const Default: Story = {};

export const InPricingCard: Story = {
  render: () => (
    <Surface variant="primary" elevation="raised" padding="xl">
      <Badge variant="accent">Lancement</Badge>
      <div className="mt-4 mb-6 font-display text-5xl font-bold">5 000 €</div>
      <CheckList>
        {items.map((item) => (
          <CheckList.Item key={item}>{item}</CheckList.Item>
        ))}
      </CheckList>
    </Surface>
  ),
};
