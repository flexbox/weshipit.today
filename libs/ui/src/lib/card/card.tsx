import { cva, type VariantProps } from 'class-variance-authority';
import { ANIMATE_ICONS_ATTRIBUTE } from '../icon/icon';

export interface CardProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof card> {}

const card = cva(
  [
    'overflow-hidden',
    'rounded-3xl',
    // Forced-colors mode drops the ring (a box-shadow): draw a real edge
    // there only, so pages passing border-* colors see no change.
    'forced-colors:border',
    'bg-white dark:bg-slate-900',
    'ring-1',
    'ring-slate-200 dark:ring-slate-800',
    'text-slate-900 dark:text-white',
    'transition-shadow',
    'duration-300',
    'ease-in-out',
  ],
  {
    defaultVariants: {
      size: 'md',
    },
    variants: {
      shadow: {
        light: [
          'shadow-md',
          'hover:shadow-slate-400',
          'dark:shadow-md',
          'dark:shadow-slate-400',
        ],
      },
      size: {
        sm: ['p-4 !rounded-2xl'],
        md: ['p-6'],
        lg: ['p-8'],
        xl: ['p-16'],
      },
      variant: {
        featured: [
          '!bg-slate-900 dark:!bg-white',
          '!ring-slate-800 dark:!ring-slate-700',
          '!text-white dark:!text-slate-900',
        ],
        /** Brand primary (blue) gradient, for CTA blocks. */
        primary: [
          'text-white',
          'bg-gradient-to-tr from-blue-600 to-cyan-300',
          'dark:bg-gradient-to-bl dark:from-blue-900 dark:to-slate-900',
          'ring-white/20 dark:ring-emerald-200/20',
        ],
        /** Brand accent (purple) gradient; `--accent` is its middle stop. */
        accent: [
          'text-white',
          'bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-400',
          'dark:bg-gradient-to-bl dark:from-pink-900 dark:via-purple-900 dark:to-slate-900',
          'ring-white/20',
        ],
        'gradient-purple': [
          'bg-gradient-to-tr from-slate-200 to-white',
          'dark:bg-gradient-to-bl dark:from-blue-900 dark:to-slate-900',
          'dark:ring-white/20',
          'ring-blue-200/20',
          'text-slate-900 dark:text-slate-100',
        ],
        green: [
          '!bg-green-50 dark:!bg-green-900/20',
          '!ring-green-600/20 dark:!ring-green-400/30',
          'text-slate-900 dark:text-slate-100',
        ],
        link: [
          'cursor-pointer hover:shadow-lg',
          'text-slate-900 dark:text-slate-100',
        ],
        red: [
          '!bg-red-50 dark:!bg-red-900/20',
          '!ring-red-600/20 dark:!ring-red-400/30',
          'text-slate-900 dark:text-slate-100',
        ],
      },
    },
  },
);

export function Card({
  className,
  shadow,
  size,
  variant,
  ...props
}: CardProps) {
  return (
    <div
      {...{ [ANIMATE_ICONS_ATTRIBUTE]: '' }}
      className={card({ className, shadow, size, variant })}
      {...props}
    />
  );
}

export default Card;
