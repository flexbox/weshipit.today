import { buttonVariants } from '@weshipit/ui/button/button';
import type { ComponentProps } from 'react';

type Variant = 'outline' | 'ghost' | 'primary';

/**
 * A submit button of a Businesses form: its `intent` tells the action route
 * what was clicked, so one form can carry several buttons.
 */
export function ActButton({
  children,
  className,
  intent,
  size,
  variant = 'outline',
  ...props
}: Omit<ComponentProps<'button'>, 'name' | 'value' | 'type'> & {
  intent: string;
  variant?: Variant;
  size?: 'sm' | 'md' | 'lg';
}) {
  return (
    <button
      type="submit"
      name="intent"
      value={intent}
      className={buttonVariants({ className, size, variant })}
      {...props}
    >
      {children}
    </button>
  );
}

/** Hidden fields every Businesses form sends along. */
export function ActFields({
  actionId,
  businessId,
  contactId,
  returnTo,
}: {
  returnTo: string;
  businessId?: string;
  actionId?: string;
  contactId?: string;
}) {
  return (
    <>
      <input type="hidden" name="returnTo" value={returnTo} />
      {businessId && (
        <input type="hidden" name="businessId" value={businessId} />
      )}
      {actionId && <input type="hidden" name="actionId" value={actionId} />}
      {contactId && <input type="hidden" name="contactId" value={contactId} />}
    </>
  );
}

export const ACT_URL = '/api/hq/businesses/act';
