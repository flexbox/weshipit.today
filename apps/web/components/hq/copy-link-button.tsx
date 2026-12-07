'use client';

import { Icon } from '@weshipit/ui';
import { CheckIcon, ClipboardDocumentIcon } from '@heroicons/react/20/solid';
import { useEffect, useState } from 'react';

/**
 * Icon button that copies a site path as a full URL (origin + path),
 * ready to paste in a post or an email.
 */
export function CopyLinkButton({ path }: { path: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    if (state === 'idle') return;
    const timer = setTimeout(() => setState('idle'), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${path}`);
      setState('copied');
    } catch {
      setState('failed');
    }
  }

  const label =
    state === 'copied'
      ? 'Lien copié'
      : state === 'failed'
        ? 'Copie impossible'
        : 'Copier le lien';

  return (
    <>
      <button
        type="button"
        onClick={copy}
        title={label}
        aria-label={label}
        className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
      >
        {state === 'copied' ? (
          <Icon icon={CheckIcon} size="sm" tone="success" />
        ) : (
          <ClipboardDocumentIcon className="size-4" aria-hidden="true" />
        )}
      </button>
      <span role="status" className="sr-only">
        {state === 'copied' ? 'Lien copié' : ''}
      </span>
    </>
  );
}
