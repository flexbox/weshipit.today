import {
  CameraIcon,
  ClipboardDocumentCheckIcon,
  MapPinIcon,
  MicrophoneIcon,
  SignalSlashIcon,
  WrenchScrewdriverIcon,
} from '@heroicons/react/24/outline';
import type { Meta, StoryObj } from '@storybook/react';
import { withPageBackdrop } from '../utils/story-backdrop';
import { IconCard, IconCardGrid, IconTile } from './icon-card';

const meta: Meta<typeof IconCard> = {
  args: {
    children:
      'Sur place, l’app rappelle le chantier, le client, les prochaines interventions et les réserves ouvertes.',
    icon: MapPinIcon,
    title: 'La fiche en arrivant',
  },
  argTypes: { icon: { control: false } },
  component: IconCard,
  decorators: [withPageBackdrop],
  parameters: {
    contentWidth: '340px',
    docs: {
      description: {
        component:
          'Card with an icon tile, a title and one line of text. Lay several out with `IconCardGrid` (1, 2 then 3 columns). Server component: use it over `FeatureGrid` when the cards need no reveal animation.',
      },
    },
    layout: 'fullscreen',
  },
  title: 'IconCard',
};
export default meta;
type Story = StoryObj<typeof IconCard>;

export const Default: Story = {};

export const Tile: Story = {
  render: () => <IconTile icon={CameraIcon} />,
};

const features: Array<[typeof MapPinIcon, string, string]> = [
  [
    MapPinIcon,
    'La fiche en arrivant',
    'Sur place, l’app rappelle le chantier et le client.',
  ],
  [
    CameraIcon,
    'Les photos dans le chantier',
    'Rangées dans la fiche avec leur date et leur heure.',
  ],
  [
    ClipboardDocumentCheckIcon,
    'Les réserves notées sur place',
    'On la note devant le défaut, on la lève avant la réception.',
  ],
  [
    MicrophoneIcon,
    'Les notes dictées',
    'Les mains restent sur l’outil, la note est rangée.',
  ],
  [
    WrenchScrewdriverIcon,
    'Les cotes de la visite technique',
    'Saisies sur place, prêtes pour le chiffrage.',
  ],
  [
    SignalSlashIcon,
    'Sans réseau',
    'Tout est gardé dans le téléphone puis envoyé.',
  ],
];

export const Grid: Story = {
  parameters: { contentWidth: '1024px' },
  render: () => (
    <IconCardGrid>
      {features.map(([icon, title, text]) => (
        <IconCard key={title} icon={icon} title={title}>
          {text}
        </IconCard>
      ))}
    </IconCardGrid>
  ),
};
