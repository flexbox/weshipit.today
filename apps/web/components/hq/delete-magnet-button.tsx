'use client';

import { TrashIcon } from '@heroicons/react/20/solid';
import { Button } from '@weshipit/ui/button/button';

/** On the magnet edit page: asks before deleting. */
export function DeleteMagnetButton({
  id,
  title,
}: {
  id: string;
  title: string;
}) {
  return (
    <form
      method="post"
      action="/api/hq/delete-magnet"
      onSubmit={(event) => {
        if (!window.confirm(`Supprimer « ${title} » ? C’est définitif.`)) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <Button
        as="button"
        size="sm"
        variant="outline"
        className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
      >
        <TrashIcon className="size-4" aria-hidden="true" />
        Supprimer le magnet
      </Button>
    </form>
  );
}
