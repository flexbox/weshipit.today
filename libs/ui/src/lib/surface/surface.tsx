import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

export const surfaceVariants = cva('border', {
  defaultVariants: {
    elevation: 'flat',
    padding: 'md',
    radius: 'xl',
    tone: 'default',
  },
  variants: {
    elevation: {
      flat: '',
      /** Soft drop shadow, for cards that sit on a tinted band. */
      raised:
        'shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(15,23,43,0.18)]',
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
    },
    tone: {
      default: ['border-border', 'bg-card'],
      /** Highlighted box: recommendation, guarantee, key takeaway. */
      accent: ['border-accent/30', 'bg-accent/5'],
      /** Warning or “don't” box. */
      destructive: ['border-destructive/30', 'bg-destructive/5'],
      /** Recessed box inside another surface. */
      muted: ['border-border', 'bg-secondary/50'],
      /** Dark navy panel with white text, for a result or a key figure. */
      inverse: ['border-slate-900', 'bg-slate-900', 'text-white'],
      /** Brand blue outline: the recommended plan, the option you argue for. */
      primary: [
        'border-blue-600',
        'bg-card',
        'ring-1',
        'ring-blue-600',
        'dark:border-blue-500',
        'dark:ring-blue-500',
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
 * Bordered panel on the theme tokens, the box every landing section is built
 * from. `tone` picks the fill: `default` (card), `accent`, `destructive`, `muted`, `primary` (blue outline), `inverse` (dark panel). `elevation="raised"` adds a soft shadow. Unlike `<Card>` (slate palette, rounded-3xl), it follows the theme
 * tokens (`--card`, `--border`, `--accent`).
 */
export function Surface({
  as: Element = 'div',
  className,
  elevation,
  interactive,
  padding,
  radius,
  tone,
  ...props
}: SurfaceProps) {
  return (
    <Element
      className={cn(
        surfaceVariants({ elevation, interactive, padding, radius, tone }),
        className,
      )}
      {...props}
    />
  );
}

export default Surface;
