import type { ComponentType, SVGProps } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import {
  CheckCircleIcon as CheckCircle24,
  CheckIcon as Check24,
  SparklesIcon as Sparkles24,
} from '@heroicons/react/24/outline';
import {
  CheckCircleIcon as CheckCircle24Solid,
  CheckIcon as Check24Solid,
  SparklesIcon as Sparkles24Solid,
} from '@heroicons/react/24/solid';
import {
  CheckCircleIcon as CheckCircle20,
  CheckIcon as Check20,
  SparklesIcon as Sparkles20,
} from '@heroicons/react/20/solid';
import {
  CheckCircleIcon as CheckCircle16,
  CheckIcon as Check16,
  SparklesIcon as Sparkles16,
} from '@heroicons/react/16/solid';
import { cn } from '../utils/cn';

/**
 * Any Heroicons component, from any set:
 * `@heroicons/react/24/outline` (default), `24/solid` (active state),
 * `20/solid` (dense UI such as /hq) or `16/solid`.
 */
export type HeroIcon = ComponentType<
  SVGProps<SVGSVGElement> & { title?: string; titleId?: string }
>;

/**
 * `size` sets the box, `tone` sets the colour, like `Text`. Pass `tone`, not a
 * `text-*` class, so icons share the theme tokens with the copy beside them.
 */
export const iconVariants = cva(['shrink-0'], {
  defaultVariants: {
    size: 'md',
    tone: 'inherit',
  },
  variants: {
    size: {
      /** 14px, inside a `sm` Badge. */
      xs: ['size-3.5'],
      /** 16px, next to `text-sm`: proof rows, badges, buttons. */
      sm: ['size-4'],
      /** 20px, next to body copy: list bullets. */
      md: ['size-5'],
      /** 24px, next to an `h4` heading or as a card icon. */
      lg: ['size-6'],
      /** 32px, a feature or empty-state illustration. */
      xl: ['size-8'],
    },
    tone: {
      /** Takes the colour of the surrounding text (`currentColor`). */
      inherit: [],
      /** Secondary: a neutral or not-recommended option. */
      muted: ['text-neutral-500', 'dark:text-neutral-400'],
      /** Theme accent (`--accent`, purple): included, yes, the pick. */
      accent: ['text-accent'],
      /** Theme primary (`--primary`, blue): agency pages, links, CTAs. */
      primary: ['text-primary'],
      /** Theme destructive (`--destructive`): excluded, no, a pain point. */
      destructive: ['text-destructive'],
      /** Done, included, yes: the default for `CheckIcon` and `CheckCircleIcon`. */
      success: ['text-green-600', 'dark:text-green-400'],
      /** New, magic, rated: the default for `SparklesIcon`, and stars. */
      highlight: ['text-yellow-500'],
    },
  },
});

export type IconTone = NonNullable<VariantProps<typeof iconVariants>['tone']>;
export type IconSize = NonNullable<VariantProps<typeof iconVariants>['size']>;

/**
 * Marks the hover area that plays the `AnimatedIcon`s inside it. `Card` and
 * `Surface` set it, so a card's heading icon plays when the card is hovered.
 * Lives here, not in animated-icon.tsx, so those components stay free of
 * `motion`.
 */
export const ANIMATE_ICONS_ATTRIBUTE = 'data-animate-icons';

/** Same defaults by component name, for `AnimatedIcon` (heroicons-animated). */
export const DEFAULT_TONE_BY_NAME: Record<string, IconTone> = {
  CheckCircleIcon: 'success',
  CheckIcon: 'success',
  SparklesIcon: 'highlight',
};

const withTone = (icons: unknown[], tone: IconTone) =>
  icons.map((icon) => [icon as HeroIcon, tone] as const);

/**
 * Icons with their own default tone. A `tone` prop still wins: in a list or
 * grid of icons, pass the list's tone so a ✨ matches its siblings.
 */
const DEFAULT_TONES = new Map<HeroIcon, IconTone>([
  ...withTone(
    [Sparkles24, Sparkles24Solid, Sparkles20, Sparkles16],
    'highlight',
  ),
  ...withTone(
    [
      Check24,
      Check24Solid,
      Check20,
      Check16,
      CheckCircle24,
      CheckCircle24Solid,
      CheckCircle20,
      CheckCircle16,
    ],
    'success',
  ),
]);

export interface IconProps
  extends
    Omit<SVGProps<SVGSVGElement>, 'ref'>,
    VariantProps<typeof iconVariants> {
  /** The Heroicons component to render, e.g. `CheckIcon`. */
  icon: HeroIcon;
  /**
   * Accessible name, for an icon that carries meaning on its own. Leave it
   * out when text sits next to the icon: the icon is then hidden from
   * assistive tech.
   */
  label?: string;
}

/**
 * Renders a Heroicons icon at a system size and tone. `SparklesIcon` defaults
 * to `highlight` (yellow), `CheckIcon` and `CheckCircleIcon` to `success`.
 */
export function Icon({
  className,
  icon: Svg,
  label,
  size,
  tone,
  ...rest
}: IconProps) {
  return (
    <Svg
      data-slot="icon"
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? 'img' : undefined}
      className={cn(
        iconVariants({
          size,
          tone: tone ?? DEFAULT_TONES.get(Svg),
        }),
        className,
      )}
      {...rest}
    />
  );
}

export default Icon;
