'use client';

// Throwaway state workbench: delete app/(fr)/states/hq-metrics when done.
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import './switcher.css';

export interface StateGroup {
  id: string;
  label: string;
  states: { id: string; label: string }[];
}

const Arrow = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    width="12"
    height="12"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 3v4a3 3 0 0 0 3 3h7" />
    <path d="m10 7 3 3-3 3" />
  </svg>
);

export function useActiveState(groups: StateGroup[]): string {
  const all = groups.flatMap((group) => group.states.map((state) => state.id));
  const requested = useSearchParams()?.get('__state');
  return requested && all.includes(requested) ? requested : all[0];
}

export function StateSwitcher({
  children,
  groups,
}: {
  groups: StateGroup[];
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const active = useActiveState(groups);
  const [hidden, setHidden] = useState(false);
  const listRef = useRef<HTMLElement>(null);
  const all = groups.flatMap((group) => group.states.map((state) => state.id));

  const go = (id: string) => {
    const params = new URLSearchParams(searchParams?.toString());
    params.set('__state', id);
    router.replace(`${pathname}?${params}`, { scroll: false });
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey) return;
      if (event.altKey || event.shiftKey) return;
      const target = event.target as HTMLElement;
      if (target.closest('input, textarea, select, [contenteditable]')) return;
      if (event.key === 'h' || event.key === 'H') {
        setHidden((value) => !value);
        return;
      }
      const step = { ArrowDown: 1, ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1 }[
        event.key
      ];
      if (!step) return;
      event.preventDefault();
      const index = all.indexOf(active);
      go(all[(index + step + all.length) % all.length]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    listRef.current
      ?.querySelector('[aria-pressed="true"]')
      ?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  return (
    <div className="state-page">
      <div className="state-layout">
        <nav
          ref={listRef}
          className="state-switcher"
          aria-label="States"
          hidden={hidden}
        >
          {groups.map((group) => (
            <div
              key={group.id}
              className="state-switcher-group"
              role="group"
              aria-labelledby={`states-${group.id}`}
            >
              <span
                className="state-switcher-heading"
                id={`states-${group.id}`}
              >
                <Arrow />
                {group.label}
              </span>
              {group.states.map((state) => (
                <button
                  key={state.id}
                  type="button"
                  data-state={state.id}
                  aria-pressed={state.id === active}
                  onClick={() => go(state.id)}
                >
                  {state.label}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="state-switcher-select" hidden={hidden}>
          <select
            aria-label="State"
            value={active}
            onChange={(event) => go(event.target.value)}
          >
            {groups.map((group) => (
              <optgroup key={group.id} label={group.label}>
                {group.states.map((state) => (
                  <option key={state.id} value={state.id}>
                    {state.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            width="12"
            height="12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m4 6 4 4 4-4" />
          </svg>
        </div>

        <div className="state-stage">{children}</div>
      </div>
    </div>
  );
}
