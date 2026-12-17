import type { Meta, StoryObj } from '@storybook/react';
import { SectionHeader } from '../section-header/section-header';
import { withPageBackdrop } from '../utils/story-backdrop';
import { FitCheck } from './fit-check';

const yes = [
  'Tu es développeur·se React Native (freelance ou en poste) avec une app sur laquelle tu as les droits.',
  'Tu sais ouvrir une PR et lire un diff. C’est le seul prérequis technique.',
  'Tu peux consacrer 2 à 3 h par semaine pendant 4 semaines.',
  'Tu veux un workflow qui continue de tourner après le sprint, pas une démo.',
];

const no = [
  'Tu n’as aucune app React Native à disposition : tu regarderais les autres construire.',
  'Tu cherches une formation « prompt engineering » généraliste.',
  'Tu veux qu’on le fasse à ta place : c’est notre offre d’audit, pas ce sprint.',
];

const meta: Meta<typeof FitCheck> = {
  component: FitCheck,
  decorators: [withPageBackdrop],
  parameters: {
    contentWidth: '1024px',
    docs: {
      description: {
        component:
          'Who an offer is for, and who it is not for. `FitCheck.Yes` and `FitCheck.No` each take a `title` (the card adds ✅ or ❌) and `items`; children become a note under the list.',
      },
    },
    layout: 'fullscreen',
  },
  render: () => (
    <FitCheck>
      <FitCheck.Yes title="Oui, fonce" items={yes} />
      <FitCheck.No title="Passe ton chemin" items={no} />
    </FitCheck>
  ),
  title: 'Layout/FitCheck',
};
export default meta;
type Story = StoryObj<typeof FitCheck>;

export const Default: Story = {};

export const WithNote: Story = {
  render: () => (
    <FitCheck>
      <FitCheck.Yes title="Oui, fonce" items={yes} />
      <FitCheck.No title="Passe ton chemin" items={no}>
        Besoin de done-for-you ? On installe ces agents pour ton équipe dans le
        cadre de notre audit React Native.
      </FitCheck.No>
    </FitCheck>
  ),
};

export const InSection: Story = {
  render: () => (
    <>
      <SectionHeader>
        <SectionHeader.Title>
          L’Agentic Sprint, c’est pour toi si…
        </SectionHeader.Title>
      </SectionHeader>
      <FitCheck>
        <FitCheck.Yes title="Oui, fonce" items={yes} />
        <FitCheck.No title="Passe ton chemin" items={no} />
      </FitCheck>
    </>
  ),
};
