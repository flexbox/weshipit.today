import type { Meta, StoryObj } from '@storybook/react';
import { withPageBackdrop } from '../utils/story-backdrop';
import { SectionHeader } from './section-header';

const meta: Meta<typeof SectionHeader> = {
  argTypes: {
    align: {
      control: 'inline-radio',
      description: 'Centres the block and its lead, or keeps it flush left.',
      options: ['center', 'left'],
      table: { defaultValue: { summary: 'center' } },
    },
  },
  args: { align: 'center' },
  component: SectionHeader,
  decorators: [withPageBackdrop],
  parameters: {
    docs: {
      description: {
        component:
          'Heading block of a section. Compose `SectionHeader.Eyebrow`, `.Title` and `.Lead`; leave out the parts you do not need.',
      },
    },
    layout: 'fullscreen',
  },
  render: (args) => (
    <SectionHeader {...args}>
      <SectionHeader.Eyebrow>Ça te parle ?</SectionHeader.Eyebrow>
      <SectionHeader.Title>
        Tes chantiers avancent dehors.
        <br />
        Ton CRM reste au bureau.
      </SectionHeader.Title>
      <SectionHeader.Lead>
        Tes équipes passent la journée d’un chantier à l’autre. C’est là que les
        informations se perdent.
      </SectionHeader.Lead>
    </SectionHeader>
  ),
  title: 'Layout/SectionHeader',
};
export default meta;
type Story = StoryObj<typeof SectionHeader>;

export const Centered: Story = {};

export const Left: Story = { args: { align: 'left' } };

export const TitleOnly: Story = {
  render: (args) => (
    <SectionHeader {...args} align="left">
      <SectionHeader.Eyebrow>Questions</SectionHeader.Eyebrow>
      <SectionHeader.Title>
        Les questions des entreprises du BTP.
      </SectionHeader.Title>
    </SectionHeader>
  ),
};
