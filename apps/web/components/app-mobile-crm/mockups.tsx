import { CheckCircleIcon, CheckIcon } from '@heroicons/react/24/outline';
import { Badge } from '@weshipit/ui/badge/badge';
import { Icon } from '@weshipit/ui/icon/icon';
import type { CSSProperties, ReactNode } from 'react';

/**
 * Illustrations for /app-mobile-crm: phones, lock screen, call screen and the
 * small app screens of the day timeline. Decorative only (aria-hidden or
 * labelled by the caller).
 */

const display = 'font-display tracking-tight';

export function CrmAppIcon({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizes = {
    lg: 'size-11 rounded-xl text-lg',
    md: 'size-8 rounded-[9px] text-[13px]',
    sm: 'size-7 rounded-lg text-xs',
  };
  return (
    <span
      className={`grid shrink-0 place-items-center bg-blue-600 font-display font-extrabold text-white ${sizes[size]}`}
    >
      C
    </span>
  );
}

function PhoneFrame({
  children,
  className = '',
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      style={style}
      className={`aspect-[9/19.4] w-[286px] max-w-full rounded-[50px] bg-neutral-950 p-[11px] shadow-[0_40px_80px_-30px_rgba(15,23,43,0.55),0_0_0_1px_rgba(0,0,0,0.25),inset_0_0_0_2px_#2a2a2a] ${className}`}
    >
      <div className="relative flex h-full flex-col items-center overflow-hidden rounded-[40px] text-xs text-white">
        {children}
      </div>
    </div>
  );
}

function Island() {
  return (
    <div className="mt-2.5 h-[26px] w-[90px] shrink-0 rounded-full bg-black" />
  );
}

function LockNotification({
  body,
  time,
  title,
}: {
  body: string;
  time: string;
  title: string;
}) {
  return (
    <div className="mt-2.5 flex w-[92%] items-start gap-2.5 rounded-[20px] bg-white/95 px-3 py-[11px] text-neutral-950 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.4)]">
      <CrmAppIcon />
      <div>
        <div className="flex justify-between text-[10.5px] font-semibold text-neutral-500">
          <span>TON CRM</span>
          <span>{time}</span>
        </div>
        <b className="mt-px block text-[12.5px]">{title}</b>
        <span className="text-xs leading-snug text-slate-700">{body}</span>
      </div>
    </div>
  );
}

function FloatingChip({
  className,
  delay,
  icon,
  label,
  sublabel,
}: {
  className: string;
  /** Entrance delay in ms, desktop only. */
  delay: number;
  icon: ReactNode;
  label: string;
  sublabel: string;
}) {
  return (
    <div
      style={{ animationDelay: `${delay}ms` }}
      className={`absolute z-10 flex items-center gap-2.5 rounded-xl border border-border bg-card px-3.5 py-2.5 text-[13px] font-semibold text-neutral-950 shadow-[0_14px_34px_-14px_rgba(15,23,43,0.35)] lg:motion-safe:animate-chip-in dark:text-neutral-100 ${className}`}
    >
      <span className="grid size-[30px] place-items-center rounded-lg bg-accent/10 text-accent">
        {icon}
      </span>
      <span>
        {label}
        <small className="block text-xs font-medium text-muted-foreground">
          {sublabel}
        </small>
      </span>
    </div>
  );
}

/*
 * Blueprint callouts over the hero phones, after the homepage's phone
 * drawing: anchor dots, leader lines with an elbow and mono part labels, and
 * a dimension line. Drawn once on load, one callout after another.
 *
 * Coordinates live in a 540 × 620 box centred on the phones, the same centre
 * the phones are laid out from. `onPhone` maps a point on a phone (in its own
 * 286 × 617 frame) to that box, following the phone's offset, tilt and scale.
 */
const BOX = { h: 620, w: 540 };
const FRAME = { h: 616, w: 286 };
const FRONT = { angle: 3, dx: 70, dy: -6, scale: 1 };
const BACK = { angle: -7, dx: -118, dy: 26, scale: 0.88 };

function onPhone(phone: typeof FRONT, x: number, y: number): [number, number] {
  const rad = (phone.angle * Math.PI) / 180;
  const lx = (x - FRAME.w / 2) * phone.scale;
  const ly = (y - FRAME.h / 2) * phone.scale;
  return [
    BOX.w / 2 + phone.dx + lx * Math.cos(rad) - ly * Math.sin(rad),
    BOX.h / 2 + phone.dy + lx * Math.sin(rad) + ly * Math.cos(rad),
  ];
}

const RUN = 22;
const ink = 'text-[#2f5fe0] dark:text-[#7a9eff]';

function Callout({
  anchor,
  delay,
  elbow,
  label,
  side,
}: {
  anchor: [number, number];
  delay: number;
  elbow: [number, number];
  label: string;
  /** Which way the label runs from the elbow. */
  side: 'left' | 'right';
}) {
  const end = elbow[0] + (side === 'right' ? RUN : -RUN);
  return (
    <g>
      <circle
        cx={anchor[0]}
        cy={anchor[1]}
        r={2.6}
        fill="currentColor"
        className="motion-safe:animate-label-in"
        style={{ animationDelay: `${delay}ms` }}
      />
      <path
        d={`M ${anchor[0]} ${anchor[1]} L ${elbow[0]} ${elbow[1]} L ${end} ${elbow[1]}`}
        pathLength={1}
        stroke="currentColor"
        strokeOpacity={0.55}
        strokeDasharray={1}
        className="motion-safe:animate-leader-draw"
        style={{ animationDelay: `${delay}ms` }}
      />
      <text
        x={end + (side === 'right' ? 6 : -6)}
        y={elbow[1]}
        dominantBaseline="middle"
        textAnchor={side === 'right' ? 'start' : 'end'}
        fill="currentColor"
        className="font-mono text-[11.5px] font-semibold tracking-wide motion-safe:animate-label-in"
        style={{ animationDelay: `${delay + 450}ms` }}
      >
        {label}
      </text>
    </g>
  );
}

function BlueprintCallouts() {
  const gap = 30;
  const dimX = FRAME.w + 20;
  const mid = FRAME.h * 0.78;
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${BOX.w} ${BOX.h}`}
      fill="none"
      strokeWidth={1}
      className={`pointer-events-none absolute top-1/2 left-1/2 z-20 hidden h-[620px] w-[540px] -translate-x-1/2 -translate-y-1/2 overflow-visible lg:block ${ink}`}
    >
      <Callout
        anchor={onPhone(BACK, 40, 180)}
        delay={CALLOUTS + 200}
        elbow={[40, -22]}
        label="APPEL ENTRANT · FICHE CRM"
        side="right"
      />
      <Callout
        anchor={onPhone(FRONT, 252, 196)}
        delay={CALLOUTS + 450}
        elbow={[500, -44]}
        label="AGENDA DU JOUR"
        side="left"
      />
      <Callout
        anchor={onPhone(FRONT, 143, 600)}
        delay={CALLOUTS + 700}
        elbow={[330, 662]}
        label="IPHONE + ANDROID"
        side="right"
      />

      {/* Height dimension, tilted with the front phone. */}
      <g
        transform={`translate(${BOX.w / 2 + FRONT.dx} ${BOX.h / 2 + FRONT.dy}) rotate(${FRONT.angle}) translate(${-FRAME.w / 2} ${-FRAME.h / 2})`}
      >
        <path
          d={`M ${dimX} 0 V ${mid - gap} M ${dimX} ${FRAME.h} V ${mid + gap} M ${dimX - 5} 0 H ${dimX + 5} M ${dimX - 5} ${FRAME.h} H ${dimX + 5}`}
          pathLength={1}
          stroke="currentColor"
          strokeOpacity={0.55}
          strokeDasharray={1}
          className="motion-safe:animate-leader-draw"
          style={{ animationDelay: `${CALLOUTS}ms` }}
        />
        <text
          transform={`translate(${dimX} ${mid}) rotate(-90)`}
          dominantBaseline="middle"
          textAnchor="middle"
          fill="currentColor"
          className="font-mono text-[11px] font-semibold motion-safe:animate-label-in"
          style={{ animationDelay: `${CALLOUTS + 450}ms` }}
        >
          844 PT
        </text>
      </g>
    </svg>
  );
}

/*
 * The hero entrance, after the homepage's blueprint phone: both phones are
 * first drawn as a wireframe in blueprint ink, then the real phones are
 * revealed over it from top to bottom, and the wireframe fades away. The
 * floating chips and the callouts land last. Desktop only, and skipped under
 * reduced motion: the phones are then simply there.
 *
 * Every time below is in ms from page load.
 */
/** The front phone goes first, so the back one never covers its wireframe. */
const REVEAL = { back: 1450, front: 1300 };
const WIRE_OUT = 2250;
const CHIPS = [2350, 2450];
/** Callouts start once the real phones are in. */
const CALLOUTS = 2400;

type Wire =
  | { kind: 'rect'; x: number; y: number; w: number; h: number; r: number }
  | { kind: 'line'; x1: number; x2: number; y: number; weight: number }
  | { kind: 'circle'; cx: number; cy: number; r: number };

/** Measured from the phones' layout, in the 286 × 616 frame. */
const SHELL: Wire[] = [
  { h: 616, kind: 'rect', r: 50, w: 286, x: 0, y: 0 },
  { h: 594, kind: 'rect', r: 40, w: 264, x: 11, y: 11 },
  { h: 26, kind: 'rect', r: 13, w: 90, x: 98, y: 21 },
];
const BACK_WIRES: Wire[] = [
  ...SHELL,
  { kind: 'line', weight: 3, x1: 92, x2: 194, y: 96 },
  { kind: 'line', weight: 8, x1: 64, x2: 222, y: 128 },
  { kind: 'line', weight: 3, x1: 72, x2: 214, y: 158 },
  { h: 81, kind: 'rect', r: 16, w: 222, x: 32, y: 185 },
  { kind: 'line', weight: 3, x1: 47, x2: 140, y: 206 },
  { kind: 'line', weight: 3, x1: 47, x2: 228, y: 229 },
  { kind: 'line', weight: 3, x1: 47, x2: 170, y: 248 },
  { cx: 77, cy: 526, kind: 'circle', r: 31 },
  { cx: 209, cy: 526, kind: 'circle', r: 31 },
];
const FRONT_WIRES: Wire[] = [
  ...SHELL,
  { kind: 'line', weight: 10, x1: 92, x2: 194, y: 100 },
  { kind: 'line', weight: 3, x1: 100, x2: 187, y: 146 },
  { h: 119, kind: 'rect', r: 20, w: 232, x: 27, y: 170 },
  { kind: 'line', weight: 3, x1: 41, x2: 110, y: 189 },
  { kind: 'line', weight: 3, x1: 56, x2: 190, y: 216 },
  { kind: 'line', weight: 3, x1: 56, x2: 165, y: 257 },
  { h: 120, kind: 'rect', r: 20, w: 243, x: 22, y: 299 },
  { h: 32, kind: 'rect', r: 9, w: 32, x: 34, y: 310 },
  { kind: 'line', weight: 3, x1: 76, x2: 200, y: 318 },
  { kind: 'line', weight: 3, x1: 76, x2: 245, y: 342 },
  { kind: 'line', weight: 3, x1: 76, x2: 220, y: 360 },
  { h: 87, kind: 'rect', r: 20, w: 243, x: 22, y: 429 },
  { h: 32, kind: 'rect', r: 9, w: 32, x: 34, y: 440 },
  { kind: 'line', weight: 3, x1: 76, x2: 210, y: 448 },
  { kind: 'line', weight: 3, x1: 76, x2: 235, y: 472 },
];

function WireShape({ delay, wire }: { delay: number; wire: Wire }) {
  const draw = {
    className: 'animate-wire-draw',
    pathLength: 1,
    stroke: 'currentColor',
    strokeDasharray: 1,
    style: { animationDelay: `${delay}ms` },
  };
  if (wire.kind === 'rect') {
    return (
      <rect
        {...draw}
        x={wire.x}
        y={wire.y}
        width={wire.w}
        height={wire.h}
        rx={wire.r}
        strokeWidth={wire.r >= 40 ? 2 : 1.25}
      />
    );
  }
  if (wire.kind === 'circle') {
    return <circle {...draw} cx={wire.cx} cy={wire.cy} r={wire.r} />;
  }
  return (
    <path
      {...draw}
      d={`M ${wire.x1} ${wire.y} H ${wire.x2}`}
      strokeOpacity={0.4}
      strokeWidth={wire.weight}
    />
  );
}

function phoneTransform(phone: typeof FRONT) {
  return `translate(${BOX.w / 2 + phone.dx} ${BOX.h / 2 + phone.dy}) rotate(${phone.angle}) scale(${phone.scale}) translate(${-FRAME.w / 2} ${-FRAME.h / 2})`;
}

function WireframePhones() {
  const phones = [
    { start: 0, phone: BACK, wires: BACK_WIRES },
    { start: 150, phone: FRONT, wires: FRONT_WIRES },
  ];
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${BOX.w} ${BOX.h}`}
      fill="none"
      className={`pointer-events-none absolute top-1/2 left-1/2 hidden h-[620px] w-[540px] -translate-x-1/2 -translate-y-1/2 overflow-visible motion-safe:lg:block motion-safe:lg:animate-wire-out ${ink}`}
      style={{ animationDelay: `${WIRE_OUT}ms` }}
    >
      {phones.map(({ phone, start, wires }) => (
        <g key={start} transform={phoneTransform(phone)}>
          {/* Paper under the outline, so the front phone hides the back one. */}
          <rect
            width={FRAME.w}
            height={FRAME.h}
            rx={50}
            className="animate-label-in fill-background"
            style={{ animationDelay: `${start}ms` }}
          />
          {wires.map((wire, index) => (
            <WireShape
              key={index}
              wire={wire}
              delay={
                index < SHELL.length
                  ? start + index * 150
                  : 550 + start + (index - SHELL.length) * 60
              }
            />
          ))}
        </g>
      ))}
    </svg>
  );
}

/** The two hero phones: an incoming call and the lock screen. */
export function HeroPhones() {
  return (
    <div
      role="img"
      aria-label="Deux téléphones : un appel entrant de Pierre Dupont avec le contexte du CRM, et un écran verrouillé avec les rendez-vous du jour et les notifications de ton CRM."
      className="relative flex h-[600px] items-center justify-center lg:h-[620px]"
    >
      <div className="absolute size-[480px] max-w-full rounded-full bg-[radial-gradient(circle,rgba(21,93,252,0.28),transparent_65%)] blur-[10px]" />

      <WireframePhones />

      <PhoneFrame
        className="absolute hidden -translate-x-[118px] translate-y-[26px] -rotate-[7deg] scale-[0.88] sm:block lg:motion-safe:animate-phone-reveal"
        style={{ animationDelay: `${REVEAL.back}ms` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-slate-800 to-neutral-950" />
        <div className="relative flex h-full w-full flex-col items-center">
          <Island />
          <div className="mt-10 text-[13px] opacity-70">
            Appel entrant · mobile
          </div>
          <div className={`mt-1.5 text-[28px] font-semibold ${display}`}>
            Pierre Dupont
          </div>
          <div className="mt-0.5 text-[13px] opacity-85">
            Boulangerie Dupont · Lille
          </div>
          <div className="mt-[18px] w-[84%] rounded-2xl border border-white/10 bg-white/10 px-3.5 py-3 leading-relaxed">
            <div className="text-[10px] font-bold uppercase tracking-widest opacity-60">
              Depuis ton CRM
            </div>
            Devis de 4 800 € envoyé le 2/12.
            <br />
            Relance prévue jeudi.
          </div>
          <div className="mt-auto mb-12 flex gap-[70px]">
            <span className="size-[62px] rounded-full bg-red-500" />
            <span className="size-[62px] rounded-full bg-green-500" />
          </div>
        </div>
      </PhoneFrame>

      <PhoneFrame
        className="relative sm:translate-x-[70px] sm:-translate-y-1.5 sm:rotate-3 lg:motion-safe:animate-phone-reveal"
        style={{ animationDelay: `${REVEAL.front}ms` }}
      >
        <div className="absolute inset-0 bg-[linear-gradient(165deg,#3b6cf6_0%,#1c398e_45%,#0f172b_100%)]" />
        <div className="relative flex h-full w-full flex-col items-center">
          <Island />
          <div
            className={`mt-5 text-[66px] font-semibold leading-none ${display}`}
          >
            9:41
          </div>
          <div className="mt-1 text-[13px] font-medium opacity-85">
            mardi 8 décembre
          </div>
          <div className="mt-4 w-[88%] rounded-[20px] bg-white/15 px-3.5 py-3 backdrop-blur-md">
            <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest opacity-80">
              <span>Ton CRM</span>
              <span>Aujourd’hui</span>
            </div>
            {[
              [
                '10:00 · Boulangerie Dupont',
                'Lille · relance devis',
                'bg-green-300',
              ],
              ['14:30 · Sophie Martin', 'Roubaix · démo', 'bg-blue-300'],
            ].map(([title, place, bar]) => (
              <div key={title} className="mt-2 flex items-center gap-2.5">
                <span
                  className={`h-[26px] w-[3px] shrink-0 rounded-sm ${bar}`}
                />
                <div>
                  <b className="block text-[12.5px]">{title}</b>
                  <span className="text-[11px] opacity-75">{place}</span>
                </div>
              </div>
            ))}
          </div>
          <LockNotification
            time="maintenant"
            title="Tu es chez Boulangerie Dupont"
            body="Dernier échange : devis envoyé le 2/12. Ouvrir la fiche ?"
          />
          <LockNotification
            time="il y a 2 min"
            title="3 notes synchronisées ✓"
            body="Prises sans réseau, envoyées dès le retour de la 4G."
          />
        </div>
      </PhoneFrame>

      <FloatingChip
        className="top-2.5 right-0 sm:top-[300px] xl:-right-12"
        delay={CHIPS[0]}
        icon={<Icon icon={CheckCircleIcon} className="size-[18px]" />}
        label="+6 notes par jour"
        sublabel="saisies sur le terrain"
      />
      <FloatingChip
        className="bottom-5 left-0 sm:bottom-[60px] xl:-left-5"
        delay={CHIPS[1]}
        icon={<Icon icon={CheckIcon} className="size-[18px]" />}
        label="0 relance oubliée"
        sublabel="rappel au bon moment"
      />
      <BlueprintCallouts />
    </div>
  );
}

const mini =
  'rounded-[20px] p-3.5 text-[13px] shadow-[0_20px_40px_-20px_rgba(15,23,43,0.5)]';
const miniLight = `${mini} border border-border bg-card text-neutral-950 dark:text-neutral-100`;
const miniKey = 'text-[10px] font-bold uppercase tracking-widest';
const blueGradient = 'bg-[linear-gradient(160deg,#3b6cf6,#1c398e)]';
const callGradient = 'bg-gradient-to-b from-slate-800 to-neutral-950';

function Row({
  children,
  className = 'bg-white/10',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`mt-2 flex items-center justify-between rounded-[10px] px-2.5 py-2 ${className}`}
    >
      {children}
    </div>
  );
}

function SentStatus() {
  return (
    <span className="rounded-full bg-green-500/20 px-2 py-0.5 text-[11px] font-bold text-green-300">
      Envoyée
    </span>
  );
}

const DEFAULT_SCHEDULE: Array<[string, string, string]> = [
  ['10:00', 'Boulangerie Dupont', 'Lille'],
  ['14:30', 'Sophie Martin', 'Roubaix'],
  ['16:00', 'Garage Lemaire', 'Tourcoing'],
];

/** `rows` are `[time, who, where]`; defaults to the sales-rep day. */
export function MiniSchedule({
  rows = DEFAULT_SCHEDULE,
}: {
  rows?: Array<[string, string, string]>;
}) {
  return (
    <div className={`${mini} ${blueGradient} text-white`}>
      <div className={`${miniKey} opacity-70`}>Ton CRM · Aujourd’hui</div>
      {rows.map(([time, name, city]) => (
        <Row key={time} className="bg-white/15">
          <span>
            <b>{time}</b> {name}
          </span>
          <span className="opacity-70">{city}</span>
        </Row>
      ))}
    </div>
  );
}

export function MapIllustration({
  className = 'block w-full',
  withDot = false,
}: {
  className?: string;
  withDot?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 340 150"
      preserveAspectRatio="xMidYMid slice"
      className={`bg-background ${className}`}
      aria-hidden="true"
    >
      <g className="stroke-border" strokeWidth="10" fill="none">
        <path d="M0 40H340M0 110H340M80 0V150M240 0V150" />
      </g>
      <circle
        cx="160"
        cy="75"
        r="52"
        fill="rgba(21,93,252,.10)"
        stroke="rgba(21,93,252,.45)"
        strokeDasharray="5 5"
      />
      <circle cx="160" cy="75" r="26" fill="rgba(21,93,252,.15)" />
      <path
        d="M160 52c-10 0-17 7-17 16 0 12 17 27 17 27s17-15 17-27c0-9-7-16-17-16z"
        fill="#155dfc"
      />
      <circle cx="160" cy="68" r="6" fill="#fff" />
      {withDot && (
        <circle
          cx="205"
          cy="92"
          r="8"
          fill="#00c758"
          stroke="#fff"
          strokeWidth="3"
        />
      )}
    </svg>
  );
}

export function MiniArrival({
  detail = 'Devis 4 800 € · relance jeudi',
  place = 'Boulangerie Dupont',
}: {
  detail?: string;
  place?: string;
}) {
  return (
    <div className={`${miniLight} overflow-hidden !p-0`}>
      <MapIllustration withDot />
      <div className="flex items-center gap-2.5 px-3.5 py-3">
        <CrmAppIcon size="sm" />
        <span>
          <b>Tu es {place}</b>
          <br />
          <span className="text-xs text-neutral-500">{detail}</span>
        </span>
      </div>
    </div>
  );
}

const DEFAULT_OUTBOX = [
  'Note · Boulangerie Dupont',
  'Photo vitrine',
  'Tâche · rappeler jeudi',
];

export function MiniOutbox({ rows = DEFAULT_OUTBOX }: { rows?: string[] }) {
  return (
    <div className={`${mini} bg-neutral-900 text-white`}>
      <div className="flex justify-between">
        <span className={`${miniKey} opacity-70`}>File d’envoi</span>
        <span className="text-[11px] opacity-60">📶 réseau revenu</span>
      </div>
      {rows.map((row) => (
        <Row key={row}>
          <span>{row}</span>
          <SentStatus />
        </Row>
      ))}
    </div>
  );
}

export function MiniCall({
  name = 'Pierre Dupont',
  subtitle,
}: {
  name?: string;
  subtitle: string;
}) {
  return (
    <div className={`${mini} ${callGradient} p-5 text-center text-white`}>
      <div className="text-[11px] opacity-60">Appel entrant</div>
      <div className={`mt-1 text-2xl font-semibold ${display}`}>{name}</div>
      <div className="text-xs opacity-80">{subtitle}</div>
      <div className="mt-4 flex justify-center gap-12">
        <span className="size-11 rounded-full bg-red-500" />
        <span className="size-11 rounded-full bg-green-500" />
      </div>
    </div>
  );
}

export function ShareSheet({ second }: { second: [string, string] }) {
  const targets: Array<[string, string]> = [
    ['✉️', 'Mail'],
    second,
    ['C', 'Ton CRM'],
    ['📁', 'Fichiers'],
  ];
  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-3.5">
      {targets.map(([icon, label]) =>
        label === 'Ton CRM' ? (
          <div
            key={label}
            className="flex min-w-0 flex-col items-center gap-1.5 text-center text-[11px] font-bold text-blue-600 dark:text-blue-400"
          >
            <span className="grid aspect-square w-full max-w-[46px] place-items-center rounded-xl bg-blue-600 font-display text-xl font-bold text-white ring-4 ring-blue-600/10">
              C
            </span>
            {label}
          </div>
        ) : (
          <div
            key={label}
            className="flex min-w-0 flex-col items-center gap-1.5 text-center text-[11px] text-muted-foreground"
          >
            <span
              className="grid aspect-square w-full max-w-[46px] place-items-center rounded-xl border border-border bg-card text-xl"
              aria-hidden="true"
            >
              {icon}
            </span>
            {label}
          </div>
        ),
      )}
    </div>
  );
}

export function MiniShare({ file = 'Devis-signé.pdf' }: { file?: string }) {
  return (
    <div className={miniLight}>
      <div className={`${miniKey} text-neutral-500`}>Partager « {file} »</div>
      <div className="mt-3">
        <ShareSheet second={['💬', 'Messages']} />
      </div>
    </div>
  );
}

export function MiniSummary({
  summary = '6 notes · 2 tâches · 1 devis',
}: {
  summary?: string;
}) {
  return (
    <div className={`${miniLight} flex items-center gap-3.5`}>
      <span className="grid size-[46px] shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
        <Icon icon={CheckIcon} size="lg" />
      </span>
      <span>
        <b className={`text-lg ${display}`}>{summary}</b>
        <br />
        <span className="text-[13px] text-neutral-500">
          saisis sur le terrain aujourd’hui
        </span>
      </span>
    </div>
  );
}

/** Small illustration boxes used at the top of the benefit cards. */
export function BentoIllustration({
  children,
  tone = 'default',
}: {
  children: ReactNode;
  tone?: 'default' | 'blue' | 'call';
}) {
  const tones = {
    blue: `${blueGradient} border-0 flex-col items-stretch justify-center gap-1.5 p-4 text-white`,
    call: `${callGradient} border-0 flex-col text-white`,
    default: 'border border-border bg-background',
  };
  return (
    <div
      aria-hidden="true"
      className={`relative flex min-h-[150px] items-center justify-center overflow-hidden rounded-xl ${tones[tone]}`}
    >
      {children}
    </div>
  );
}

export function CallIllustration() {
  return (
    <BentoIllustration tone="call">
      <div className="text-[11px] opacity-60">Appel entrant</div>
      <div className={`text-[26px] font-semibold ${display}`}>
        Pierre Dupont
      </div>
      <div className="text-xs opacity-80">
        Boulangerie Dupont · client depuis 2023
      </div>
    </BentoIllustration>
  );
}

export function QueueIllustration() {
  return (
    <BentoIllustration>
      <div className="flex w-full flex-col gap-2 p-3.5 text-[13px]">
        <div className="flex justify-between">
          <span>Note Dupont</span>
          <Badge variant="yellow" size="sm">
            En attente
          </Badge>
        </div>
        <div className="flex justify-between">
          <span>Photo vitrine</span>
          <Badge variant="accent" size="sm">
            Envoyée
          </Badge>
        </div>
      </div>
    </BentoIllustration>
  );
}

export function ScheduleIllustration() {
  return (
    <BentoIllustration tone="blue">
      <div className={`${miniKey} opacity-80`}>Aujourd’hui</div>
      <div className="text-sm">
        <b>10:00</b> Dupont
      </div>
      <div className="text-sm">
        <b>14:30</b> Martin
      </div>
    </BentoIllustration>
  );
}

export function VoiceIllustration() {
  return (
    <BentoIllustration>
      <div className="relative size-[84px] rounded-full bg-[conic-gradient(from_0deg,#155dfc,#a13ed1,#fb2c36,#fac800,#00c758,#155dfc)] blur-[1px] motion-safe:animate-spin motion-safe:[animation-duration:6s]">
        <div className="absolute inset-2.5 rounded-full bg-background opacity-85" />
      </div>
      <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-xl border border-border bg-card px-3 py-1.5 text-[13px] font-medium">
        « Note pour Dupont… »
      </div>
    </BentoIllustration>
  );
}
