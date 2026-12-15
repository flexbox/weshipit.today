import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import {
  CheckCircleIcon,
  CheckIcon,
  SparklesIcon,
  RocketLaunchIcon,
  StarIcon,
  UsersIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import {
  CheckIcon as CheckSolid24,
  SparklesIcon as SparklesSolid24,
  StarIcon as StarSolid24,
} from '@heroicons/react/24/solid';
import { CheckIcon as CheckSolid20 } from '@heroicons/react/20/solid';
import { CheckIcon as CheckSolid16 } from '@heroicons/react/16/solid';
import { Badge } from '../badge/badge';
import { Button } from '../button/button';
import { Surface } from '../surface/surface';
import { Text } from '../text/text';
import { withPageBackdrop } from '../utils/story-backdrop';
import { RocketLaunchIcon as AnimatedRocketLaunchIcon } from '@heroicons-animated/react/rocket-launch';
import { SparklesIcon as AnimatedSparklesIcon } from '@heroicons-animated/react/sparkles';
import { UsersIcon as AnimatedUsersIcon } from '@heroicons-animated/react/users';
import { BellIcon as AnimatedBellIcon } from '@heroicons-animated/react/bell';
import { CheckIcon as AnimatedCheckIcon } from '@heroicons-animated/react/check';
import { ClipboardDocumentIcon as AnimatedClipboardDocumentIcon } from '@heroicons-animated/react/clipboard-document';
import { AnimatedIcon } from './animated-icon';
import { Icon } from './icon';
import { ICON_CATALOG, type IconSet } from './icon-catalog.generated';

const TONES = [
  'inherit',
  'muted',
  'accent',
  'primary',
  'destructive',
  'success',
  'highlight',
] as const;
const SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;

const meta: Meta<typeof Icon> = {
  argTypes: {
    icon: { control: false },
    label: {
      control: 'text',
      description:
        'Accessible name. Only for an icon with no text beside it; otherwise the icon is `aria-hidden`.',
    },
    size: {
      control: 'inline-radio',
      description:
        '`sm` (16px) next to `text-sm`, `md` (20px) next to body copy, `lg` (24px) next to an `h4`.',
      options: SIZES,
      table: { defaultValue: { summary: 'md' } },
    },
    tone: {
      control: 'inline-radio',
      description:
        'Colour, same names as `Text`, plus `success` (done, included, yes: the default for checks) and `highlight` (yellow: the default for a lone ✨, also stars). In a list of icons, pass the list tone.',
      options: TONES,
      table: { defaultValue: { summary: 'inherit' } },
    },
  },
  component: Icon,
  decorators: [withPageBackdrop],
  parameters: {
    docs: {
      description: {
        component:
          'Every icon on the site is a Heroicons icon rendered through `Icon`. Never type a ✓ character or paste an SVG. The one exception: verdict headings keep their ✅ / ❌ emoji (see **Fit Cards**).',
      },
    },
  },
  title: 'Icon',
};
export default meta;

type Story = StoryObj<typeof Icon>;

export const Playground: Story = {
  args: { icon: CheckIcon, size: 'md' },
};

/** Same names as `Text` tones, so an icon and its label always match. */
export const Tones: Story = {
  render: () => (
    <div className="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-3">
      {TONES.map((tone) => (
        <div key={tone} className="contents">
          <code className="text-sm">{tone}</code>
          <span className="flex items-center gap-3">
            <Icon icon={CheckIcon} tone={tone} />
            <Icon icon={CheckCircleIcon} tone={tone} />
            <Icon icon={XMarkIcon} tone={tone} />
            <Icon icon={StarIcon} tone={tone} />
          </span>
        </div>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-end gap-6">
      {SIZES.map((size) => (
        <div key={size} className="grid justify-items-center gap-2">
          <Icon icon={CheckIcon} size={size} />
          <code className="text-xs">{size}</code>
        </div>
      ))}
    </div>
  ),
};

/**
 * Outline (24) is the default. Solid marks an active state. The 20 and 16
 * solid sets are drawn for small, dense UI such as /hq: pick one set per
 * surface and keep it.
 */
export const Sets: Story = {
  render: () => (
    <div className="grid grid-cols-[auto_auto_1fr] items-center gap-x-6 gap-y-3 text-sm">
      <Icon icon={CheckIcon} />
      <code>24/outline</code>
      <span>Default, everywhere.</span>
      <Icon icon={CheckSolid24} />
      <code>24/solid</code>
      <span>Active or selected state.</span>
      <Icon icon={CheckSolid20} />
      <code>20/solid</code>
      <span>Dense tools (/hq, /r).</span>
      <Icon icon={CheckSolid16} size="sm" />
      <code>16/solid</code>
      <span>Micro UI, 16px only.</span>
    </div>
  ),
};

/**
 * Two icons carry their own default colour. ✨ `SparklesIcon` is yellow
 * (`highlight`) when it stands alone, e.g. in a Badge. In a list or grid of
 * icons, pass the list's `tone` so it matches its siblings. `CheckIcon` and
 * `CheckCircleIcon` default to `success` (green). Rating stars use `highlight`.
 */
export const BrandRules: Story = {
  render: () => (
    <div className="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-3 text-sm">
      <span className="flex gap-2">
        <Icon icon={SparklesIcon} />
        <Icon icon={SparklesSolid24} />
      </span>
      <span>
        <code>SparklesIcon</code> alone: default <code>highlight</code>.
      </span>
      <span className="flex gap-2">
        <Icon icon={UsersIcon} tone="accent" />
        <Icon icon={SparklesIcon} tone="accent" />
        <Icon icon={RocketLaunchIcon} tone="accent" />
      </span>
      <span>
        In a list of icons: pass the list <code>tone</code>, the ✨ follows.
      </span>
      <span className="flex gap-2">
        <Icon icon={CheckIcon} />
        <Icon icon={CheckCircleIcon} />
      </span>
      <span>
        <code>CheckIcon</code>, <code>CheckCircleIcon</code>: default{' '}
        <code>success</code>.
      </span>
      <span className="flex gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <Icon key={i} icon={StarSolid24} tone="highlight" />
        ))}
      </span>
      <span>
        Rating stars: <code>highlight</code>.
      </span>
    </div>
  ),
};

/** Short proof points under a hero CTA: `sm` checks, green by default. */
export const ProofRow: Story = {
  render: () => (
    <Text
      as="div"
      variant="small"
      tone="muted"
      className="flex flex-wrap gap-x-6 gap-y-2"
    >
      {['6 mois d’incubation', '5 Sprints terminés', 'Sans bonus secret'].map(
        (point) => (
          <span key={point} className="flex items-center gap-2">
            <Icon icon={CheckIcon} size="sm" />
            {point}
          </span>
        ),
      )}
    </Text>
  ),
};

/** A list of included items: `md` checks, nudged onto the first line. */
export const Checklist: Story = {
  parameters: { contentWidth: '28rem' },
  render: () => (
    <ul className="space-y-3">
      {[
        'Complete codebase audit and performance analysis',
        'Ranked roadmap for what is left',
        'One call to walk your team through it',
      ].map((item) => (
        <li key={item} className="flex gap-3">
          <Icon icon={CheckIcon} className="mt-0.5" />
          {item}
        </li>
      ))}
    </ul>
  ),
};

/**
 * The yes / no pair. Headings keep their ✅ / ❌ emoji; list items use
 * `CheckIcon` (green by default) and `XMarkIcon` in `destructive`.
 */
export const FitCards: Story = {
  parameters: { contentWidth: '48rem' },
  render: () => (
    <div className="grid gap-6 md:grid-cols-2">
      <Surface variant="accent">
        <Text tone="accent" variant="h4" as="h3" className="mb-4">
          ✅ Oui, fonce
        </Text>
        <ul className="space-y-3">
          {['Tu es déjà en activité.', 'Tu bloques 1h par semaine.'].map(
            (item) => (
              <Text as="li" variant="small" key={item} className="flex gap-3">
                <Icon icon={CheckIcon} />
                {item}
              </Text>
            ),
          )}
        </ul>
      </Surface>
      <Surface>
        <Text tone="muted" variant="h4" as="h3" className="mb-4">
          ❌ Passe ton chemin
        </Text>
        <ul className="space-y-3">
          {['Tu veux un coach 1:1.', 'Tu cherches un raccourci.'].map(
            (item) => (
              <Text
                as="li"
                variant="small"
                tone="muted"
                key={item}
                className="flex gap-3"
              >
                <Icon icon={XMarkIcon} tone="destructive" />
                {item}
              </Text>
            ),
          )}
        </ul>
      </Surface>
    </div>
  ),
};

/** A pros / cons statement or the recommended row: the circled variant. */
export const Verdict: Story = {
  render: () => (
    <ul className="space-y-3 text-sm">
      <li className="flex gap-3">
        <Icon icon={CheckCircleIcon} />
        Communauté très active.
      </li>
      <li className="flex gap-3">
        <Icon icon={CheckCircleIcon} tone="muted" />
        Option correcte, mais pas la recommandée.
      </li>
    </ul>
  ),
};

/** Inside a Badge or Button the icon inherits the label colour. */
export const InsideComponents: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Badge variant="accent">
        <Icon icon={SparklesIcon} size="sm" />
        Nouveau
      </Badge>
      <Badge variant="primary" size="sm">
        <Icon icon={CheckIcon} size="xs" />
        Vérifié
      </Badge>
      {/* A button takes its icon as a prop: see the Button stories. */}
      <Button iconLeft={AnimatedClipboardDocumentIcon}>Copy link</Button>
      <Button iconLeft={AnimatedCheckIcon} variant="outline">
        Copied
      </Button>
    </div>
  ),
};

/** No text beside it: give the icon a `label`. */
export const Labelled: Story = {
  render: () => (
    <span className="flex items-center gap-2 text-sm">
      Expo support
      <Icon icon={CheckIcon} label="Yes" />
    </span>
  ),
};

/**
 * `AnimatedIcon` plays a [heroicons-animated](https://www.heroicons-animated.com)
 * icon on hover. In a card, only the heading icon is animated: `Card` and
 * `Surface` are hover areas, so hovering anywhere on the card (or tabbing into
 * it) plays it. List icons stay static `Icon`s. Import each icon by its path
 * (`@heroicons-animated/react/users`) and `AnimatedIcon` by
 * `@weshipit/ui/icon/animated-icon`, so pages without one skip `motion`.
 * Nothing plays on touch or under `prefers-reduced-motion`.
 */
export const Animated: Story = {
  parameters: { contentWidth: '48rem' },
  render: () => (
    <div className="grid gap-8">
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { icon: AnimatedUsersIcon, title: 'Une communauté active' },
          { icon: AnimatedSparklesIcon, title: 'Un Sprint par mois' },
          { icon: AnimatedRocketLaunchIcon, title: 'Un live chaque vendredi' },
        ].map(({ icon, title }) => (
          <Surface transition="interactive" key={title}>
            <div className="mb-4 flex size-10 items-center justify-center rounded-lg bg-secondary">
              <AnimatedIcon icon={icon} tone="accent" />
            </div>
            <Text variant="h5" as="h3" className="mb-3">
              {title}
            </Text>
            <ul className="space-y-2">
              {['Static list icon', 'Never animated'].map((item) => (
                <Text as="li" variant="small" key={item} className="flex gap-2">
                  <Icon icon={CheckIcon} />
                  {item}
                </Text>
              ))}
            </ul>
          </Surface>
        ))}
      </div>
      <span className="flex items-center gap-3 text-sm">
        <AnimatedIcon icon={AnimatedBellIcon} trigger="self" size="lg" />
        Outside a card, or with <code>trigger=&quot;self&quot;</code>: plays
        when the icon itself is hovered.
      </span>
    </div>
  ),
};

/** Default set first. */
const SET_ORDER: IconSet[] = [
  'animated',
  '24/outline',
  '24/solid',
  '20/solid',
  '16/solid',
];
const SET_LABELS: Record<IconSet, string> = {
  '16/solid': '16 solid · micro',
  '20/solid': '20 solid · mini, dense UI',
  '24/outline': '24 outline · default',
  '24/solid': '24 solid · active state',
  animated: 'Animated · card heading icons, hover a tile',
};
const SET_SIZES = {
  '16/solid': 'sm',
  '20/solid': 'md',
  '24/outline': 'lg',
  '24/solid': 'lg',
  animated: 'lg',
} as const;

function CatalogView() {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const shown = ICON_CATALOG.filter(
    (entry) =>
      !q ||
      entry.name.toLowerCase().includes(q) ||
      entry.apps.some((app) => app.includes(q)),
  );
  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap items-center gap-4">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Filter by name or app (web, ui, davidl-fr…)"
          aria-label="Filter icons"
          className="w-80 rounded-md border border-border bg-card px-3 py-1.5 text-sm"
        />
        <Text as="span" variant="small" tone="muted">
          {shown.length} of {ICON_CATALOG.length} icons
        </Text>
      </div>
      {SET_ORDER.map((set) => {
        const icons = shown.filter((entry) => entry.set === set);
        if (!icons.length) return null;
        return (
          <section key={set}>
            <Text as="h3" variant="h6" className="mb-3">
              {SET_LABELS[set]}{' '}
              <code className="text-xs font-normal opacity-60">
                {set === 'animated'
                  ? '@heroicons-animated/react'
                  : `@heroicons/react/${set}`}
              </code>
            </Text>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-2">
              {icons.map((entry) => (
                <li
                  key={entry.name}
                  title={`${entry.apps.join(', ')} · ${entry.uses} file${entry.uses > 1 ? 's' : ''}`}
                  className="grid justify-items-center gap-2 rounded-lg border border-border bg-card p-3 text-center"
                >
                  {entry.set === 'animated' ? (
                    <AnimatedIcon icon={entry.icon} size="lg" trigger="self" />
                  ) : (
                    <Icon icon={entry.icon} size={SET_SIZES[set]} />
                  )}
                  <code className="break-all text-[11px] leading-tight">
                    {entry.name.replace(/Icon$/, '')}
                  </code>
                  <span className="text-[10px] text-neutral-500 dark:text-neutral-400">
                    {entry.uses}× ·{' '}
                    {entry.apps.map((app) => app.split('/')[1]).join(', ')}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/**
 * Every Heroicons icon imported in the monorepo, by set, with how many files
 * import it and from which apps. Generated: run `npm run ui:icons` after adding
 * or removing an icon import (`-- --check` fails when the list is stale).
 * Before importing a new icon, look here for one already in use.
 */
export const Catalog: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => <CatalogView />,
};
