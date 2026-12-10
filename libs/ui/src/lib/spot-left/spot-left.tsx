'use client';

import { useSyncExternalStore } from 'react';
import { nextMonthName, spotLeftLabel } from './spot-left-label';

export interface SpotLeftProps {
  spotsLeft: number;
  invert?: boolean;
  /** Language of the badge text. Defaults to English. */
  lang?: 'en' | 'fr';
}

export const SPOT_AVAILABILITY = {
  team: 2,
  kickstart: 2,
  essential: 2,
  growth: 2,
  enterprise: 1,
} as const;

const subscribe = () => () => undefined;
const isServer = typeof window === 'undefined';

/**
 * Pages are prerendered, so the month in the HTML is the month of the last
 * build. Hydrating with today's month would be a text mismatch, which makes
 * React throw away the server HTML and render the whole page again. Hydrate
 * with an empty month instead (the server text stays on screen, see
 * `suppressHydrationWarning` below) and let React write today's month in the
 * same pass.
 */
function useNextMonthName(lang: 'en' | 'fr') {
  return useSyncExternalStore(
    subscribe,
    () => nextMonthName(lang),
    () => (isServer ? nextMonthName(lang) : ''),
  );
}

export function SpotLeft({
  spotsLeft = 2,
  invert = false,
  lang = 'en',
}: SpotLeftProps) {
  const nextMonthInText = useNextMonthName(lang);

  const wrapperClass = invert
    ? 'inline-block rounded-lg bg-white/10 px-3 py-1 text-sm text-gray-200'
    : 'inline-block rounded-lg bg-slate-100 px-3 py-1 text-sm dark:bg-slate-800 dark:text-neutral-200';

  if (spotsLeft <= 0) {
    return (
      <div className="shrink-0">
        <div className={wrapperClass}>
          <span className="flex items-center">
            <span className="relative flex h-2 w-2 mr-2">
              <span className="animate-ping motion-reduce:animate-none absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
            {/* One text node: the parent is a flex row, where a nested
                element would become its own item and lose the space. */}
            <span suppressHydrationWarning>
              {spotLeftLabel(spotsLeft, nextMonthInText, lang)}
            </span>
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="shrink-0">
      <div className={wrapperClass}>
        <span className="flex items-center">
          <span className="relative flex h-2 w-2 mr-2">
            <span className="animate-ping motion-reduce:animate-none absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
          </span>
          <span suppressHydrationWarning>
            {spotLeftLabel(spotsLeft, nextMonthInText, lang)}
          </span>
        </span>
      </div>
    </div>
  );
}

export default SpotLeft;
