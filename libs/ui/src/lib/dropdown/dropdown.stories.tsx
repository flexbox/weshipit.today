import type { Meta } from '@storybook/react';
import {
  ArrowRightStartOnRectangleIcon,
  Cog8ToothIcon,
  PencilIcon,
} from '@heroicons/react/16/solid';
import { ChevronDownIcon } from '@heroicons/react/20/solid';
import {
  Dropdown,
  DropdownButton,
  DropdownDescription,
  DropdownDivider,
  DropdownHeading,
  DropdownItem,
  DropdownLabel,
  DropdownMenu,
  DropdownSection,
  DropdownShortcut,
} from './dropdown';

const Story: Meta<typeof Dropdown> = {
  component: Dropdown,
  title: 'Dropdown',
};
export default Story;

const chevron = (
  <ChevronDownIcon className="-mr-0.5 ml-1.5 size-4 opacity-60" aria-hidden />
);

export const Basic = {
  render: () => (
    <Dropdown>
      <DropdownButton>Changer le statut{chevron}</DropdownButton>
      <DropdownMenu>
        <DropdownItem>Repérée</DropdownItem>
        <DropdownItem>Contactée</DropdownItem>
        <DropdownItem>En discussion</DropdownItem>
        <DropdownItem disabled>Cliente</DropdownItem>
      </DropdownMenu>
    </Dropdown>
  ),
};

export const WithIconsAndSections = {
  render: () => (
    <Dropdown>
      <DropdownButton>Options{chevron}</DropdownButton>
      <DropdownMenu>
        <DropdownSection>
          <DropdownHeading>Compte</DropdownHeading>
          <DropdownItem href="#">
            <PencilIcon data-slot="icon" />
            <DropdownLabel>Modifier</DropdownLabel>
            <DropdownShortcut keys="⌘E" />
          </DropdownItem>
          <DropdownItem href="#">
            <Cog8ToothIcon data-slot="icon" />
            <DropdownLabel>Réglages</DropdownLabel>
            <DropdownDescription>Notifications et accès</DropdownDescription>
          </DropdownItem>
        </DropdownSection>
        <DropdownDivider />
        <DropdownItem>
          <ArrowRightStartOnRectangleIcon data-slot="icon" />
          <DropdownLabel>Se déconnecter</DropdownLabel>
        </DropdownItem>
      </DropdownMenu>
    </Dropdown>
  ),
};
