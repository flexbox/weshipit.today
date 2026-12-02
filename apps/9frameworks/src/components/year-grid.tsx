import { toTileView } from '../lib/tile-view';
import { yearOf, type YearsState } from '../lib/year-state';
import { YearTile } from './year-tile';

export const YEAR_GRID_CLASS = 'grid grid-cols-4 gap-2 sm:gap-3 md:grid-cols-6';

export function YearGrid({ state }: { state: YearsState }) {
  return (
    <ol className={YEAR_GRID_CLASS}>
      {state.picks.map((pick, index) => {
        const year = yearOf(state, index);
        return (
          <li key={year}>
            <YearTile
              tile={toTileView(pick ? { id: pick } : null)}
              year={year}
            />
          </li>
        );
      })}
    </ol>
  );
}
