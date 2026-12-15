import { cva, type VariantProps } from 'class-variance-authority';
import { ANIMATE_ICONS_ATTRIBUTE } from '../icon/icon';
import { cn } from '../utils/cn';

/** Copy colour on the light variants, the same as `Text`'s default tone. */
const ink = ['text-neutral-950', 'dark:text-neutral-200'];

export const surfaceVariants = cva('border', {
  compoundVariants: [
    {
      className: [
        'border-white/20',
        // The gradient block is a fill, not the outlined recommended option.
        'ring-0',
        'bg-gradient-to-tr from-blue-600 to-cyan-300',
        'dark:bg-gradient-to-bl dark:from-blue-900 dark:to-slate-900',
        'text-white dark:text-white',
      ],
      gradient: true,
      variant: 'primary',
    },
    {
      className: [
        'border-white/20',
        'bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-400',
        'dark:bg-gradient-to-bl dark:from-pink-900 dark:via-purple-900 dark:to-slate-900',
        'text-white dark:text-white',
      ],
      gradient: true,
      variant: 'accent',
    },
  ],
  defaultVariants: {
    elevation: 'flat',
    padding: 'md',
    radius: 'xl',
    variant: 'outline',
  },
  variants: {
    elevation: {
      flat: '',
      /** Soft drop shadow, for cards that sit on a tinted band. */
      raised:
        'shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(15,23,43,0.18)]',
    },
    /**
     * Filled brand gradient with white copy, for a call-to-action block.
     * Only with `variant="primary"` (blue) or `variant="accent"` (purple).
     */
    gradient: {
      false: '',
      true: '',
    },
    /**
     * How the card answers hover (or keyboard focus inside), for cards that
     * link somewhere.
     */
    transition: {
      /**
       * The card fills with the accent and everything inside takes the
       * fill's ink: copy and icons turn white (dark in dark mode, where the
       * accent is light), `bg-secondary` boxes and `border-border` chips turn
       * translucent, `bg-accent` dots take the ink. For the light variants
       * (`outline`, `muted`).
       */
      interactive: [
        // Hovered often while scrolling a grid: a quick colour change only.
        'transition-colors duration-150 ease-out',
        '**:transition-colors **:duration-150 **:ease-out',
        // Hover. Tailwind only applies `hover:` on hover-capable pointers.
        'hover:border-accent hover:bg-accent',
        'hover:text-white dark:hover:text-neutral-950',
        'hover:**:text-inherit',
        'hover:[&_.bg-secondary]:bg-white/15 dark:hover:[&_.bg-secondary]:bg-black/10',
        'hover:[&_.border-border]:border-current/30',
        'hover:[&_.bg-accent]:bg-current',
        // Keyboard focus on a link or button inside.
        'has-[:focus-visible]:border-accent has-[:focus-visible]:bg-accent',
        'has-[:focus-visible]:text-white dark:has-[:focus-visible]:text-neutral-950',
        'has-[:focus-visible]:**:text-inherit',
        'has-[:focus-visible]:[&_.bg-secondary]:bg-white/15 dark:has-[:focus-visible]:[&_.bg-secondary]:bg-black/10',
        'has-[:focus-visible]:[&_.border-border]:border-current/30',
        'has-[:focus-visible]:[&_.bg-accent]:bg-current',
      ],
      /**
       * The card lifts onto a soft shadow and keeps its colours, for dense
       * grids of content cards (podcast episodes, tools).
       */
      shadow: [
        'transition-shadow duration-200 ease-out',
        'hover:shadow-[0_2px_4px_rgba(0,0,0,0.04),0_16px_32px_-12px_rgba(15,23,43,0.25)]',
        'has-[:focus-visible]:shadow-[0_2px_4px_rgba(0,0,0,0.04),0_16px_32px_-12px_rgba(15,23,43,0.25)]',
        'dark:hover:shadow-[0_16px_32px_-12px_rgba(0,0,0,0.6)]',
        'dark:has-[:focus-visible]:shadow-[0_16px_32px_-12px_rgba(0,0,0,0.6)]',
      ],
    },
    padding: {
      none: '',
      sm: 'p-5',
      md: 'p-6',
      lg: 'p-6 md:p-8',
      xl: 'p-6 md:p-10',
    },
    radius: {
      /** Cards in a grid. The default. */
      xl: 'rounded-xl',
      /** Large standalone panels: pricing, final CTA, agency-page cards. */
      '2xl': 'rounded-2xl',
    },
    variant: {
      /** The default card: border on the card colour. */
      outline: ['border-border', 'bg-card', ...ink],
      /** Recessed box inside another surface. */
      muted: ['border-border', 'bg-secondary/50', ...ink],
      /**
       * Brand blue outline on the card colour: the recommended option, the
       * one you argue for. Border plus ring reads as one 2px edge; the real
       * border keeps it in forced-colors mode, which drops the ring.
       */
      primary: ['border-primary', 'bg-card', 'ring-1', 'ring-primary', ...ink],
      /** Brand purple tint: recommendation, guarantee, key takeaway. */
      accent: ['border-accent/30', 'bg-accent/5', ...ink],
      /** Dark navy panel with white copy, for a result or a key figure. */
      inverse: [
        'border-slate-900',
        'bg-slate-900',
        'text-white',
        'dark:border-slate-700',
      ],
      /** Warning or “don't” box. */
      destructive: ['border-destructive/30', 'bg-destructive/5', ...ink],
      /** Good fit, success state. */
      success: [
        'border-green-600/20',
        'bg-green-50',
        'dark:border-green-400/30',
        'dark:bg-green-900/20',
        ...ink,
      ],
    },
  },
});

export interface SurfaceProps
  extends
    React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof surfaceVariants> {
  as?: React.ElementType;
}

/**
 * Bordered panel on the theme tokens: every card and box on the site.
 * `variant` picks the look (`outline`, `muted`, `primary`, `accent`,
 * `inverse`, `destructive`, `success`); `gradient` turns `primary` or
 * `accent` into a filled call-to-action block. `padding`, `radius`,
 * `elevation` and `transition` (`interactive` accent fill or `shadow` lift
 * on hover) adjust the frame. It is also a hover area: an `AnimatedIcon`
 * inside plays when the surface is hovered.
 */
export function Surface({
  as: Element = 'div',
  className,
  elevation,
  gradient,
  padding,
  radius,
  transition,
  variant,
  ...props
}: SurfaceProps) {
  return (
    <Element
      {...{ [ANIMATE_ICONS_ATTRIBUTE]: '' }}
      className={cn(
        surfaceVariants({
          elevation,
          gradient,
          padding,
          radius,
          transition,
          variant,
        }),
        className,
      )}
      {...props}
    />
  );
}

export default Surface;
