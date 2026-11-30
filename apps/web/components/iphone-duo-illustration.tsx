/**
 * Line drawings for the iPhone Duo wizard, one per risk area, in the spirit
 * of the reactnative.dev hero: thin strokes that draw themselves, with the
 * one number that matters written on the drawing. Pure SVG and CSS, so it
 * renders on the server too. Motion stops under prefers-reduced-motion.
 */

const STYLES = `
.duo-art { overflow: visible; }
.duo-art .draw {
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: duo-draw 1.1s cubic-bezier(.65,0,.35,1) forwards;
}
.duo-art .d2 { animation-delay: .35s; }
.duo-art .d3 { animation-delay: .7s; }
.duo-art .d4 { animation-delay: 1.05s; }
.duo-art .fade { opacity: 0; animation: duo-fade .5s ease-out 1.1s forwards; }
.duo-art .slide { animation: duo-slide 4s cubic-bezier(.65,0,.35,1) 1.4s infinite; }
.duo-art .squeeze {
  transform-box: fill-box;
  transform-origin: left center;
  animation: duo-squeeze 4.5s cubic-bezier(.65,0,.35,1) 1.2s infinite;
}
.duo-art .dodge { animation: duo-dodge 4s cubic-bezier(.65,0,.35,1) 1.4s infinite; }
.duo-art .pulse { animation: duo-pulse 2.4s ease-in-out 1.2s infinite; }
@keyframes duo-draw { to { stroke-dashoffset: 0; } }
@keyframes duo-fade { to { opacity: 1; } }
@keyframes duo-slide {
  0%, 15% { transform: translateX(-26px); }
  45%, 85% { transform: translateX(0); }
  100% { transform: translateX(-26px); }
}
@keyframes duo-squeeze {
  0%, 15% { transform: scaleX(1); }
  45%, 80% { transform: scaleX(.52); }
  100% { transform: scaleX(1); }
}
@keyframes duo-dodge {
  0%, 15% { transform: translateX(0); }
  45%, 85% { transform: translateX(46px); }
  100% { transform: translateX(0); }
}
@keyframes duo-pulse { 0%, 100% { opacity: .35; } 50% { opacity: 1; } }
@media (prefers-reduced-motion: reduce) {
  .duo-art * { animation: none !important; }
  .duo-art .draw { stroke-dashoffset: 0; }
  .duo-art .fade { opacity: 1; }
  .duo-art .squeeze { transform: scaleX(.52); }
}
`;

/** Shared stroke settings; `pathLength` lets every shape draw in the same time. */
const line = {
  fill: 'none',
  pathLength: 1,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  vectorEffect: 'non-scaling-stroke' as const,
};

const MUTED = 'stroke-slate-300 dark:stroke-slate-600';
const ACCENT = 'stroke-blue-600 dark:stroke-blue-400';
const LABEL =
  'fill-slate-500 font-mono text-[11px] tracking-wide dark:fill-slate-400';
const LABEL_ACCENT =
  'fill-blue-600 font-mono text-[11px] font-semibold tracking-wide dark:fill-blue-400';

/** The open iPhone Duo, centered in the 480 × 160 canvas. */
function Device() {
  return (
    <rect
      {...line}
      className={`draw ${MUTED}`}
      x={150}
      y={18}
      width={180}
      height={124}
      rx={16}
      strokeWidth={1.5}
    />
  );
}

/** Thin rows standing for list content. */
function Rows({ x, width }: { x: number; width: number }) {
  return (
    <>
      {[44, 64, 84, 104].map((y, index) => (
        <path
          key={y}
          {...line}
          className={`draw d2 ${MUTED}`}
          d={`M${x} ${y}h${index % 2 ? width * 0.7 : width}`}
          strokeWidth={1.5}
        />
      ))}
    </>
  );
}

function Rail() {
  return (
    <>
      <Device />
      <rect
        {...line}
        className={`draw d2 ${ACCENT}`}
        x={160}
        y={28}
        width={24}
        height={104}
        rx={7}
        strokeWidth={1.5}
      />
      {[48, 70, 92].map((cy) => (
        <circle
          key={cy}
          {...line}
          className={`draw d3 ${ACCENT}`}
          cx={172}
          cy={cy}
          r={4}
          strokeWidth={1.5}
        />
      ))}
      <g className="slide">
        <Rows x={198} width={116} />
      </g>
      <path
        {...line}
        className={`draw d3 ${ACCENT}`}
        d="M160 8v6M184 8v6M160 11h24"
        strokeWidth={1}
      />
      <text x={192} y={14} className={`fade ${LABEL_ACCENT}`}>
        84 pt
      </text>
    </>
  );
}

function Window() {
  return (
    <>
      <Device />
      <g className="squeeze">
        <rect
          {...line}
          className={`draw d2 ${ACCENT}`}
          x={162}
          y={30}
          width={156}
          height={100}
          rx={8}
          strokeWidth={1.5}
        />
      </g>
      <Rows x={176} width={60} />
      <path
        {...line}
        className={`draw d3 ${MUTED}`}
        d="M162 152v-6M243 152v-6M162 149h81"
        strokeWidth={1}
      />
      <text x={252} y={153} className={`fade ${LABEL_ACCENT}`}>
        469 pt
      </text>
    </>
  );
}

function Fold() {
  return (
    <>
      <Device />
      <g className="fade">
        <path
          className={`pulse ${ACCENT}`}
          d="M240 22v116"
          fill="none"
          strokeWidth={1.5}
          strokeDasharray="4 5"
          strokeLinecap="round"
        />
      </g>
      <Rows x={162} width={64} />
      <g className="dodge">
        <rect
          {...line}
          className={`draw d3 ${ACCENT}`}
          x={216}
          y={112}
          width={48}
          height={16}
          rx={8}
          strokeWidth={1.5}
        />
      </g>
      <text x={248} y={12} className={`fade ${LABEL}`}>
        fold: keep clear
      </text>
    </>
  );
}

function Foundation() {
  const layers = [
    { label: 'Expo SDK 58', y: 26 },
    { label: 'React Native 0.88', y: 66 },
    { label: 'iOS 27.1', y: 106 },
  ];
  return (
    <>
      {layers.map(({ label, y }, index) => (
        <g key={label}>
          <rect
            {...line}
            className={`draw d${index + 1} ${index === 2 ? MUTED : ACCENT}`}
            x={130}
            y={y}
            width={220}
            height={28}
            rx={8}
            strokeWidth={1.5}
          />
          <text
            x={146}
            y={y + 18}
            className={`fade ${index === 2 ? LABEL : LABEL_ACCENT}`}
          >
            {label}
          </text>
          <path
            {...line}
            className={`draw d4 ${ACCENT}`}
            d={`M322 ${y + 14}l5 5 9-10`}
            strokeWidth={1.5}
          />
        </g>
      ))}
    </>
  );
}

const ART: Record<string, () => React.JSX.Element> = {
  fold: Fold,
  foundation: Foundation,
  rail: Rail,
  window: Window,
};

interface IphoneDuoIllustrationProps {
  /** A Category key of the iPhone Duo Self-Audit. */
  area: string;
  /** What the drawing shows, read by screen readers. */
  label: string;
}

export function IphoneDuoIllustration({
  area,
  label,
}: IphoneDuoIllustrationProps) {
  const Art = ART[area];
  if (!Art) return null;
  return (
    <svg
      viewBox="0 0 480 160"
      role="img"
      aria-label={label}
      className="duo-art mx-auto block h-auto w-full max-w-md"
    >
      <style>{STYLES}</style>
      <Art />
    </svg>
  );
}
