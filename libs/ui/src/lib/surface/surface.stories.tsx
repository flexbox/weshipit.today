import {
  ChartBarIcon,
  ClockIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';
import { RocketLaunchIcon as AnimatedRocketLaunchIcon } from '@heroicons-animated/react/rocket-launch';
import { SparklesIcon as AnimatedSparklesIcon } from '@heroicons-animated/react/sparkles';
import { UsersIcon as AnimatedUsersIcon } from '@heroicons-animated/react/users';
import type { Meta, StoryObj } from '@storybook/react';
import { Badge } from '../badge/badge';
import { AnimatedIcon } from '../icon/animated-icon';
import { Text } from '../text/text';
import { withPageBackdrop } from '../utils/story-backdrop';
import { Surface } from './surface';

const meta: Meta<typeof Surface> = {
  argTypes: {
    as: {
      control: 'text',
      description: 'Element to render (`div`, `li`, `article`, `a`…).',
    },
    elevation: {
      control: 'inline-radio',
      description: '`raised` adds a soft shadow, for cards on a tinted band.',
      options: ['flat', 'raised'],
      table: { defaultValue: { summary: 'flat' } },
    },
    transition: {
      control: 'inline-radio',
      description:
        'Hover and keyboard-focus response, for cards that link somewhere. `interactive` fills with the accent (copy, icons and inner boxes take its ink) · `shadow` lifts onto a soft shadow.',
      options: ['interactive', 'shadow'],
    },
    padding: {
      control: 'inline-radio',
      description:
        '`none` · `sm` p-5 · `md` p-6 · `lg` p-6 md:p-8 · `xl` p-6 md:p-10',
      options: ['none', 'sm', 'md', 'lg', 'xl'],
      table: { defaultValue: { summary: 'md' } },
    },
    gradient: {
      control: 'boolean',
      description:
        'Filled brand gradient with white copy, for a call-to-action block. Only with `primary` (blue) or `accent` (purple).',
    },
    variant: {
      control: 'inline-radio',
      description:
        '`outline` card · `muted` recessed box · `primary` blue outline (recommended option) · `accent` purple tint (highlight) · `inverse` dark panel · `destructive` warning · `success` good fit',
      options: [
        'outline',
        'muted',
        'primary',
        'accent',
        'inverse',
        'destructive',
        'success',
      ],
      table: { defaultValue: { summary: 'outline' } },
    },
    radius: {
      control: 'inline-radio',
      options: ['xl', '2xl'],
      table: { defaultValue: { summary: 'xl' } },
    },
  },
  args: {
    children: (
      <>
        <Text variant="h6" as="h3" className="mb-2">
          Livrable concret
        </Text>
        <Text variant="small" tone="muted">
          Une PR d’agent mergée sur ton app à la fin du mois.
        </Text>
      </>
    ),
  },
  component: Surface,
  decorators: [withPageBackdrop],
  parameters: {
    contentWidth: 'min(28rem, 85vw)',
    docs: {
      description: {
        component:
          'Bordered panel on the theme tokens (`--card`, `--border`, `--accent`): the box landing sections are built from.',
      },
    },
  },
  title: 'Layout/Surface',
};
export default meta;
type Story = StoryObj<typeof Surface>;

export const Default: Story = {};

export const Raised: Story = {
  args: { elevation: 'raised' },
};

export const Primary: Story = {
  args: { elevation: 'raised', variant: 'primary' },
};

const FEATURES = [
  {
    access: 'Inclus',
    body: 'Ton app reste utilisable sans réseau : les données vivent sur le téléphone et se synchronisent au retour.',
    icon: AnimatedRocketLaunchIcon,
    title: 'Offline-first',
  },
  {
    access: 'Sprint',
    body: 'Un agent ouvre une PR sur ton repo, tu relis, tu merges. Le livrable du mois est du vrai code.',
    icon: AnimatedSparklesIcon,
    title: 'Agents IA dans ta CI',
  },
  {
    access: 'Membres',
    body: 'Un live chaque vendredi pour débloquer ton Sprint avec la communauté.',
    icon: AnimatedUsersIcon,
    title: 'Live hebdo',
  },
];

/**
 * Hover a card, or tab to its link: the accent fills it and everything
 * inside takes the fill's ink, including the `bg-secondary` icon box and
 * number, the `border-border` chip and the `bg-accent` bullets. The heading
 * `AnimatedIcon` plays at the same time. Put a link (`next/link`) inside, or
 * wrap the card in one, when the whole box navigates.
 */
export const Interactive: Story = {
  parameters: { contentWidth: 'min(60rem, 90vw)' },
  render: () => (
    <ul className="grid gap-4 md:grid-cols-3">
      {FEATURES.map(({ access, body, icon, title }, index) => (
        <Surface key={title} as="li" transition="interactive">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-secondary">
                <AnimatedIcon icon={icon} tone="accent" />
              </div>
              <span className="flex size-10 items-center justify-center rounded-lg bg-secondary font-bold">
                {index + 1}
              </span>
            </div>
            <Text
              as="span"
              variant="caption"
              tone="muted"
              className="rounded-full border border-border bg-secondary px-3 py-1 font-medium"
            >
              {access}
            </Text>
          </div>
          <Text variant="h5" as="h3" className="mb-2">
            <a href="#interactive" className="focus-visible:outline-none">
              {title}
            </a>
          </Text>
          <Text variant="small" tone="muted" className="mb-4">
            {body}
          </Text>
          <ul className="space-y-1">
            {['Replay dispo', 'Code sur ton repo'].map((item) => (
              <Text
                as="li"
                variant="small"
                tone="muted"
                key={item}
                className="flex items-center gap-2"
              >
                <span className="size-1.5 shrink-0 rounded-full bg-accent" />
                {item}
              </Text>
            ))}
          </ul>
        </Surface>
      ))}
    </ul>
  ),
};

/**
 * Hover a card, or tab to its link: it lifts onto a soft shadow and keeps its
 * colours. For dense grids of content cards, such as podcast episodes and
 * tools.
 */
export const Shadow: Story = {
  parameters: { contentWidth: 'min(60rem, 90vw)' },
  render: () => (
    <ul className="grid gap-4 md:grid-cols-3">
      {FEATURES.map(({ body, title }) => (
        <Surface key={title} as="li" radius="2xl" transition="shadow">
          <Text variant="h5" as="h3" className="mb-2">
            <a href="#shadow" className="focus-visible:outline-none">
              {title}
            </a>
          </Text>
          <Text variant="small" tone="muted">
            {body}
          </Text>
        </Surface>
      ))}
    </ul>
  ),
};

export const Paddings: Story = {
  parameters: {
    contentWidth: 'min(48rem, 85vw)',
  },
  render: () => (
    <div className="grid gap-4 sm:grid-cols-2">
      {(['none', 'sm', 'md', 'lg', 'xl'] as const).map((padding) => (
        <Surface key={padding} padding={padding}>
          <div className="rounded-md bg-accent/10 px-3 py-2 font-mono text-sm text-accent">
            padding=&quot;{padding}&quot;
          </div>
        </Surface>
      ))}
    </div>
  ),
};

/**
 * Every card and box on the site. Pick a `variant`; never add ad-hoc
 * `border-*` and `bg-*` classes, so every highlighted box matches.
 */
export const Variants: Story = {
  parameters: { contentWidth: 'min(48rem, 85vw)' },
  render: () => (
    <div className="grid gap-4 sm:grid-cols-2">
      <Surface variant="outline">
        <h3 className="mb-1 font-display font-bold">outline</h3>
        <p className="text-sm opacity-75">Cards in a grid. The default.</p>
      </Surface>
      <Surface variant="muted">
        <h3 className="mb-1 font-display font-bold">muted</h3>
        <p className="text-sm opacity-75">
          Recessed box inside another surface.
        </p>
      </Surface>
      <Surface variant="primary">
        <h3 className="mb-1 font-display font-bold">primary</h3>
        <p className="text-sm opacity-75">
          The recommended option, the one you argue for.
        </p>
      </Surface>
      <Surface variant="accent">
        <h3 className="mb-1 font-display font-bold">accent</h3>
        <p className="text-sm opacity-75">
          Garantie, recommandation, chiffre clé.
        </p>
      </Surface>
      <Surface variant="inverse">
        <h3 className="mb-1 font-display font-bold">inverse</h3>
        <p className="text-sm opacity-75">A result or a key figure.</p>
      </Surface>
      <Surface variant="destructive">
        <h3 className="mb-1 font-display font-bold">destructive</h3>
        <p className="text-sm opacity-75">Ce qu’il ne faut pas faire.</p>
      </Surface>
      <Surface variant="success">
        <h3 className="mb-1 font-display font-bold">success</h3>
        <p className="text-sm opacity-75">Good fit.</p>
      </Surface>
    </div>
  ),
};

/** `gradient` turns `primary` or `accent` into a filled CTA block. */
export const Gradient: Story = {
  parameters: { contentWidth: 'min(48rem, 85vw)' },
  render: () => (
    <div className="grid gap-4 sm:grid-cols-2">
      <Surface variant="primary" gradient radius="2xl" padding="lg">
        <h3 className="mb-2 font-display text-xl font-bold">
          Ready to ship your app?
        </h3>
        <p className="text-sm opacity-80">
          variant=&quot;primary&quot; gradient
        </p>
      </Surface>
      <Surface variant="accent" gradient radius="2xl" padding="lg">
        <h3 className="mb-2 font-display text-xl font-bold">Notre outillage</h3>
        <p className="text-sm opacity-80">
          variant=&quot;accent&quot; gradient
        </p>
      </Surface>
    </div>
  ),
};

export const Radius: Story = {
  render: () => (
    <div className="grid gap-4">
      <Surface>radius=&quot;xl&quot;, default, for cards in a grid</Surface>
      <Surface radius="2xl" padding="lg">
        radius=&quot;2xl&quot;, for large standalone panels (pricing, final CTA,
        agency-page cards)
      </Surface>
    </div>
  ),
};

const STATS = [
  { icon: ClockIcon, label: 'par semaine', value: '2–3 h' },
  { icon: ChartBarIcon, label: 'lives', value: '4' },
  { icon: ShieldCheckIcon, label: 'satisfait ou remboursé', value: '14 j' },
];

export const FeatureGrid: Story = {
  parameters: {
    contentWidth: 'min(56rem, 85vw)',
    docs: {
      description: {
        story: 'A `ul` of `Surface as="li"`, the common landing-page grid.',
      },
    },
  },
  render: () => (
    <ul className="grid gap-4 sm:grid-cols-3">
      {STATS.map((stat) => (
        <Surface key={stat.label} as="li" padding="sm" className="text-center">
          <stat.icon className="mx-auto mb-3 size-6 text-accent" />
          <div className="text-3xl font-bold text-accent">{stat.value}</div>
          <Text as="div" variant="small" tone="muted">
            {stat.label}
          </Text>
        </Surface>
      ))}
    </ul>
  ),
};

export const WithHeader: Story = {
  args: {
    children: (
      <>
        <div className="border-b border-border px-6 py-4">
          <Badge variant="neutral" size="sm">
            Le plus choisi
          </Badge>
        </div>
        <div className="p-6">
          <Text variant="h5" as="h3" className="mb-1">
            Sprint Solo SaaS
          </Text>
          <Text variant="small" tone="muted">
            `padding=&quot;none&quot;` lets the content split the box into rows.
          </Text>
        </div>
      </>
    ),
    className: 'overflow-hidden',
    padding: 'none',
    radius: '2xl',
  },
};
