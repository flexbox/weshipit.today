'use client';

import * as Headless from '@headlessui/react';
import Link from 'next/link';
import type React from 'react';
import { Button } from '../button/button';
import { cn } from '../utils/cn';

/**
 * A menu opened from a button, on Headless UI's `Menu`. Same parts and names
 * as Catalyst's dropdown (`Dropdown`, `DropdownButton`, `DropdownMenu`,
 * `DropdownItem`…), drawn with the design system's tokens.
 *
 * The menu is portaled out of the page when anchored: an item that submits a
 * form must name it with the `form` attribute.
 */
export function Dropdown(props: Headless.MenuProps) {
  return <Headless.Menu {...props} />;
}

/** The button that opens the menu: an outline `Button` unless `as` says otherwise. */
export function DropdownButton<T extends React.ElementType = typeof Button>({
  as = Button as T,
  ...props
}: { className?: string } & Omit<Headless.MenuButtonProps<T>, 'className'>) {
  return (
    <Headless.MenuButton
      as={as}
      {...(as === Button ? { variant: 'outline' } : {})}
      {...props}
    />
  );
}

export function DropdownMenu({
  anchor = 'bottom start',
  className,
  ...props
}: { className?: string } & Omit<Headless.MenuItemsProps, 'as' | 'className'>) {
  return (
    <Headless.MenuItems
      {...props}
      transition
      anchor={anchor}
      className={cn(
        // Anchor positioning
        '[--anchor-gap:--spacing(2)] [--anchor-padding:--spacing(1)]',
        // Base: 10px = the items' 6px radius + the 4px padding.
        'isolate z-50 w-max min-w-40 rounded-[10px] p-1',
        // An edge for forced-colors mode, which drops the ring below.
        'outline outline-transparent focus:outline-hidden',
        // A menu taller than the screen scrolls, without scrolling the page.
        'overflow-y-auto overscroll-contain',
        'bg-white dark:bg-slate-800',
        'shadow-lg ring-1 ring-slate-900/10 dark:ring-white/10 dark:ring-inset',
        // Items share columns: icon, label, shortcut.
        'supports-[grid-template-columns:subgrid]:grid supports-[grid-template-columns:subgrid]:grid-cols-[auto_1fr_1.5rem_0.5rem_auto]',
        // Opens at once, fades out quickly.
        'transition data-closed:data-leave:opacity-0 data-leave:duration-100 data-leave:ease-in motion-reduce:transition-none',
        className,
      )}
    />
  );
}

const itemClasses = [
  'group cursor-default rounded-md px-3 py-1.5 focus:outline-hidden',
  'text-left text-sm/6 text-slate-900 dark:text-white forced-colors:text-[CanvasText]',
  // Same fill as a primary button.
  'data-focus:bg-primary data-focus:text-white dark:data-focus:bg-blue-700',
  'data-disabled:opacity-50',
  'forced-color-adjust-none forced-colors:data-focus:bg-[Highlight] forced-colors:data-focus:text-[HighlightText] forced-colors:data-focus:*:data-[slot=icon]:text-[HighlightText]',
  // Subgrid when the menu has one, an explicit grid otherwise.
  'col-span-full grid grid-cols-[auto_1fr_1.5rem_0.5rem_auto] items-center supports-[grid-template-columns:subgrid]:grid-cols-subgrid',
  // Icons
  '*:data-[slot=icon]:col-start-1 *:data-[slot=icon]:row-start-1 *:data-[slot=icon]:mr-2 *:data-[slot=icon]:-ml-0.5 *:data-[slot=icon]:size-4',
  '*:data-[slot=icon]:text-slate-500 data-focus:*:data-[slot=icon]:text-white dark:*:data-[slot=icon]:text-slate-400',
];

type ItemProps = { className?: string } & (
  | ({ href?: never } & Omit<
      Headless.MenuItemProps<'button'>,
      'as' | 'className'
    >)
  | ({ href: string } & Omit<
      Headless.MenuItemProps<typeof Link>,
      'as' | 'className'
    >)
);

/** A button, or a link with `href`. Pass `type="submit"` to send a form. */
export function DropdownItem({ className, ...props }: ItemProps) {
  const classes = cn(itemClasses, className);
  return typeof props.href === 'string' ? (
    <Headless.MenuItem as={Link} {...props} className={classes} />
  ) : (
    <Headless.MenuItem
      as="button"
      type="button"
      {...props}
      className={classes}
    />
  );
}

export function DropdownHeader({
  className,
  ...props
}: React.ComponentPropsWithoutRef<'div'>) {
  return (
    <div {...props} className={cn('col-span-5 px-3 pt-2.5 pb-1', className)} />
  );
}

export function DropdownSection({
  className,
  ...props
}: { className?: string } & Omit<
  Headless.MenuSectionProps,
  'as' | 'className'
>) {
  return (
    <Headless.MenuSection
      {...props}
      className={cn(
        'col-span-full supports-[grid-template-columns:subgrid]:grid supports-[grid-template-columns:subgrid]:grid-cols-[auto_1fr_1.5rem_0.5rem_auto]',
        className,
      )}
    />
  );
}

export function DropdownHeading({
  className,
  ...props
}: { className?: string } & Omit<
  Headless.MenuHeadingProps,
  'as' | 'className'
>) {
  return (
    <Headless.MenuHeading
      {...props}
      className={cn(
        'col-span-full grid grid-cols-[1fr_auto] gap-x-12 px-3 pt-2 pb-1 text-xs/5 font-medium text-slate-500 dark:text-slate-400',
        className,
      )}
    />
  );
}

export function DropdownDivider({
  className,
  ...props
}: { className?: string } & Omit<
  Headless.MenuSeparatorProps,
  'as' | 'className'
>) {
  return (
    <Headless.MenuSeparator
      {...props}
      className={cn(
        'col-span-full mx-3 my-1 h-px border-0 bg-slate-900/5 dark:bg-white/10 forced-colors:bg-[CanvasText]',
        className,
      )}
    />
  );
}

export function DropdownLabel({
  className,
  ...props
}: React.ComponentPropsWithoutRef<'div'>) {
  return (
    <div
      {...props}
      data-slot="label"
      className={cn('col-start-2 row-start-1', className)}
    />
  );
}

export function DropdownDescription({
  className,
  ...props
}: { className?: string } & Omit<
  Headless.DescriptionProps,
  'as' | 'className'
>) {
  return (
    <Headless.Description
      data-slot="description"
      {...props}
      className={cn(
        'col-span-2 col-start-2 row-start-2 text-xs/5 text-slate-500 group-data-focus:text-white dark:text-slate-400 forced-colors:group-data-focus:text-[HighlightText]',
        className,
      )}
    />
  );
}

export function DropdownShortcut({
  className,
  keys,
  ...props
}: { keys: string | string[]; className?: string } & Omit<
  Headless.DescriptionProps<'kbd'>,
  'as' | 'className'
>) {
  return (
    <Headless.Description
      as="kbd"
      {...props}
      className={cn('col-start-5 row-start-1 flex justify-self-end', className)}
    >
      {(Array.isArray(keys) ? keys : keys.split('')).map((char, index) => (
        <kbd
          key={index}
          className={cn(
            'min-w-[2ch] text-center font-sans text-slate-400 capitalize group-data-focus:text-white forced-colors:group-data-focus:text-[HighlightText]',
            // A key name longer than one character ("Tab") gets room.
            index > 0 && char.length > 1 && 'pl-1',
          )}
        >
          {char}
        </kbd>
      ))}
    </Headless.Description>
  );
}
