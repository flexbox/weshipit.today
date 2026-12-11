import { Meta, StoryObj } from '@storybook/react';
import { ArrowDownTrayIcon } from '@heroicons-animated/react/arrow-down-tray';
import { ArrowLeftIcon } from '@heroicons-animated/react/arrow-left';
import { ArrowRightIcon } from '@heroicons-animated/react/arrow-right';
import { CalendarDaysIcon } from '@heroicons-animated/react/calendar-days';
import { CheckIcon } from '@heroicons-animated/react/check';
import { PaperAirplaneIcon } from '@heroicons-animated/react/paper-airplane';
import { RocketLaunchIcon } from '@heroicons-animated/react/rocket-launch';
import { SparklesIcon } from '@heroicons-animated/react/sparkles';
import {
  BUTTON_ICON_USAGE,
  ICON_CATALOG,
  type IconCatalogEntry,
} from '../icon/icon-catalog.generated';
import { ApplePodcastIcon, SpotifyIcon } from './brand-icons';
import { Button, type ButtonProps } from './button';
import { LinkButton } from './link-button';

type AnimatedEntry = Extract<IconCatalogEntry, { set: 'animated' }>;

/**
 * Playground picker: the heroicons-animated icons the codebase imports
 * (stories and specs left out), from the generated catalog.
 */
const USED_ICONS = ICON_CATALOG.filter(
  (entry): entry is AnimatedEntry => entry.set === 'animated',
).sort((a, b) => b.uses - a.uses || a.name.localeCompare(b.name));

const ICON_ENTRIES = USED_ICONS.map(({ icon, name }) => [name, icon] as const);

const ICON_BY_NAME = Object.fromEntries(ICON_ENTRIES);
const ICON_OPTIONS = ['none', ...ICON_ENTRIES.map(([name]) => name)];
const iconControl = {
  control: { type: 'select' as const },
  mapping: { ...ICON_BY_NAME, none: undefined },
  options: ICON_OPTIONS,
};

const SIZES = ['sm', 'md', 'lg', 'xl', 'xxl'] as const;
const VARIANTS = [
  'primary',
  'accent',
  'secondary',
  'outline',
  'ghost',
  'success',
] as const;

const meta: Meta<typeof Button> = {
  argTypes: {
    iconLeft: iconControl,
    iconRight: iconControl,
  },
  component: Button,
  parameters: {
    docs: {
      description: {
        component:
          'Pass an icon from `@heroicons-animated/react` to `iconLeft` or `iconRight`. ' +
          'The button sizes and spaces it, and plays it when the button is hovered or focused ' +
          '(never under `prefers-reduced-motion`). Import each icon by its own path: ' +
          "`import { ArrowRightIcon } from '@heroicons-animated/react/arrow-right'`. " +
          'Brand logos (`SpotifyIcon`, `ApplePodcastIcon`) fit the same props.',
      },
    },
  },
  title: 'Button',
};
export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = {
  args: {
    children: 'Primary',
  },
};

/** Pick any heroicons-animated icon for each side in the controls. */
export const Playground: Story = {
  args: {
    children: 'Lire l’avis Incubateur',
    iconLeft: undefined,
    iconRight: ArrowRightIcon,
    size: 'xl',
    variant: 'primary',
  },
};

/** A call to action: the arrow after the label. */
export const IconRight: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4">
      <Button iconRight={ArrowRightIcon}>See pricing</Button>
      <LinkButton href="#" iconRight={ArrowRightIcon} variant="outline">
        See how it works
      </LinkButton>
      <Button iconRight={PaperAirplaneIcon} variant="accent">
        Send the report
      </Button>
    </div>
  ),
};

/** An action that names its object: the icon before the label. */
export const IconLeft: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4">
      <Button iconLeft={CalendarDaysIcon}>Book a call</Button>
      <Button iconLeft={ArrowDownTrayIcon} variant="outline">
        Download all assets
      </Button>
      <LinkButton href="#" iconLeft={ArrowLeftIcon} variant="ghost">
        Back
      </LinkButton>
      <Button iconLeft={CheckIcon} variant="success">
        Copied
      </Button>
    </div>
  ),
};

export const BothSides: Story = {
  render: () => (
    <Button iconLeft={SparklesIcon} iconRight={ArrowRightIcon} size="xl">
      Start the sprint
    </Button>
  ),
};

/** The icon follows the button size: 16px up to `xl`, 24px at `xxl`. */
export const IconSizes: Story = {
  render: () => (
    <div className="grid justify-items-start gap-4">
      {SIZES.map((size) => (
        <Button
          key={size}
          iconLeft={RocketLaunchIcon}
          iconRight={ArrowRightIcon}
          size={size}
        >
          size {size}
        </Button>
      ))}
    </div>
  ),
};

/** The icon takes the label colour in every variant. */
export const IconVariants: Story = {
  render: () => (
    <div className="grid justify-items-start gap-4">
      {VARIANTS.map((variant) => (
        <Button key={variant} iconRight={ArrowRightIcon} variant={variant}>
          {variant}
        </Button>
      ))}
      <Button iconRight={ArrowRightIcon} disabled>
        disabled
      </Button>
      <Button
        as="a"
        href="https://weshipit.today"
        iconLeft={RocketLaunchIcon}
        isExternalLink
        variant="outline"
      >
        isExternalLink
      </Button>
    </div>
  ),
};

type AllIconsGalleryProps = Pick<ButtonProps, 'variant'>;

function AllIconsGallery({ variant }: AllIconsGalleryProps) {
  return (
    <div className="grid gap-6">
      <p className="text-sm text-gray-500 dark:text-gray-400">
        {BUTTON_ICON_USAGE.length} icons passed to a Button or LinkButton, most
        used first · hover a button to play it
      </p>
      <ul className="grid gap-6">
        {BUTTON_ICON_USAGE.map(({ files, icon, name, sides, uses }) => (
          <li key={name} className="grid justify-items-start gap-2">
            <div className="flex flex-wrap gap-3">
              {sides.map((side) => (
                <Button
                  key={side}
                  variant={variant}
                  iconLeft={side === 'left' ? icon : undefined}
                  iconRight={side === 'right' ? icon : undefined}
                >
                  {name.replace(/Icon$/, '')}
                </Button>
              ))}
            </div>
            <details className="text-xs text-gray-500 dark:text-gray-400">
              <summary className="cursor-pointer">
                {sides
                  .map((side) => `icon${side === 'left' ? 'Left' : 'Right'}`)
                  .join(' + ')}{' '}
                · {uses} {uses === 1 ? 'button' : 'buttons'} in {files.length}{' '}
                {files.length === 1 ? 'file' : 'files'}
              </summary>
              <ul className="mt-1 grid gap-0.5 font-mono">
                {files.map((file) => (
                  <li key={file}>{file}</li>
                ))}
              </ul>
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Every icon the codebase passes to a button's `iconLeft` / `iconRight`, on the
 * side it is used, with the files that use it. Generated by `bun run ui:icons`.
 */
export const AllIcons: StoryObj<typeof AllIconsGallery> = {
  args: { variant: 'outline' },
  argTypes: {
    variant: { control: 'select', options: VARIANTS },
  },
  render: (args: AllIconsGalleryProps) => <AllIconsGallery {...args} />,
};

/** Brand logos from `@weshipit/ui` fit the same props; they stay still. */
export const BrandIcons = () => (
  <div className="flex gap-4">
    <Button iconLeft={SpotifyIcon} variant="outline">
      Spotify
    </Button>
    <Button iconLeft={ApplePodcastIcon} variant="outline">
      Apple Podcast
    </Button>
    <Button as="a" href="https://davidl.fr/" isExternalLink={true}>
      a href `isExternalLink`
    </Button>
    <Button
      as="a"
      href="https://davidl.fr/"
      isExternalLink={true}
      variant="outline"
    >
      a href `isExternalLink`
    </Button>
  </div>
);

export const Variants = () => (
  <div className="grid gap-4">
    <Button onClick={() => alert('click')} variant="primary">
      primary
    </Button>
    <Button onClick={() => alert('click')} variant="accent">
      accent
    </Button>
    <Button onClick={() => alert('click')} variant="secondary">
      secondary
    </Button>
    <Button onClick={() => alert('click')} variant="outline">
      outline
    </Button>
    <Button variant="success">success</Button>
    <Button onClick={() => alert('click')} variant="ghost">
      ghost
    </Button>
    <Button onClick={() => alert('click')} variant="primary" disabled={true}>
      primary disabled
    </Button>
    <Button onClick={() => alert('click')} variant="secondary" disabled={true}>
      secondary disabled
    </Button>
    <Button onClick={() => alert('click')} variant="outline" disabled={true}>
      outline disabled
    </Button>
    <Button onClick={() => alert('click')} variant="ghost" disabled={true}>
      ghost disabled
    </Button>
  </div>
);

export const Sizes = () => (
  <div className="grid gap-4">
    <Button href="/">size sx</Button>
    <Button href="/" size="sm">
      size sm
    </Button>
    <Button href="/" size="md">
      size md
    </Button>
    <Button href="/" size="lg">
      size lg
    </Button>
    <Button href="/" size="xl">
      size xl
    </Button>
    <Button href="/" size="xxl">
      size xxl
    </Button>
    <Button href="/" variant="outline">
      size sx
    </Button>
    <Button href="/" size="sm" variant="outline">
      size sm
    </Button>
    <Button href="/" size="md" variant="outline">
      size md
    </Button>
    <Button href="/" size="lg" variant="outline">
      size lg
    </Button>
    <Button href="/" size="xl" variant="outline">
      size xl
    </Button>
    <Button href="/" size="xxl" variant="outline">
      size xxl
    </Button>
  </div>
);

export const As = () => (
  <div className="grid gap-4">
    <Button as="a" href="https://weshipit.today">
      a href
    </Button>
    <Button as="button" href="https://weshipit.today">
      button
    </Button>
    <LinkButton href="https://weshipit.today">Link Button</LinkButton>
    <Button as="a" href="https://davidl.fr/" isExternalLink={true}>
      a href `isExternalLink`
    </Button>
    <Button as="button" href="https://davidl.fr/" isExternalLink={true}>
      primary `isExternalLink`
    </Button>
    <Button
      as="a"
      href="https://davidl.fr/"
      isExternalLink={true}
      variant="outline"
    >
      a href `isExternalLink`
    </Button>
    <Button
      as="button"
      href="https://davidl.fr/"
      isExternalLink={true}
      variant="outline"
    >
      primary `isExternalLink`
    </Button>
  </div>
);
