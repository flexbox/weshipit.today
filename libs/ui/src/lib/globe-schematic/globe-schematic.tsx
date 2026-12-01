'use client';

import { PauseIcon, PlayIcon } from '@heroicons/react/16/solid';
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { cn } from '../utils/cn';
import {
  GlobeLine,
  GlobeView,
  graticule,
  projectPoint,
  toGlobeLine,
  tracePaths,
} from './globe-geometry';

/**
 * Blueprint-style globe that spins on its axis, with a marker on each
 * location. A sibling of `PhoneSchematic`: same sheet, same ink, same curve.
 *
 * The globe is see-through: the far side shows in fainter ink, so a marker
 * never disappears, it only dims while it travels behind.
 *
 * React renders the first frame (so the server sends a finished drawing), then
 * the loop writes the paths straight to the DOM: 60 renders a second would be
 * wasted work. Every stroke is `currentColor`, so the colour comes from the
 * consumer's text class.
 */

export const GLOBE_SHEET = 440;

const VIEW = { centerX: 220, centerY: 205, latitude: 20, radius: 140 };
/** The longitude that faces the viewer on the first frame: all of Europe and
 *  North America are in sight. */
const START_LONGITUDE = -30;
/** One turn takes 48 seconds. */
const DEGREES_PER_SECOND = 360 / 48;
/** The spin waits for the drawing to finish, and eases in and out. */
const HOLD_MS = 2200;
const EASE_SECONDS = 0.5;
/** A label shows while its marker is well inside the disc. */
const LABEL_DEPTH = 0.4;

const SIDES = {
  'bottom-left': [-1, 1],
  'bottom-right': [1, 1],
  'top-left': [-1, -1],
  'top-right': [1, -1],
} as const;

export interface GlobeLocation {
  label: string;
  /** Degrees, north is positive. */
  latitude: number;
  /** Degrees, east is positive. */
  longitude: number;
  /** Where the label sits around the marker, to keep close markers apart. */
  labelSide?: keyof typeof SIDES;
}

export interface GlobeSchematicProps {
  locations: readonly GlobeLocation[];
  /** Plate number in the margin, in the manner of a technical figure. */
  figure?: string;
  className?: string;
  /** Accessible description of the whole figure. */
  title?: string;
}

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia?.(REDUCED_MOTION);
      query?.addEventListener('change', onChange);
      return () => query?.removeEventListener('change', onChange);
    },
    () => window.matchMedia?.(REDUCED_MOTION).matches ?? false,
    () => false,
  );
}

export function GlobeSchematic({
  locations,
  figure = 'FIG.002',
  className,
  title = 'Globe with a marker on each location',
}: GlobeSchematicProps) {
  const gridId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const graticuleFrontRef = useRef<SVGPathElement>(null);
  const graticuleBackRef = useRef<SVGPathElement>(null);
  const landFrontRef = useRef<SVGPathElement>(null);
  const landBackRef = useRef<SVGPathElement>(null);
  const markerRefs = useRef<(SVGGElement | null)[]>([]);

  const longitude = useRef(START_LONGITUDE);
  const speed = useRef(0);
  const goal = useRef(0);
  const frame = useRef(0);
  const holdUntil = useRef(0);

  // The coastlines load after the page: they are the heavy part of the figure.
  const [land, setLand] = useState<GlobeLine[] | null>(null);
  const [inView, setInView] = useState(true);
  // `null` until the reader presses the button: the globe then follows the
  // reduced-motion setting.
  const [choice, setChoice] = useState<boolean | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const playing = choice ?? !reducedMotion;

  const meridians = useMemo(() => graticule(), []);

  // The first frame, rendered by React on the server and at hydration.
  const first = useMemo(() => {
    const view = { ...VIEW, longitude: START_LONGITUDE };
    return {
      graticule: tracePaths(meridians, view),
      markers: locations.map((location) =>
        projectPoint(location.longitude, location.latitude, view),
      ),
    };
  }, [locations, meridians]);

  const draw = useCallback(() => {
    const view: GlobeView = { ...VIEW, longitude: longitude.current };

    const lines = tracePaths(meridians, view);
    graticuleFrontRef.current?.setAttribute('d', lines.front);
    graticuleBackRef.current?.setAttribute('d', lines.back);

    if (land) {
      const coasts = tracePaths(land, view);
      landFrontRef.current?.setAttribute('d', coasts.front);
      landBackRef.current?.setAttribute('d', coasts.back);
    }

    locations.forEach((location, index) => {
      const marker = markerRefs.current[index];
      if (!marker) return;
      const { depth, x, y } = projectPoint(
        location.longitude,
        location.latitude,
        view,
      );
      marker.setAttribute('transform', `translate(${x} ${y})`);
      const side = sideOf(depth);
      if (marker.dataset['side'] !== side) marker.dataset['side'] = side;
    });
  }, [land, locations, meridians]);

  useEffect(() => {
    import('./land').then((module) => setLand(module.land.map(toGlobeLine)));
  }, []);

  // Redraw when the coastlines arrive or the locations change. The loop reads
  // the ref, so it never draws with a stale set of lines.
  const drawRef = useRef(draw);
  useEffect(() => {
    drawRef.current = draw;
    draw();
  }, [draw]);

  useEffect(() => {
    holdUntil.current = performance.now() + HOLD_MS;
  }, []);

  useEffect(() => {
    if (!rootRef.current || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver((entries) =>
      setInView(entries[entries.length - 1].isIntersecting),
    );
    observer.observe(rootRef.current);
    return () => observer.disconnect();
  }, []);

  // The loop. The speed eases towards its goal, so a pause slows the globe to
  // a stop instead of freezing it, and the loop ends once it is still.
  useEffect(() => {
    goal.current = playing && inView ? 1 : 0;
    if (frame.current) return;

    let last = performance.now();
    const tick = (now: number) => {
      const seconds = Math.min((now - last) / 1000, 0.05);
      last = now;
      const holding = now < holdUntil.current;
      const target = holding ? 0 : goal.current;
      speed.current +=
        (target - speed.current) * (1 - Math.exp(-seconds / EASE_SECONDS));

      if (!holding && target === 0 && speed.current < 0.005) {
        speed.current = 0;
        frame.current = 0;
        return;
      }
      if (speed.current > 0) {
        // The Earth turns towards the east: the ground moves to the right.
        longitude.current =
          (longitude.current - speed.current * DEGREES_PER_SECOND * seconds) %
          360;
        drawRef.current();
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, [inView, playing]);

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    },
    [],
  );

  const left = VIEW.centerX - VIEW.radius;
  const right = VIEW.centerX + VIEW.radius;
  const dimensionY = VIEW.centerY + VIEW.radius + 38;

  return (
    <div
      ref={rootRef}
      className={cn('gs-figure relative aspect-square w-full', className)}
      data-playing={playing}
    >
      <svg
        viewBox={`0 0 ${GLOBE_SHEET} ${GLOBE_SHEET}`}
        className="absolute inset-0 size-full"
        role="img"
        aria-label={title}
      >
        {/* Keyframes travel with the component, as in PhoneSchematic: the app
            and Storybook each keep their own Tailwind theme block. */}
        <style>{`
          .gs-figure {
            --gs-grid: 0.18;
            --gs-frame: 0.25;
            --gs-body: 0.04;
          }
          /* A halo in the colour of the paper (--gs-paper, the page
             background by default) keeps a label readable over the lines. */
          .gs-callout text {
            paint-order: stroke;
            stroke: var(--gs-paper, hsl(var(--background, 0 0% 100%)));
            stroke-width: 5px;
            stroke-linejoin: round;
          }
          @media (prefers-color-scheme: dark) {
            .gs-figure {
              --gs-grid: 0.09;
              --gs-frame: 0.16;
              --gs-body: 0.07;
            }
          }
          .gs-callout,
          .gs-dot {
            transition: opacity 150ms ease-out;
          }
          .gs-marker:not([data-side='front']) .gs-callout { opacity: 0; }
          .gs-marker[data-side='back'] .gs-dot { opacity: 0.35; }
          .gs-ping {
            opacity: 0;
            transform-box: fill-box;
            transform-origin: center;
          }
          @media (prefers-reduced-motion: no-preference) {
            /* A dash that grows from nothing to the length of the longest
               line (--gs-length), so every line is traced at the same speed.
               Once it ends the stroke is solid again, with no dash to keep in
               step with the spinning paths. */
            .gs-figure [data-draw] {
              animation: gs-draw var(--gs-duration, 900ms)
                cubic-bezier(0.2, 0, 0, 1) backwards;
            }
            .gs-figure [data-fade] {
              animation: gs-fade 500ms cubic-bezier(0.2, 0, 0, 1) backwards;
            }
            .gs-figure[data-playing='true']
              .gs-marker:not([data-side='back'])
              .gs-ping {
              animation: gs-ping 2400ms cubic-bezier(0, 0, 0.2, 1) infinite;
            }
          }
          /* The stroke is invisible until the dash has a length: a round cap
             on a dash of 0 would leave a dot at the start of every line. */
          @keyframes gs-draw {
            from { stroke-dasharray: 0 var(--gs-length); stroke-opacity: 0; }
            4% { stroke-opacity: 1; }
            to { stroke-dasharray: var(--gs-length) 0; }
          }
          @keyframes gs-fade { from { opacity: 0; } }
          @keyframes gs-ping {
            0% { transform: scale(0.3); opacity: 0.9; }
            70%, 100% { transform: scale(1); opacity: 0; }
          }
        `}</style>

        <defs>
          <pattern
            id={gridId}
            width="13"
            height="13"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M13 0H0V13"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.6"
              style={{ opacity: 'var(--gs-grid)' }}
            />
          </pattern>
        </defs>

        {/* Graph paper and plate frame. */}
        <rect
          width={GLOBE_SHEET}
          height={GLOBE_SHEET}
          fill={`url(#${gridId})`}
          data-fade
        />
        <rect
          x="1"
          y="1"
          width={GLOBE_SHEET - 2}
          height={GLOBE_SHEET - 2}
          rx="8"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          style={{ opacity: 'var(--gs-frame)' }}
        />

        {/* A light wash, so the globe reads as a body and not as a hole. */}
        <circle
          cx={VIEW.centerX}
          cy={VIEW.centerY}
          r={VIEW.radius}
          fill="currentColor"
          data-fade
          style={{ animationDelay: '300ms', opacity: 'var(--gs-body)' }}
        />

        <g
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* The far side, seen through the globe. */}
          <path
            ref={graticuleBackRef}
            d={first.graticule.back}
            strokeWidth="1"
            opacity="0.12"
            data-draw
            style={drawStyle(450, 250)}
          />
          {land && (
            <path
              ref={landBackRef}
              strokeWidth="1"
              opacity="0.22"
              data-draw
              style={drawStyle(700, 500, 1200)}
            />
          )}

          {/* The side that faces the viewer. */}
          <path
            ref={graticuleFrontRef}
            d={first.graticule.front}
            strokeWidth="1"
            opacity="0.3"
            data-draw
            style={drawStyle(450, 250)}
          />
          {land && (
            <path
              ref={landFrontRef}
              strokeWidth="1.5"
              data-draw
              style={drawStyle(700, 500, 1200)}
            />
          )}

          <circle
            cx={VIEW.centerX}
            cy={VIEW.centerY}
            r={VIEW.radius}
            strokeWidth="2"
            // Starts at the top, like a compass leaving the paper there.
            transform={`rotate(-90 ${VIEW.centerX} ${VIEW.centerY})`}
            data-draw
            style={drawStyle(2 * Math.PI * VIEW.radius, 0)}
          />

          {/* Dimension line for the diameter, with its extension lines. */}
          <path
            d={`M${left} ${VIEW.centerY + 12}V${dimensionY + 6}M${right} ${VIEW.centerY + 12}V${dimensionY + 6}`}
            strokeWidth="1"
            opacity="0.35"
            data-draw
            style={drawStyle(VIEW.radius + 40, 1100)}
          />
          <path
            d={`M${left} ${dimensionY}H${VIEW.centerX - 50}M${right} ${dimensionY}H${VIEW.centerX + 50}`}
            strokeWidth="1"
            opacity="0.6"
            data-draw
            style={drawStyle(VIEW.radius, 1250)}
          />
        </g>

        {/* Monospace annotation, the way a parts drawing labels its callouts. */}
        <g
          fill="currentColor"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          fontSize="12"
          letterSpacing="0.8"
        >
          <text
            x={VIEW.centerX}
            y={dimensionY + 4}
            textAnchor="middle"
            opacity="0.75"
            data-fade
            style={{ animationDelay: '1400ms' }}
          >
            Ø 12,742 KM
          </text>
          <text
            x="26"
            y={VIEW.centerY}
            textAnchor="middle"
            transform={`rotate(-90 26 ${VIEW.centerY})`}
            opacity="0.55"
            data-fade
            style={{ animationDelay: '200ms' }}
          >
            {figure}
          </text>

          {locations.map((location, index) => {
            const [x, y] = SIDES[location.labelSide ?? 'top-right'];
            const marker = first.markers[index];
            return (
              <g
                key={location.label}
                ref={(node) => {
                  markerRefs.current[index] = node;
                }}
                className="gs-marker"
                data-side={sideOf(marker.depth)}
                transform={`translate(${marker.x} ${marker.y})`}
              >
                <g
                  data-fade
                  style={{ animationDelay: `${1500 + index * 100}ms` }}
                >
                  <circle
                    className="gs-ping"
                    r="11"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    style={{ animationDelay: `${index * 350}ms` }}
                  />
                  <circle className="gs-dot" r="3" />
                  <g className="gs-callout">
                    <path
                      d={`M${x * 6} ${y * 6}L${x * 17} ${y * 17}H${x * 27}`}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1"
                      opacity="0.7"
                    />
                    <text
                      x={x * 31}
                      y={y * 17 + 4}
                      textAnchor={x > 0 ? 'start' : 'end'}
                    >
                      {location.label.toUpperCase()}
                    </text>
                  </g>
                </g>
              </g>
            );
          })}
        </g>
      </svg>

      {/* A movement that never ends needs a way to stop it. */}
      <button
        type="button"
        onClick={() => setChoice(!playing)}
        aria-label={playing ? 'Pause the globe' : 'Spin the globe'}
        className={cn(
          'absolute bottom-[4%] right-[4%] grid size-8 place-items-center rounded-full',
          'ring-1 ring-current/30 transition-[scale,background-color] duration-150 ease-out',
          'hover:bg-current/10 active:scale-[0.96]',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current',
          // The ring is 32px wide; the area that takes the press is 44px.
          'after:absolute after:-inset-1.5',
        )}
      >
        <span className={cn(ICON, playing ? ICON_SHOWN : ICON_HIDDEN)}>
          <PauseIcon className="size-4" aria-hidden />
        </span>
        <span className={cn(ICON, playing ? ICON_HIDDEN : ICON_SHOWN)}>
          {/* A triangle looks centred when it sits a little towards its point. */}
          <PlayIcon className="size-4 translate-x-px" aria-hidden />
        </span>
      </button>
    </div>
  );
}

// Both icons stay in the same cell and cross-fade.
const ICON = cn(
  '[grid-area:1/1] transition-[opacity,filter,scale] duration-300',
  'ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:scale-100 motion-reduce:blur-[0px]',
);
const ICON_SHOWN = 'scale-100 opacity-100 blur-[0px]';
const ICON_HIDDEN = 'scale-[0.25] opacity-0 blur-[4px]';

const sideOf = (depth: number) =>
  depth > LABEL_DEPTH ? 'front' : depth > 0 ? 'edge' : 'back';

/** `length` is the longest line of the path, in sheet units. */
const drawStyle = (length: number, delay: number, duration = 900) =>
  ({
    '--gs-duration': `${duration}ms`,
    '--gs-length': Math.round(length),
    animationDelay: `${delay}ms`,
  }) as React.CSSProperties;

export default GlobeSchematic;
