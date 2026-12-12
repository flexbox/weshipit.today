import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

/**
 * A word set like a code editor's syntax highlight: saturated text on a pale
 * block of the same colour. Use it for the one word a heading turns on, or as
 * a label above a heading instead of a pill `Badge`.
 */
export const highlightVariants = cva(
  [
    'rounded-[0.12em]',
    'px-[0.18em]',
    'box-decoration-clone',
    // Reset the browser's yellow <mark>.
    'bg-transparent',
    'text-inherit',
  ],
  {
    defaultVariants: {
      tone: 'accent',
    },
    variants: {
      tone: {
        /** Theme accent (`--accent`). */
        accent: ['bg-accent/10', 'text-accent', 'dark:bg-accent/20'],
        blue: [
          'bg-blue-100/80',
          'text-blue-600',
          'dark:bg-blue-400/15',
          'dark:text-blue-300',
        ],
        purple: [
          'bg-violet-100',
          'text-violet-600',
          'dark:bg-violet-400/15',
          'dark:text-violet-300',
        ],
        yellow: [
          'bg-amber-100',
          'text-amber-600',
          'dark:bg-amber-400/15',
          'dark:text-amber-300',
        ],
        green: [
          'bg-emerald-100',
          'text-emerald-600',
          'dark:bg-emerald-400/15',
          'dark:text-emerald-300',
        ],
        orange: [
          'bg-orange-100',
          'text-orange-600',
          'dark:bg-orange-400/15',
          'dark:text-orange-300',
        ],
        red: [
          'bg-red-100',
          'text-red-600',
          'dark:bg-red-400/15',
          'dark:text-red-300',
        ],
      },
    },
  },
);

export interface HighlightProps
  extends
    React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof highlightVariants> {
  /** `mark` by default; pass `span` when the word is not a highlight of meaning. */
  as?: 'mark' | 'span';
  children: React.ReactNode;
}

export function Highlight({
  as: Element = 'mark',
  children,
  className,
  tone,
  ...rest
}: HighlightProps) {
  return (
    <Element className={cn(highlightVariants({ tone }), className)} {...rest}>
      {children}
    </Element>
  );
}
