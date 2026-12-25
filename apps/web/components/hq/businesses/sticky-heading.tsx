'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';

/**
 * A column title that stays at the top of the window while its column
 * scrolls by. CSS keeps it there; an IntersectionObserver watches a marker
 * left where the title sits at rest, and gives the title a shadow once that
 * marker has scrolled out above the window, so the cards slide under it.
 *
 * The parent must be `relative`: the marker is placed at its top.
 */
export function StickyHeading({ children }: { children: ReactNode }) {
  const marker = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const node = marker.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      // Out of view above, not below: the page was scrolled past it.
      setStuck(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div ref={marker} aria-hidden="true" className="absolute top-0 h-px" />
      <div
        // Wider than the column by half the gap on each side, so the cards
        // of the next column don't show between two titles.
        className={`sticky top-0 z-10 -mx-2 bg-white px-2 py-3 transition-shadow dark:bg-slate-900 ${
          stuck
            ? 'shadow-[0_8px_8px_-8px_rgb(2_6_23/0.12)] dark:shadow-[0_8px_8px_-8px_rgb(0_0_0/0.6)]'
            : ''
        }`}
      >
        {children}
      </div>
    </>
  );
}
