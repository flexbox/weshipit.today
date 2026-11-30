import type { ReportSection, SelfAudit, SelfAuditMeta } from './types';

/**
 * The iPhone Duo readiness check: 12 Checks on adapting a React Native app
 * to the first foldable iPhone (released October 23, 2026).
 *
 * Unlike the other Self-Audits, each Check has three named answers instead
 * of No / Unknown / Yes, each with its own penalty and effort, so the page
 * can show an effort estimate. Those answers live in DUO_ANSWERS; the Report
 * only needs to know which Checks lost points (every Gap is a No).
 */

type DuoPriority = 'first' | 'layout' | 'qa' | 'optional';

export const IPHONE_DUO_PATH = '/react-native-iphone-duo-readiness';

/** Day rate range used to price the effort, in euros. */
export const DAY_RATE_LOW = 550;
export const DAY_RATE_HIGH = 750;
/** Productive dev days per week and per developer. */
export const DEV_DAYS_PER_WEEK = 3.5;
/** QA added on top of the fixes: Duo simulator, hinge poses, Split View. */
export const QA_RATIO = 0.15;

export interface DuoAnswer {
  label: string;
  /** Points lost out of 100. */
  penalty: number;
  /** Dev days to fix. `screens` is the number of screens the visitor gave. */
  days: (screens: number) => number;
  /**
   * False when the answer costs points but the Check's fix does not apply
   * (no list/detail screen to turn into two panes). Defaults to true when
   * the penalty is above zero.
   */
  gap?: false;
}

export interface DuoQuestion {
  /** One line under the question, explaining why it matters. */
  help: string;
  /**
   * Worst answer first, best answer last (it costs nothing), so every
   * question reads like No → Yes: older versions on the left.
   */
  answers: DuoAnswer[];
}

/** Category weights: the four add up to 100 points. */
export const DUO_ZONES: Record<string, { weight: number; summary: string }> = {
  foundation: {
    summary:
      'The hinge, rail and reserved region APIs ship with iOS 27.1, React Native 0.88 and Expo SDK 58.',
    weight: 20,
  },
  fold: {
    summary:
      'The fold is a reserved region, separate from the safe areas. Nothing people need to read or tap belongs there.',
    weight: 22,
  },
  rail: {
    summary:
      'iOS 27 moves the status bar, tab bar and toolbar into a vertical rail on one edge of the open screen. It needs an 84 pt inset on the left or the right.',
    weight: 30,
  },
  window: {
    summary:
      'The window changes size when the device folds, and in Split View the left window is only 469 pt wide.',
    weight: 28,
  },
};

const perScreen = (rate: number) => (screens: number) => screens * rate;
const fixed = (days: number) => () => days;

export const DUO_ANSWERS: Record<string, DuoQuestion> = {
  f1: {
    answers: [
      {
        days: perScreen(0.08),
        label: 'Forms, players and buttons centered everywhere',
        penalty: 9,
      },
      {
        days: perScreen(0.04),
        label: 'A few screens with a centered button or field',
        penalty: 5,
      },
      {
        days: fixed(0),
        label: 'None: our screens are full-width lists',
        penalty: 0,
      },
    ],
    help: 'On a screen that opens like a book, the horizontal center is the fold.',
  },
  f2: {
    answers: [
      {
        days: fixed(2),
        label: 'Carousels and full-width rows on the main screens',
        penalty: 6,
      },
      {
        days: fixed(1),
        label: 'One or two secondary carousels',
        penalty: 3,
      },
      { days: fixed(0), label: 'No horizontal carousel', penalty: 0 },
    ],
    help: 'A full-width carousel inside a ScrollView needs its own trailing horizontal padding.',
  },
  f3: {
    answers: [
      {
        days: fixed(0),
        label: 'List, then detail, in a stack navigator',
        penalty: 7,
      },
      {
        days: fixed(0),
        gap: false,
        label: 'The app has no list/detail screens',
        penalty: 3,
      },
      {
        days: fixed(0),
        label: 'Yes, we already have an adaptive list/detail view',
        penalty: 0,
      },
    ],
    help: 'On a large open screen, list-then-detail navigation leaves half the surface empty.',
  },
  r1: {
    answers: [
      {
        days: perScreen(0.12),
        label: 'No, our horizontal margins are hard-coded',
        penalty: 12,
      },
      {
        days: perScreen(0.05),
        label: 'Partly: only top and bottom',
        penalty: 6,
      },
      {
        days: fixed(0),
        label: 'Yes, we read the left and right insets',
        penalty: 0,
      },
    ],
    help: 'The rail takes 84 pt on one edge. Without a horizontal inset, your content slides under it.',
  },
  r2: {
    answers: [
      {
        days: fixed(2),
        label: 'Floating buttons, toasts and snackbars, all hard-coded',
        penalty: 9,
      },
      {
        days: fixed(1),
        label: 'A few, with hard-coded values',
        penalty: 5,
      },
      {
        days: fixed(0),
        label: 'None, or all positioned from the insets',
        penalty: 0,
      },
    ],
    help: 'A floating button at right: 16 lands under the rail. It needs insets.right + 16.',
  },
  r3: {
    answers: [
      {
        days: fixed(3),
        label: 'Fully custom JavaScript tab bar',
        penalty: 9,
      },
      {
        days: fixed(2.5),
        label: 'Drawer or custom navigation',
        penalty: 6,
      },
      {
        days: fixed(0),
        label: 'Native tab bar (NativeTabs, React Navigation 8)',
        penalty: 0,
      },
    ],
    help: 'A native tab bar moves into the rail or a sidebar by itself. A custom JavaScript bar falls back to a minimal compatibility mode.',
  },
  s1: {
    answers: [
      { days: fixed(12), label: '0.85 or earlier', penalty: 8 },
      { days: fixed(5), label: '0.86 or 0.87', penalty: 4 },
      { days: fixed(0), label: '0.88 or later', penalty: 0 },
    ],
    help: 'SceneDelegate support, required by the iOS 27 SDK, arrives in React Native 0.88.',
  },
  s2: {
    answers: [
      { days: fixed(3), label: 'Bare React Native, no Expo', penalty: 6 },
      { days: fixed(4), label: 'Expo SDK 56 or 57', penalty: 3 },
      { days: fixed(0), label: 'Expo SDK 58', penalty: 0 },
    ],
    help: 'expo-hinge, ArrangementView and useVerticalBarEdgeIOS ship with SDK 58. Without Expo, you write the native equivalents.',
  },
  s3: {
    answers: [
      {
        days: fixed(2),
        label: 'Whole app locked to portrait, with requireFullScreen',
        penalty: 6,
      },
      {
        days: fixed(1),
        label: 'Portrait locked on a few screens',
        penalty: 3,
      },
      { days: fixed(0), label: 'No orientation lock', penalty: 0 },
    ],
    help: 'On iOS 27, an orientation lock is only a preference: lockAsync can be refused and requireFullScreen no longer opts you out.',
  },
  w1: {
    answers: [
      {
        days: perScreen(0.1),
        label: 'Dimensions.get(), cached at startup',
        penalty: 10,
      },
      {
        days: perScreen(0.04),
        label: 'A mix of both, depending on the screen',
        penalty: 5,
      },
      {
        days: fixed(0),
        label: 'useWindowDimensions, read at render',
        penalty: 0,
      },
    ],
    help: 'A width read once when the module loads is stale as soon as the window grows.',
  },
  w2: {
    answers: [
      {
        days: perScreen(0.15),
        label: 'Designed for a single phone width',
        penalty: 10,
      },
      {
        days: perScreen(0.06),
        label: 'A few fixed widths here and there',
        penalty: 5,
      },
      {
        days: fixed(0),
        label: 'Fluid layout: flex and percentages',
        penalty: 0,
      },
    ],
    help: 'The open screen should let the layout grow, instead of showing a stretched phone design.',
  },
  w3: {
    answers: [
      {
        days: fixed(2),
        label: 'Never tested below 400 pt wide',
        penalty: 8,
      },
      { days: fixed(1), label: 'On tablets only', penalty: 4 },
      {
        days: fixed(0),
        label: 'Yes, in Split View and on tablets',
        penalty: 0,
      },
    ],
    help: 'In Split View the left window is 469 pt wide. Your app has to stay usable at that width.',
  },
};

/** Optional two-pane work, priced apart from the fixes. */
export function twoPaneDays(screens: number): number {
  return Math.ceil(4 + screens * 0.25);
}

/** Weeks and outsourced cost for a number of dev days, shared by the page and the Report. */
export function effortFor(days: number, devs: number) {
  return {
    costHigh: days * DAY_RATE_HIGH,
    costLow: days * DAY_RATE_LOW,
    weeks: days / Math.max(1, devs) / DEV_DAYS_PER_WEEK,
  };
}

export function formatWeeks(weeks: number): string {
  return weeks < 1 ? 'under 1' : weeks.toFixed(weeks < 10 ? 1 : 0);
}

export const formatEuros = (amount: number) =>
  `€${amount.toLocaleString('en-US')}`;

/** Points lost per Category, as the quiz sends them: `rail:14,window:13`. */
export function encodeZones(lost: Record<string, number>): string {
  return Object.entries(lost)
    .map(([key, points]) => `${key}:${points}`)
    .join(',');
}

/** A whole number from the request, or null when missing or out of range. */
function count(value: unknown, min: number, max: number): number | null {
  return typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= min &&
    value <= max
    ? value
    : null;
}

/**
 * The effort estimate and the score per area, rebuilt from the numbers the
 * page sent. The page shows the score only: these are in the email.
 */
function reportDetails(meta: SelfAuditMeta): ReportSection[] {
  const sections: ReportSection[] = [];
  const days = count(meta.days, 0, 2000);
  const devs = count(meta.devs, 1, 12);
  const screens = count(meta.screens, 5, 120);
  if (days !== null && devs !== null && screens !== null) {
    const { costHigh, costLow, weeks } = effortFor(days, devs);
    const twoPane = count(meta.two_pane, 1, 100);
    sections.push({
      lines: [
        `${days} dev days of fixes, testing included.`,
        `${formatWeeks(weeks)} weeks with ${devs} mobile dev${devs > 1 ? 's' : ''}.`,
        `${formatEuros(costLow)} to ${formatEuros(costHigh)} if outsourced, at ${formatEuros(DAY_RATE_LOW)} to ${formatEuros(DAY_RATE_HIGH)} a day.`,
        ...(twoPane
          ? [
              `Optional, on top: about ${twoPane} dev days to turn your list/detail flow into a two-pane layout.`,
            ]
          : []),
      ],
      title: `Estimated effort for ${screens} screens`,
    });
  }
  if (typeof meta.zones === 'string') {
    const lost = new Map(
      meta.zones.split(',').map((pair) => {
        const [key, points] = pair.split(':');
        return [key, Number(points)] as const;
      }),
    );
    const lines = IPHONE_DUO_READINESS.categories.flatMap(({ key, label }) => {
      const { weight } = DUO_ZONES[key];
      const points = lost.get(key);
      return points !== undefined &&
        Number.isInteger(points) &&
        points >= 0 &&
        points <= weight
        ? [`${label}: ${weight - points}/${weight}`]
        : [];
    });
    if (lines.length) sections.push({ lines, title: 'Score by risk area' });
  }
  return sections;
}

function getVerdict(score: number) {
  if (score >= 80) {
    return {
      label: 'Ready to unfold',
      text: 'Your layout already handles the rail and the resizing window. What is left: a test pass on the iPhone Duo simulator, and a head start on using the extra space before your competitors do.',
    };
  }
  if (score >= 50) {
    return {
      label: 'One sprint away',
      text: 'Nothing structural to rebuild: insets, widths and a test pass. It is the most common result, and the cheapest one to fix before user feedback starts coming in.',
    };
  }
  return {
    label: 'Plan a layout overhaul',
    text: 'Your app is built for a single phone width. On an open screen it will look stretched, with content under the rail or across the fold. Plan it as a project in your roadmap, with its own sprint.',
  };
}

export const IPHONE_DUO_READINESS: SelfAudit<DuoPriority> = {
  categories: [
    {
      key: 'rail',
      label: 'Vertical rail',
      checks: [
        {
          fix: "Wrap your screens in SafeAreaView from react-native-safe-area-context with edges={['left', 'right']}, and read which edge the rail is on with useVerticalBarEdgeIOS().",
          id: 'r1',
          label: 'Apply horizontal safe areas',
          priority: 'layout',
          text: 'Do your screens apply horizontal safe areas?',
        },
        {
          fix: 'Position floating buttons, toasts and snackbars at insets.right + 16 instead of right: 16, and handle left the same way as right for RTL.',
          id: 'r2',
          label: 'Offset floating elements by the insets',
          priority: 'layout',
          text: 'Do you have elements absolutely positioned on the edges?',
        },
        {
          fix: "Move to a native tab bar: NativeTabs accepts preferredPlacement 'sidebar', 'tabBar' or 'automatic' and moves into the rail by itself. A JavaScript TabList in the rail position is not supported.",
          id: 'r3',
          label: 'Switch to a native tab bar',
          priority: 'layout',
          text: 'How is your main navigation built?',
        },
      ],
    },
    {
      key: 'window',
      label: 'Resizing window',
      checks: [
        {
          fix: 'Replace cached Dimensions.get() calls with useWindowDimensions, read at render, or let flex decide. A cached value is stale as soon as the window grows.',
          id: 'w1',
          label: 'Switch to useWindowDimensions',
          priority: 'layout',
          text: 'How do you read the window width?',
        },
        {
          fix: 'Let the layout grow instead of switching designs: flex and percentages rather than widths in points. Check every screen at the open width.',
          id: 'w2',
          label: 'Make the layout fluid',
          priority: 'layout',
          text: 'Does your design handle a variable width?',
        },
        {
          fix: 'Add a test pass at 469 pt wide, the size of the left window in Split View, on the iPhone Duo simulator in Xcode 27.1.',
          id: 'w3',
          label: 'Test in a narrow window',
          priority: 'qa',
          text: 'Have you tested your app in a narrow window?',
        },
      ],
    },
    {
      key: 'fold',
      label: 'The fold',
      checks: [
        {
          fix: 'Read the reserved regions with useReservedRegions() from react-native-reserved-regions, or let <ArrangementView> place your two panes on each side of the fold.',
          id: 'f1',
          label: 'Move critical content off the fold',
          priority: 'layout',
          text: 'Is critical content centered horizontally?',
        },
        {
          fix: 'Put the horizontal padding on the carousel content instead of the ScrollView, so the last card does not end up under the rail.',
          id: 'f2',
          label: 'Pad carousels through their content',
          priority: 'layout',
          text: 'Do you use carousels or full-width rows?',
        },
        {
          fix: "Turn your list/detail flow into an <ArrangementView> from @expo/ui/swift-ui with arrangementViewStyle('split'), or a <SplitView> from Expo Router (experimental in SDK 58).",
          id: 'f3',
          label: 'Add a two-pane layout',
          priority: 'optional',
          text: 'Does your app use a two-pane layout?',
        },
      ],
    },
    {
      key: 'foundation',
      label: 'Foundation',
      checks: [
        {
          fix: 'React Native 0.88 adds SceneDelegate support, required by the UIScene lifecycle of the iOS 27 SDK, with no visible breaking change. Upgrade on its own branch with the Upgrade Helper (https://react-native-community.github.io/upgrade-helper/).',
          id: 's1',
          label: 'Upgrade to React Native 0.88',
          priority: 'first',
          text: 'Which React Native version do you run?',
        },
        {
          command: 'npx expo install expo@^58.0.0 --fix',
          fix: 'SDK 58 brings expo-hinge (getHinge, addHingeListener), <ArrangementView> and useVerticalBarEdgeIOS() in expo-status-bar. Without it, each API has to be written natively.',
          id: 's2',
          label: 'Upgrade to Expo SDK 58',
          priority: 'first',
          text: 'Which Expo SDK do you use?',
        },
        {
          fix: 'You can keep a portrait preference, but your layout must fill the screen in every pose. Test the app unfolded without counting on the lock.',
          id: 's3',
          label: 'Treat orientation as a preference',
          priority: 'qa',
          text: 'Do you lock the app orientation?',
        },
      ],
    },
  ],
  getVerdict,
  id: 'iphone-duo-readiness',
  locale: 'en',
  name: 'iPhone Duo readiness check',
  page: {
    cta: {
      href: '/audit',
      label: 'Discover the full audit',
      text: 'We audit your React Native codebase in two weeks: build times, version debt, crash rate, release cadence, and a prioritized backlog that includes new screen formats.',
    },
    eyebrow: '12 questions · 3 minutes',
    form: {
      bullets: [
        'Your effort estimate: dev days, weeks with your team and the outsourced cost',
        'Your score for each risk area: rail, window, fold and foundation',
        'Every fix in order, with the exact API to use: SafeAreaView edges, useWindowDimensions, NativeTabs, ArrangementView',
      ],
      text: 'The effort estimate for your app and the full adaptation plan come by email, within a few minutes.',
      title: 'Get your effort estimate and plan',
    },
    intro:
      'Apple released the iPhone Duo, its first foldable iPhone, on October 23, 2026. Answer 12 layout questions to get your readiness score, then your effort estimate in dev days and an ordered adaptation plan by email.',
    resetLabel: 'Restart the check',
    title: 'Is your React Native app ready for the iPhone Duo?',
  },
  priorities: [
    { key: 'first', label: 'Start here' },
    { key: 'layout', label: 'Layout fixes' },
    { key: 'qa', label: 'Test before you ship' },
    { key: 'optional', label: 'Optional: use the extra space' },
  ],
  report: {
    closing: {
      path: IPHONE_DUO_PATH,
      text: 'Shipped a few fixes? Take the check again and compare your score:',
    },
    details: (meta) => reportDetails(meta),
    offer: 'Want us to adapt your screens with you?',
    subject: 'Your iPhone Duo plan',
  },
};
