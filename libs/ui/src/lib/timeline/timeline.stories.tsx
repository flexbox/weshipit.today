import type { Meta, StoryObj } from '@storybook/react';
import { Badge } from '../badge/badge';
import { Surface } from '../surface/surface';
import { Text } from '../text/text';
import { withPageBackdrop } from '../utils/story-backdrop';
import { Timeline } from './timeline';

const steps = [
  {
    tag: 'Il sait où il va',
    text: 'Avant de démarrer le camion, Karim voit ses chantiers et ses rendez-vous du jour sur l’écran verrouillé.',
    time: '7:30',
    title: 'Sa tournée, sans déverrouiller',
  },
  {
    tag: 'Il arrive préparé',
    text: 'Devant la maison, une notification rappelle le chantier : salle de bain, plaquiste prévu jeudi.',
    time: '7:55',
    title: 'La fiche du chantier l’attend',
  },
  {
    tag: 'Rien ne se perd',
    text: 'Pas de réseau au sous-sol. Il photographie l’évacuation et note une réserve. Tout part dès que le réseau revient.',
    time: '9:10',
    title: 'Photos et réserves, prises sur place',
  },
];

const meta: Meta<typeof Timeline> = {
  component: Timeline,
  decorators: [withPageBackdrop],
  parameters: {
    contentWidth: '960px',
    docs: {
      description: {
        component:
          'A day, step by step. Each `Timeline.Item` takes a `time` and composes `Timeline.Content` and `Timeline.Visual`. From `md` up, steps alternate sides; below, the line runs down the left.',
      },
    },
    layout: 'fullscreen',
  },
  render: () => (
    <Timeline>
      {steps.map((step) => (
        <Timeline.Item key={step.time} time={step.time}>
          <Timeline.Content>
            <Text variant="h5" as="h3" className="mb-2">
              {step.title}
            </Text>
            <Text variant="c1" tone="muted">
              {step.text}
            </Text>
            <Badge variant="blue" size="sm" className="mt-3">
              {step.tag}
            </Badge>
          </Timeline.Content>
          <Timeline.Visual>
            <Surface elevation="raised" padding="sm">
              <Text variant="c2" tone="muted">
                Écran de l’app
              </Text>
            </Surface>
          </Timeline.Visual>
        </Timeline.Item>
      ))}
    </Timeline>
  ),
  title: 'Timeline',
};
export default meta;
type Story = StoryObj<typeof Timeline>;

export const Default: Story = {};

export const Mobile: Story = {
  parameters: { contentWidth: '375px' },
};

export const TextOnly: Story = {
  render: () => (
    <Timeline>
      {steps.map((step) => (
        <Timeline.Item key={step.time} time={step.time}>
          <Timeline.Content>
            <Text variant="h5" as="h3" className="mb-2">
              {step.title}
            </Text>
            <Text variant="c1" tone="muted">
              {step.text}
            </Text>
          </Timeline.Content>
        </Timeline.Item>
      ))}
    </Timeline>
  ),
};
