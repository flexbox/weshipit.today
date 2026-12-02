import type { TileView } from '../lib/tile-view';
import { FrameworkGlyph } from './framework-glyph';

// A "box art" tile: a portrait cover in the framework's color, with the year
// printed on a band underneath.
export function YearTile({
  tile,
  year,
}: {
  tile: TileView | null;
  year: number;
}) {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-white/8 bg-tile">
      {tile ? (
        <div
          className="relative flex aspect-[3/4] flex-col items-center justify-center p-2 text-center"
          style={{
            backgroundImage: `radial-gradient(circle at 50% 40%, ${tile.color}40 0%, transparent 65%), linear-gradient(165deg, ${tile.color}26 0%, transparent 55%)`,
          }}
        >
          <FrameworkGlyph className="size-[46%]" tile={tile} />
          <p className="absolute inset-x-1.5 bottom-2 line-clamp-2 text-[clamp(0.6rem,1.6vw,0.8rem)] leading-tight font-semibold text-zinc-100">
            {tile.name}
          </p>
        </div>
      ) : (
        <div className="aspect-[3/4] p-1.5 pb-0">
          <div className="grid size-full place-items-center rounded-lg border border-dashed border-white/12 text-2xl font-light text-zinc-700">
            +
          </div>
        </div>
      )}
      <p className="py-1.5 text-center font-mono text-[clamp(0.7rem,1.8vw,0.85rem)] font-bold text-zinc-200 tabular-nums">
        {year}
      </p>
    </div>
  );
}
