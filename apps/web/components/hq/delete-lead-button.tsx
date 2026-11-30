'use client';

import { TrashIcon } from '@heroicons/react/20/solid';
import { Button } from '@weshipit/ui/button/button';

/** The only interactive part of the leads table: it asks before deleting. */
export function DeleteLeadButton({
  email,
  id,
  returnTo,
}: {
  id: string;
  email: string;
  returnTo: string;
}) {
  return (
    <form
      method="post"
      action="/api/hq/delete-lead"
      onSubmit={(event) => {
        if (!window.confirm(`Supprimer ${email} ? C’est définitif.`)) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="returnTo" value={returnTo} />
      <Button
        as="button"
        size="sm"
        variant="ghost"
        aria-label={`Supprimer ${email}`}
        title="Supprimer"
        className="text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400"
      >
        <TrashIcon className="size-4" aria-hidden="true" />
      </Button>
    </form>
  );
}
