'use client';

import { ChevronDownIcon } from '@heroicons/react/20/solid';
import {
  Dropdown,
  DropdownButton,
  DropdownItem,
  DropdownMenu,
} from '@weshipit/ui/dropdown/dropdown';
import { useId } from 'react';
import {
  BUSINESS_STATUSES,
  STATUS_LABELS,
} from '../../../utils/hq/businesses/model';
import { Spinner } from '../spinner';
import { ActForm, usePendingIntent } from './buttons';

/**
 * "Changer le statut": sets the status by hand, when the buttons don't fit
 * what happened (a reply by phone, a business already in talks). "Écartée"
 * is left to `DisqualifyForm`, which asks for the reason.
 */
export function StatusMenu({
  businessId,
  returnTo,
  status,
}: {
  businessId: string;
  returnTo: string;
  status: string;
}) {
  const formId = useId();
  return (
    <ActForm id={formId} returnTo={returnTo} businessId={businessId}>
      <input type="hidden" name="intent" />
      <StatusDropdown formId={formId} status={status} />
    </ActForm>
  );
}

function submit(formId: string, intent: string) {
  const form = document.getElementById(formId);
  if (!(form instanceof HTMLFormElement)) return;
  const field = form.elements.namedItem('intent');
  if (field instanceof HTMLInputElement) field.value = intent;
  form.requestSubmit();
}

function StatusDropdown({
  formId,
  status,
}: {
  formId: string;
  status: string;
}) {
  const pending = usePendingIntent();
  const choices = BUSINESS_STATUSES.filter(
    (choice) => choice !== status && choice !== 'disqualified',
  );
  return (
    <Dropdown>
      <DropdownButton
        aria-disabled={pending !== null}
        className="gap-1.5 aria-disabled:cursor-wait aria-disabled:opacity-70"
      >
        {pending !== null && <Spinner />}
        Changer le statut
        <ChevronDownIcon
          className="-mr-0.5 size-4 shrink-0 opacity-60"
          aria-hidden="true"
        />
      </DropdownButton>
      <DropdownMenu>
        {choices.map((choice) => (
          <DropdownItem
            key={choice}
            disabled={pending !== null}
            // The menu is portaled out of the form, and closing it can unmount
            // the item before a native submit: the form is sent by hand.
            onClick={() => submit(formId, `set_status:${choice}`)}
          >
            {STATUS_LABELS[choice]}
          </DropdownItem>
        ))}
      </DropdownMenu>
    </Dropdown>
  );
}
