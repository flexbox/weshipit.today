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
    /** Accent border on hover, for surfaces that link somewhere. */
    interactive: {
      true: ['transition-colors', 'hover:border-accent/50'],
    },
    padding: {
      none: '',
      sm: 'p-5',
      md: 'p-6',
      lg: 'p-6 md:p-8',
      xl: 'p-6 md:p-10',
    },
    radius: {
      xl: 'rounded-xl',
      '2xl': 'rounded-2xl',
      /** The large cards of the agency pages (formerly `Card`). */
      '3xl': 'rounded-3xl',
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
 * `elevation` and `interactive` adjust the frame. It is also a hover area:
 * an `AnimatedIcon` inside plays when the surface is hovered.
 */
export function Surface({
  as: Element = 'div',
  className,
  elevation,
  gradient,
  interactive,
  padding,
  radius,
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
          interactive,
          padding,
          radius,
          variant,
        }),
        className,
      )}
      {...props}
    />
  );
}

export default Surface;
