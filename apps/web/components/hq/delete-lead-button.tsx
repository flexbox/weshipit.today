'use client';

import { TrashIcon } from '@heroicons/react/20/solid';
import { Button } from '@weshipit/ui/button/button';

/** In the lead sheet footer: asks before deleting. */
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
        variant="outline"
        className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
      >
        <TrashIcon className="size-4" aria-hidden="true" />
        Supprimer le lead
      </Button>
    </form>
  );
}
