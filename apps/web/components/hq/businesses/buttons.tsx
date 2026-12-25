'use client';

import { ChevronDownIcon } from '@heroicons/react/20/solid';
import { buttonVariants } from '@weshipit/ui/button/button';
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import { Spinner } from '../spinner';

/**
 * The forms and buttons of the Businesses screens. They behave like the
 * other HQ forms (refresh-button.tsx, lead-sheet.tsx): once a button is
 * clicked it spins, and a second click does nothing until the page comes
 * back.
 */

const ACT_URL = '/api/hq/businesses/act';

/** The `intent` being sent, or null while the form is at rest. */
const PendingIntent = createContext<string | null>(null);

/** The `intent` its `ActForm` is sending, for a control drawn outside `ActButton`. */
export const usePendingIntent = () => useContext(PendingIntent);

type Variant = 'outline' | 'ghost' | 'primary';
type Size = 'sm' | 'md' | 'lg';

/**
 * A form that posts to the Businesses action route. The hidden fields say
 * which business, action or contact the buttons inside act on.
 */
export function ActForm({
  actionId,
  businessId,
  children,
  confirm,
  contactId,
  returnTo,
  ...props
}: Omit<ComponentProps<'form'>, 'action' | 'method' | 'onSubmit'> & {
  returnTo: string;
  businessId?: string;
  actionId?: string;
  contactId?: string;
  /** Asked before sending, for an action that can't be undone. */
  confirm?: string;
}) {
  const [pending, setPending] = useState<string | null>(null);

  // Back button after a submit: the page comes back from bfcache still pending.
  useEffect(() => {
    const reset = (event: PageTransitionEvent) => {
      if (event.persisted) setPending(null);
    };
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);

  return (
    <form
      {...props}
      method="post"
      action={ACT_URL}
      aria-busy={pending !== null}
      onSubmit={(event) => {
        if (pending !== null || (confirm && !window.confirm(confirm))) {
          event.preventDefault();
          return;
        }
        const submitter = (event.nativeEvent as SubmitEvent)
          .submitter as HTMLButtonElement | null;
        // A button that opens another tab leaves this page as it is.
        if (submitter?.formTarget === '_blank') return;
        setPending(submitter?.value ?? '');
      }}
    >
      <input type="hidden" name="returnTo" value={returnTo} />
      {businessId && (
        <input type="hidden" name="businessId" value={businessId} />
      )}
      {actionId && <input type="hidden" name="actionId" value={actionId} />}
      {contactId && <input type="hidden" name="contactId" value={contactId} />}
      <PendingIntent.Provider value={pending}>
        {children}
      </PendingIntent.Provider>
    </form>
  );
}

/**
 * A submit button of an `ActForm`: its `intent` tells the action route what
 * was clicked, so one form can carry several buttons. While its form is
 * being sent, the clicked button spins and every button of the form waits.
 */
export function ActButton({
  children,
  className = '',
  icon,
  intent,
  pendingLabel,
  size,
  tone,
  variant = 'outline',
  ...props
}: Omit<ComponentProps<'button'>, 'name' | 'value' | 'type'> & {
  intent: string;
  variant?: Variant;
  size?: Size;
  /**
   * Shown before the label; the spinner takes its place while sending. An
   * element, not a component: a server page can't hand a function over.
   */
  icon?: ReactNode;
  /** Replaces the label while sending, for an action that takes a while. */
  pendingLabel?: string;
  /** `danger` for an action that can't be undone. */
  tone?: 'danger';
}) {
  const pending = useContext(PendingIntent);
  const sending = pending === intent;
  return (
    <button
      type="submit"
      name="intent"
      value={intent}
      aria-disabled={pending !== null}
      className={buttonVariants({
        className: `gap-1.5 aria-disabled:cursor-wait aria-disabled:opacity-70 ${
          tone === 'danger'
            ? // Forced: the outline variant sets its own text colour, and
              // which of the two classes wins is up to the stylesheet's order.
              'text-red-600! hover:text-red-700! dark:text-red-400! dark:hover:text-red-300!'
            : ''
        } ${className}`,
        size,
        variant,
      })}
      {...props}
    >
      {sending ? <Spinner /> : icon}
      {sending && pendingLabel ? pendingLabel : children}
    </button>
  );
}

/**
 * A button that opens a small form under it, for an action that needs one
 * or two fields first. A native `<details>`: it works without JavaScript
 * and with the keyboard.
 */
export function Disclosure({
  children,
  className = '',
  icon,
  label,
  size = 'sm',
}: {
  label: string;
  children: ReactNode;
  /** An element shown before the label. */
  icon?: ReactNode;
  size?: Size;
  className?: string;
}) {
  return (
    <details className={`group ${className}`}>
      <summary
        className={buttonVariants({
          className: 'list-none gap-1.5 [&::-webkit-details-marker]:hidden',
          size,
          variant: 'outline',
        })}
      >
        {icon}
        {label}
        <ChevronDownIcon
          className="size-4 shrink-0 opacity-60 group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <div className="mt-3">{children}</div>
    </details>
  );
}
