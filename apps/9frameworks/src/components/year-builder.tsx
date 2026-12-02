'use client';

import { useEffect, useMemo, useState } from 'react';

import { yearsShareCopy } from '../lib/share-text';
import { toTileView } from '../lib/tile-view';
import {
  countPicked,
  currentYear,
  fromYearsParams,
  MAX_TITLE_LENGTH,
  MIN_START_YEAR,
  resize,
  toYearsParams,
  yearOf,
  type YearsState,
  yearsHeading,
} from '../lib/year-state';
import { PickerDialog } from './picker-dialog';
import { ShareActions } from './share-actions';
import { YEAR_GRID_CLASS } from './year-grid';
import { YearTile } from './year-tile';

const STORAGE_KEY = '9frameworks:years';
const NO_PICKS = new Set<string>();

interface YearBuilderProps {
  initialState: YearsState;
  /** True when the grid came from the URL, which wins over localStorage. */
  fromUrl: boolean;
}

export function YearBuilder({ fromUrl, initialState }: YearBuilderProps) {
  const [state, setState] = useState(initialState);
  const [pickerIndex, setPickerIndex] = useState<number | null>(null);
  const [restored, setRestored] = useState(fromUrl);

  // Restore the last draft once, after hydration.
  useEffect(() => {
    if (restored) return;
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const draft = fromYearsParams(
        Object.fromEntries(new URLSearchParams(saved)),
      );
      setState(resize(draft, draft.start));
    }
    setRestored(true);
  }, [restored]);

  const query = useMemo(() => toYearsParams(state), [state]);

  // Keep the draft in localStorage and the URL so refresh never loses it.
  useEffect(() => {
    if (!restored) return;
    localStorage.setItem(STORAGE_KEY, query);
    window.history.replaceState(null, '', `/years?${query}`);
  }, [query, restored]);

  const picked = countPicked(state.picks);
  const total = state.picks.length;
  const startOptions = useMemo(() => {
    const end = currentYear();
    return Array.from(
      { length: end - MIN_START_YEAR + 1 },
      (_, index) => end - index,
    );
  }, []);

  function setPick(index: number, id: string | null) {
    setState((current) => {
      const picks = [...current.picks];
      picks[index] = id;
      return { ...current, picks };
    });
  }

  function handlePick(id: string) {
    if (pickerIndex !== null) setPick(pickerIndex, id);
    setPickerIndex(null);
  }

  const pickerYear = pickerIndex === null ? null : yearOf(state, pickerIndex);
  const previousPick = pickerIndex ? state.picks[pickerIndex - 1] : null;
  const previous = previousPick ? toTileView({ id: previousPick }) : null;

  return (
    <div className="mx-auto max-w-6xl px-5 pt-6 pb-16">
      <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
        <label className="block">
          <span className="font-mono text-xs text-zinc-500">
            whose grid is it?
          </span>
          <input
            className="mt-1 w-full border-b border-white/10 bg-transparent pb-2 text-2xl font-extrabold tracking-tight text-zinc-50 outline-none placeholder:text-zinc-700 focus:border-accent"
            maxLength={MAX_TITLE_LENGTH}
            onChange={(event) =>
              setState((current) => ({ ...current, title: event.target.value }))
            }
            placeholder="Your name or @handle"
            value={state.title}
          />
        </label>
        <label className="block">
          <span className="font-mono text-xs text-zinc-500">
            started coding in
          </span>
          <select
            className="mt-1 block w-full rounded-lg border border-white/10 bg-tile px-3 py-2 font-mono text-lg font-bold text-zinc-50 outline-none focus:border-accent md:w-40"
            onChange={(event) =>
              setState((current) => resize(current, Number(event.target.value)))
            }
            value={state.start}
          >
            {startOptions.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="mt-3 text-sm text-zinc-500">{yearsHeading(state)}</p>

      <ol className={`mt-8 ${YEAR_GRID_CLASS}`}>
        {state.picks.map((pick, index) => {
          const year = yearOf(state, index);
          const tile = toTileView(pick ? { id: pick } : null);
          return (
            <li className="group relative" key={year}>
              <button
                aria-label={
                  tile ? `${year}: ${tile.name}, change` : `Pick for ${year}`
                }
                className="block w-full rounded-xl text-left outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-accent"
                onClick={() => setPickerIndex(index)}
                type="button"
              >
                <YearTile tile={tile} year={year} />
              </button>
              {tile ? (
                <button
                  aria-label={`Clear ${year}`}
                  className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-full bg-black/60 text-sm text-zinc-400 opacity-0 transition-opacity group-hover:opacity-100 hover:text-white focus-visible:opacity-100 max-sm:opacity-100"
                  onClick={() => setPick(index, null)}
                  type="button"
                >
                  ×
                </button>
              ) : null}
            </li>
          );
        })}
      </ol>

      <div className="mt-4 flex items-center justify-between font-mono text-xs text-zinc-500">
        <span>
          <span className={picked === total ? 'text-accent' : 'text-zinc-300'}>
            {picked}
          </span>
          /{total} years picked · repeats are fine
        </span>
        {picked > 0 ? (
          <button
            className="hover:text-zinc-200"
            onClick={() =>
              setState((current) => ({
                ...current,
                picks: current.picks.map(() => null),
              }))
            }
            type="button"
          >
            clear
          </button>
        ) : null}
      </div>

      <section className="mt-10">
        <h2 className="font-mono text-xs text-zinc-500">{'// share it'}</h2>
        <div className="mt-3">
          <ShareActions
            copy={yearsShareCopy(state)}
            disabled={picked === 0}
            filename="my-framework-of-the-year.png"
            imagePath={`/api/og/years?${query}&format=full`}
            sharePath={`/y?${query}`}
          />
        </div>
      </section>

      <PickerDialog
        heading={pickerYear ? `Framework of ${pickerYear}` : undefined}
        onClose={() => setPickerIndex(null)}
        onPick={handlePick}
        open={pickerIndex !== null}
        pickedIds={NO_PICKS}
        slotIndex={pickerIndex}
        suggestion={
          previous && pickerYear
            ? { label: `Same as ${pickerYear - 1}`, tile: previous }
            : undefined
        }
      />
    </div>
  );
}
