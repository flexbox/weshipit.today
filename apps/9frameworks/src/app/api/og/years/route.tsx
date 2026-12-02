import { ImageResponse } from 'next/og';
import type { NextRequest } from 'next/server';

import { EXAMPLE_YEARS } from '../../../../data/example-years';
import {
  Brand,
  OG_CACHE_HEADERS,
  OG_PAGE,
  OG_TILE,
  ogFonts,
} from '../../../../lib/og';
import { type TileView, toTileView } from '../../../../lib/tile-view';
import {
  fromYearsParams,
  yearOf,
  type YearsState,
  yearsHeading,
} from '../../../../lib/year-state';

// Tile = 3:4 cover + a year band 20% of the tile width.
const COVER_RATIO = 4 / 3;
const BAND_RATIO = 0.22;
const TILE_RATIO = COVER_RATIO + BAND_RATIO;

const PADDING = 56;
const HEADER = 136;
const FOOTER = 44;

/** Largest tile width that fits `count` tiles in a `width`×`height` box. */
function fitTiles(count: number, width: number, height: number, gap: number) {
  let best = { columns: 1, tile: 0 };
  for (let columns = 1; columns <= count; columns++) {
    const rows = Math.ceil(count / columns);
    const tile = Math.floor(
      Math.min(
        (width - gap * (columns - 1)) / columns,
        (height - gap * (rows - 1)) / rows / TILE_RATIO,
      ),
    );
    if (tile > best.tile) best = { columns, tile };
  }
  return best;
}

export async function GET(request: NextRequest) {
  const params = Object.fromEntries(request.nextUrl.searchParams);
  const isHome = params.variant === 'home';
  const state = isHome ? EXAMPLE_YEARS : fromYearsParams(params);
  const heading = isHome
    ? 'What was your framework of the year?'
    : yearsHeading(state);
  const count = state.picks.length;
  const innerWidth = 1200 - PADDING * 2;

  // `full` is the download: always 1200 wide, as tall as six columns need.
  // The default is a 1200×630 link preview that shrinks tiles to fit.
  const width = 1200;
  let height = 630;
  let layout;
  if (params.format === 'full') {
    const gap = 16;
    const columns = Math.min(6, count);
    const tile = Math.floor((innerWidth - gap * (columns - 1)) / columns);
    const rows = Math.ceil(count / columns);
    layout = { columns, gap, tile };
    height = Math.ceil(
      PADDING * 2 +
        HEADER +
        FOOTER +
        rows * tile * TILE_RATIO +
        (rows - 1) * gap,
    );
  } else {
    const gap = count > 24 ? 8 : 12;
    layout = {
      gap,
      ...fitTiles(count, innerWidth, height - PADDING * 2 - HEADER, gap),
    };
  }

  return new ImageResponse(
    <div
      style={{
        background: OG_PAGE,
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'Inter',
        height: '100%',
        padding: PADDING,
        width: '100%',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: HEADER,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <Brand />
          <div style={{ color: '#52525b', fontFamily: 'Mono', fontSize: 20 }}>
            {isHome ? 'build yours → /years' : 'one pick per year'}
          </div>
        </div>
        <div
          style={{
            color: '#fafafa',
            fontSize: heading.length > 44 ? 38 : 46,
            fontWeight: 800,
            letterSpacing: -1.2,
            marginTop: 18,
          }}
        >
          {heading}
        </div>
      </div>
      <Grid layout={layout} state={state} />
      {params.format === 'full' ? (
        <div
          style={{
            color: '#52525b',
            display: 'flex',
            fontFamily: 'Mono',
            fontSize: 18,
            height: FOOTER,
            justifyContent: 'center',
            marginTop: 'auto',
            paddingTop: 20,
          }}
        >
          Build yours → 9frameworks.weshipit.today/years
        </div>
      ) : null}
    </div>,
    {
      fonts: [...(await ogFonts())],
      headers: OG_CACHE_HEADERS,
      height,
      width,
    },
  );
}

function Grid({
  layout,
  state,
}: {
  layout: { columns: number; gap: number; tile: number };
  state: YearsState;
}) {
  const { columns, gap, tile } = layout;
  const rows = Array.from(
    { length: Math.ceil(state.picks.length / columns) },
    (_, row) => row * columns,
  );
  // Explicit rows: flex-wrap drops a column on sub-pixel rounding. Rows are
  // left-aligned so each column reads as a timeline, the block is centered.
  return (
    <div
      style={{
        alignSelf: 'center',
        display: 'flex',
        flexDirection: 'column',
        gap,
        width: columns * tile + (columns - 1) * gap,
      }}
    >
      {rows.map((start) => (
        <div key={start} style={{ display: 'flex', gap }}>
          {state.picks.slice(start, start + columns).map((pick, offset) => (
            <Tile
              key={start + offset}
              size={tile}
              tile={toTileView(pick ? { id: pick } : null)}
              year={yearOf(state, start + offset)}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

function Tile({
  size,
  tile,
  year,
}: {
  size: number;
  tile: TileView | null;
  year: number;
}) {
  const coverHeight = Math.round(size * COVER_RATIO);
  const bandHeight = Math.round(size * BAND_RATIO);
  const radius = Math.max(6, size * 0.07);
  const glyph = size * 0.46;

  return (
    <div
      style={{
        backgroundColor: OG_TILE,
        border: '1px solid #1f1f23',
        borderRadius: radius,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        width: size,
      }}
    >
      {tile ? (
        <div
          style={{
            alignItems: 'center',
            backgroundImage: `radial-gradient(circle at 50% 40%, ${tile.color}40 0%, transparent 65%), linear-gradient(165deg, ${tile.color}26 0%, transparent 55%)`,
            display: 'flex',
            flexDirection: 'column',
            height: coverHeight,
            justifyContent: 'center',
            position: 'relative',
            width: '100%',
          }}
        >
          {tile.path ? (
            <svg
              fill={tile.color}
              height={glyph}
              viewBox="0 0 24 24"
              width={glyph}
            >
              <path d={tile.path} />
            </svg>
          ) : (
            <div
              style={{
                alignItems: 'center',
                border: `${Math.max(2, size * 0.012)}px solid ${tile.color}`,
                borderRadius: glyph * 0.22,
                color: tile.color,
                display: 'flex',
                fontFamily: 'Mono',
                fontSize: glyph * 0.38,
                fontWeight: 700,
                height: glyph,
                justifyContent: 'center',
                width: glyph,
              }}
            >
              {tile.mark}
            </div>
          )}
          {size >= 80 ? (
            <div
              style={{
                bottom: size * 0.07,
                color: '#f4f4f5',
                display: 'flex',
                fontSize: size * 0.1,
                fontWeight: 500,
                justifyContent: 'center',
                left: size * 0.05,
                position: 'absolute',
                right: size * 0.05,
                textAlign: 'center',
              }}
            >
              {tile.name}
            </div>
          ) : null}
        </div>
      ) : (
        <div
          style={{
            border: '2px dashed #27272a',
            borderRadius: radius * 0.8,
            display: 'flex',
            height: coverHeight - size * 0.08,
            margin: size * 0.04,
            marginBottom: size * 0.04,
          }}
        />
      )}
      <div
        style={{
          alignItems: 'center',
          backgroundColor: 'rgba(255,255,255,0.03)',
          color: '#e4e4e7',
          display: 'flex',
          fontFamily: 'Mono',
          fontSize: Math.max(12, size * 0.11),
          fontWeight: 700,
          height: bandHeight,
          justifyContent: 'center',
        }}
      >
        {year}
      </div>
    </div>
  );
}
