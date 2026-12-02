'use client';

import { useEffect, useState } from 'react';

import {
  blueskyPost,
  linkedInPost,
  type ShareCopy,
  xPost,
} from '../lib/share-text';

interface ShareActionsProps {
  /** Template for the prefilled social posts. */
  copy: ShareCopy;
  disabled?: boolean;
  /** File name of the downloaded image. */
  filename?: string;
  /** Path of the share image, e.g. `/api/og?…&format=square`. */
  imagePath: string;
  /** Path of the public page, e.g. `/g?…`. */
  sharePath: string;
}

const buttonClass =
  'rounded-full border border-white/10 px-4 py-2 text-sm font-medium text-zinc-200 transition-colors hover:border-white/30 hover:text-white aria-disabled:pointer-events-none aria-disabled:opacity-40';

export function ShareActions({
  copy,
  disabled,
  filename = 'my-9-frameworks.png',
  imagePath,
  sharePath,
}: ShareActionsProps) {
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState('');
  useEffect(() => setOrigin(window.location.origin), []);
  const shareUrl = `${origin}${sharePath}`;
  const x = xPost(copy, shareUrl);
  const linkedIn = linkedInPost(copy, shareUrl);
  const bluesky = blueskyPost(copy, shareUrl);

  async function copyLink() {
    if (disabled) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <a
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : undefined}
        className="rounded-full bg-accent px-5 py-2 text-sm font-semibold text-page transition-transform hover:-translate-y-0.5 aria-disabled:pointer-events-none aria-disabled:opacity-40"
        download={filename}
        href={imagePath}
      >
        Download PNG
      </a>
      <button
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : undefined}
        className={buttonClass}
        onClick={copyLink}
        type="button"
      >
        {copied ? 'Copied ✓' : 'Copy link'}
      </button>
      <a
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : undefined}
        className={buttonClass}
        href={`https://x.com/intent/post?text=${encodeURIComponent(x.text)}&url=${encodeURIComponent(x.url ?? '')}`}
        rel="noreferrer"
        target="_blank"
      >
        Post on X
      </a>
      <a
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : undefined}
        className={buttonClass}
        // share-offsite ignores text; the feed composer accepts it.
        href={`https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(linkedIn.text)}`}
        rel="noreferrer"
        target="_blank"
      >
        LinkedIn
      </a>
      <a
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : undefined}
        className={buttonClass}
        href={`https://bsky.app/intent/compose?text=${encodeURIComponent(bluesky.text)}`}
        rel="noreferrer"
        target="_blank"
      >
        Bluesky
      </a>
    </div>
  );
}
