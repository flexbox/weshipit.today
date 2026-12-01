'use client';

import { ArrowPathIcon } from '@heroicons/react/20/solid';
import { Button } from '@weshipit/ui/button/button';
import { useEffect, useState } from 'react';
import { Spinner } from './spinner';

/**
 * The /hq/metrics "Rafraîchir" button. A refresh fetches six sources and
 * takes a few seconds, so the button spins until the page reloads.
 */
export function RefreshButton() {
  const [pending, setPending] = useState(false);

  // Back button after a submit: the page comes back from bfcache still pending.
  useEffect(() => {
    const reset = (event: PageTransitionEvent) => {
      if (event.persisted) setPending(false);
    };
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);

  return (
    <form
      method="post"
      action="/api/hq/metrics"
      aria-busy={pending}
      onSubmit={(event) => {
        if (pending) event.preventDefault();
        else setPending(true);
      }}
    >
      <input type="hidden" name="action" value="refresh" />
      <Button
        as="button"
        variant="primary"
        size="lg"
        aria-disabled={pending}
        className="gap-1.5 aria-disabled:cursor-wait aria-disabled:opacity-70"
      >
        {pending ? (
          <Spinner />
        ) : (
          <ArrowPathIcon className="size-4" aria-hidden="true" />
        )}
        {pending ? 'Récupération…' : 'Rafraîchir'}
      </Button>
    </form>
  );
}
