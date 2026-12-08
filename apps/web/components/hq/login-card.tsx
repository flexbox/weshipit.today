'use client';

import { Button } from '@weshipit/ui/button/button';
import { Surface } from '@weshipit/ui/surface/surface';
import { useEffect, useState } from 'react';
import { Spinner } from './spinner';

export type LoginError = 'link' | 'send';

const ERRORS: Record<LoginError, string> = {
  link: 'Lien invalide ou expiré. Recommence.',
  send: 'Le lien n’a pas pu partir. Réessaie dans quelques minutes.',
};

/**
 * Magic-link sign-in card for /hq/login. The form posts natively to
 * /api/hq/login; `pending` only covers the time until the redirect lands.
 */
export function LoginCard({
  error = null,
  sent = false,
}: {
  sent?: boolean;
  error?: LoginError | null;
}) {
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
    <Surface padding="lg" radius="2xl" className="overflow-hidden">
      <h1 className="mb-6 text-xl font-semibold text-slate-900 dark:text-white">
        HQ
      </h1>
      {sent ? (
        <p role="status" className="text-slate-700 dark:text-slate-300">
          Si cette adresse est la bonne, le lien de connexion vient de partir.
          Rien reçu dans une minute ? Recommence.
        </p>
      ) : (
        <form
          method="post"
          action="/api/hq/login"
          className="space-y-4"
          aria-busy={pending}
          onSubmit={(event) => {
            if (pending) event.preventDefault();
            else setPending(true);
          }}
          // ⌘/Ctrl + Enter submits too; requestSubmit keeps validation and onSubmit.
          onKeyDown={(event) => {
            if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              event.currentTarget.requestSubmit();
            }
          }}
        >
          <label
            htmlFor="hq-email"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Email
          </label>
          <input
            id="hq-email"
            name="email"
            type="email"
            required
            readOnly={pending}
            autoComplete="email"
            aria-invalid={error === 'send' || undefined}
            aria-describedby={error ? 'hq-login-error' : undefined}
            className="w-full rounded-md border-0 px-3.5 py-2.5 text-slate-900 ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-blue-600 read-only:opacity-60 dark:bg-white/5 dark:text-white dark:ring-white/10"
          />
          <Button
            as="button"
            variant="primary"
            size="lg"
            aria-disabled={pending}
            className="w-full justify-center gap-2 aria-disabled:cursor-wait aria-disabled:opacity-70"
          >
            {pending && <Spinner />}
            {pending ? 'Envoi du lien…' : 'Recevoir le lien'}
          </Button>
          {error && !pending && (
            <p
              id="hq-login-error"
              role="alert"
              className="text-sm text-red-600 dark:text-red-400"
            >
              {ERRORS[error]}
            </p>
          )}
        </form>
      )}
    </Surface>
  );
}
