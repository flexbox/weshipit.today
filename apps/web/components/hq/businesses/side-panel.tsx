'use client';

import {
  Description,
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from '@headlessui/react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { buttonVariants } from '@weshipit/ui/button/button';
import { type ReactNode, useState } from 'react';

/**
 * A header button that opens a sheet from the right, like the lead sheet.
 * The content comes from the server page; a form in it posts and reloads
 * the page, which closes the sheet.
 */
export function SidePanel({
  children,
  description,
  icon,
  label,
  title = label,
}: {
  /** The button's text. */
  label: string;
  /** Shown before the label. An element: a server page can't pass a function. */
  icon?: ReactNode;
  /** The sheet's title; the label by default. */
  title?: string;
  description?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={buttonVariants({
          className: 'gap-1.5',
          size: 'lg',
          variant: 'outline',
        })}
      >
        {icon}
        {label}
      </button>
      <Dialog open={open} onClose={close} className="relative z-50">
        <DialogBackdrop
          transition
          className="fixed inset-0 bg-black/30 transition data-closed:opacity-0 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in"
        />
        <div className="pointer-events-none fixed inset-0 flex justify-end sm:p-2">
          <DialogPanel
            transition
            className="pointer-events-auto flex h-full w-full flex-col bg-white shadow-xl ring-1 ring-slate-950/5 transition duration-300 ease-out data-closed:opacity-0 data-leave:duration-200 data-leave:ease-in sm:max-w-lg sm:rounded-lg motion-safe:data-closed:translate-x-full dark:bg-slate-900 dark:ring-white/10"
          >
            <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4">
              <div className="min-w-0">
                <DialogTitle
                  as="h2"
                  className="text-base font-semibold text-slate-900 dark:text-white"
                >
                  {title}
                </DialogTitle>
                {description && (
                  <Description className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {description}
                  </Description>
                )}
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Fermer"
                className="-mt-1 -mr-2 shrink-0 cursor-pointer rounded-lg p-2 text-slate-500 hover:bg-slate-950/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white"
              >
                <XMarkIcon className="size-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain px-6 pb-6">
              {children}
            </div>
          </DialogPanel>
        </div>
      </Dialog>
    </>
  );
}
