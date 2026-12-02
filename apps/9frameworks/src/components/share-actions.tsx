'use client';

import { useEffect, useState } from 'react';

import { SHARE_TEXT } from '../lib/site';

interface ShareActionsProps {
  disabled?: boolean;
  /** File name of the downloaded image. */
  filename?: string;
  /** Path of the share image, e.g. `/api/og?…&format=square`. */
  imagePath: string;
  /** Path of the public page, e.g. `/g?…`. */
  text?: string;
  sharePath: string;
}

const buttonClass =
  'rounded-full border border-white/10 px-4 py-2 text-sm font-medium text-zinc-200 transition-colors hover:border-white/30 hover:text-white aria-disabled:pointer-events-none aria-disabled:opacity-40';

export function ShareActions({
  disabled,
  filename = 'my-9-frameworks.png',
  imagePath,
  sharePath,
  text: shareText = SHARE_TEXT,
}: ShareActionsProps) {
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState('');
  useEffect(() => setOrigin(window.location.origin), []);
  const shareUrl = `${origin}${sharePath}`;
  const text = encodeURIComponent(shareText);
  const url = encodeURIComponent(shareUrl);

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
        href={`https://x.com/intent/post?text=${text}&url=${url}`}
        rel="noreferrer"
        target="_blank"
      >
        Post on X
      </a>
      <a
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : undefined}
        className={buttonClass}
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${url}`}
        rel="noreferrer"
        target="_blank"
      >
        LinkedIn
      </a>
      <a
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : undefined}
        className={buttonClass}
        href={`https://bsky.app/intent/compose?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`}
        rel="noreferrer"
        target="_blank"
      >
        Bluesky
      </a>
    </div>
  );
}
