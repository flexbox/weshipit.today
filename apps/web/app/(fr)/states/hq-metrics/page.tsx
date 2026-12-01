'use client';

// Throwaway state workbench for /hq/metrics: delete this folder when done.
import { Suspense } from 'react';
import {
  MetricsView,
  type Snapshot,
} from '../../../../components/hq/metrics-view';
import { type StateGroup, StateSwitcher, useActiveState } from './switcher';

const GROUPS: StateGroup[] = [
  {
    id: 'history',
    label: 'Historique',
    states: [
      { id: 'empty', label: 'Jamais rafraîchi' },
      { id: 'first-refresh', label: 'Premier rafraîchissement' },
      { id: 'typical', label: 'Deux semaines de suivi' },
    ],
  },
  {
    id: 'refresh',
    label: 'Rafraîchissement',
    states: [
      { id: 'partial-failure', label: 'X et LinkedIn en échec' },
      { id: 'linkedin-blocked', label: 'LinkedIn jamais récupéré' },
      { id: 'shipmail-no-access', label: 'Clé Shipmail sans lecture' },
      { id: 'save-error', label: 'Enregistrement impossible' },
    ],
  },
];

const MINUTE = 60_000;
const at = (minutesAgo: number) =>
  new Date(Date.now() - minutesAgo * MINUTE).toISOString();
const row = (
  channel: string,
  value: number,
  minutesAgo: number,
  extra: Partial<Snapshot> = {},
): Snapshot => ({
  channel,
  exact: true,
  source: 'fetch',
  taken_at: at(minutesAgo),
  value,
  ...extra,
});

const WEEK = 7 * 24 * 60;

/** Today's refresh, newest first, as the page selects it. */
const today = [
  row('newsletter', 453, 3),
  row('leads', 4, 3),
  row('youtube', 1130, 3, { exact: false }),
  row('bluesky', 1262, 3),
  row('x', 3454, 3),
  row('linkedin', 20412, 2, { source: 'manual' }),
];
const lastWeek = [
  row('newsletter', 441, WEEK),
  row('leads', 1, WEEK),
  row('youtube', 1120, WEEK, { exact: false }),
  row('bluesky', 1270, WEEK),
  row('x', 3461, WEEK),
  row('linkedin', 20000, WEEK, { exact: false }),
];
const firstRefresh = [
  row('newsletter', 453, 2),
  row('leads', 4, 2),
  row('youtube', 1130, 2, { exact: false }),
  row('bluesky', 1262, 2),
  row('x', 3454, 2),
  row('linkedin', 20000, 2, { exact: false }),
];
const sortNewest = (rows: Snapshot[]) =>
  [...rows].sort((a, b) => b.taken_at.localeCompare(a.taken_at));
const without = (rows: Snapshot[], channels: string[]) =>
  rows.filter((r) => !channels.includes(r.channel));

const FIXTURES: Record<
  string,
  {
    snapshots: Snapshot[];
    failures?: Record<string, string>;
    error?: string;
  }
> = {
  empty: { snapshots: [] },
  'first-refresh': { snapshots: firstRefresh },
  'linkedin-blocked': {
    failures: { linkedin: 'LinkedIn a répondu 999' },
    snapshots: without(firstRefresh, ['linkedin']),
  },
  'partial-failure': {
    failures: {
      linkedin: 'LinkedIn a répondu 999',
      x: 'FxTwitter : User not found',
    },
    snapshots: sortNewest([...without(today, ['x', 'linkedin']), ...lastWeek]),
  },
  'save-error': {
    error: 'Snapshots non enregistrés, réessaie.',
    snapshots: sortNewest([...today, ...lastWeek]),
  },
  'shipmail-no-access': {
    failures: {
      leads: 'The API key is missing the audiences:read scope',
      newsletter: 'The API key is missing the audiences:read scope',
    },
    snapshots: without(firstRefresh, ['newsletter', 'leads']),
  },
  typical: { snapshots: sortNewest([...today, ...lastWeek]) },
};

function Stage() {
  const state = useActiveState(GROUPS);
  return (
    <div className="py-10">
      <MetricsView {...FIXTURES[state]} />
    </div>
  );
}

export default function HqMetricsStates() {
  return (
    <Suspense>
      <StateSwitcher groups={GROUPS}>
        <Stage />
      </StateSwitcher>
    </Suspense>
  );
}
