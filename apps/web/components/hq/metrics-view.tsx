import { ArrowPathIcon } from '@heroicons/react/20/solid';
import { Button } from '@weshipit/ui/button/button';
import { Card } from '@weshipit/ui/card/card';
import { Input } from '@weshipit/ui/field/field';
import { Text } from '@weshipit/ui/text/text';
import { type Channel, CHANNELS, PROFILES } from '../../utils/hq/channels';

const number = new Intl.NumberFormat('fr-FR');
const relative = new Intl.RelativeTimeFormat('fr-FR', { numeric: 'auto' });

function ago(iso: string): string {
  const minutes = Math.round((new Date(iso).getTime() - Date.now()) / 60_000);
  if (Math.abs(minutes) < 60) return relative.format(minutes, 'minute');
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return relative.format(hours, 'hour');
  return relative.format(Math.round(hours / 24), 'day');
}

const CHANNEL_INFO: Record<
  Channel,
  { label: string; href: string; manualHint?: string }
> = {
  bluesky: {
    href: `https://bsky.app/profile/${PROFILES.bluesky}`,
    label: 'Bluesky',
  },
  leads: { href: 'https://shipmail.to', label: 'Leads (audience)' },
  linkedin: {
    href: `https://www.linkedin.com/in/${PROFILES.linkedin}/`,
    label: 'LinkedIn',
    manualHint: 'Le nombre exact est dans tes statistiques LinkedIn',
  },
  newsletter: { href: 'https://shipmail.to', label: 'Newsletter' },
  x: { href: `https://x.com/${PROFILES.x}`, label: 'X' },
  youtube: {
    href: `https://www.youtube.com/channel/${PROFILES.youtube}`,
    label: 'YouTube',
    manualHint: 'YouTube arrondit partout, même dans YouTube Studio',
  },
};

/** One row of `audience_snapshots`, as the page selects it. */
export interface Snapshot {
  channel: string;
  value: number;
  exact: boolean;
  source: string;
  taken_at: string;
}

/** The "Rafraîchir" button, shown in the HQ shell's title bar. */
export function RefreshButton() {
  return (
    <form method="post" action="/api/hq/metrics">
      <input type="hidden" name="action" value="refresh" />
      <Button as="button" variant="primary" size="lg" className="gap-1.5">
        <ArrowPathIcon className="size-4" aria-hidden="true" />
        Rafraîchir
      </Button>
    </form>
  );
}

function MetricCard({
  channel,
  failure,
  latest,
  previous,
}: {
  channel: Channel;
  latest?: Snapshot;
  previous?: Snapshot;
  failure?: string;
}) {
  const info = CHANNEL_INFO[channel];
  const delta = latest && previous ? latest.value - previous.value : 0;
  return (
    <Card size="sm" className="flex flex-col">
      <Text tone="muted" variant="c2">
        <a
          href={info.href}
          target="_blank"
          rel="noreferrer"
          className="hover:underline"
        >
          {info.label}
        </a>
      </Text>
      <Text as="p" variant="h5" className="mt-2 tabular-nums">
        {latest
          ? `${latest.exact ? '' : '≈ '}${number.format(latest.value)}`
          : '—'}
        {delta !== 0 && (
          <span
            className={`ml-2 text-sm font-medium ${delta > 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}
          >
            {delta > 0 ? '+' : ''}
            {number.format(delta)}
          </span>
        )}
      </Text>
      <Text variant="caption" tone="muted" className="mt-2">
        {latest
          ? `${latest.source === 'manual' ? 'Saisi à la main' : 'Récupéré'} ${ago(latest.taken_at)}${latest.exact ? '' : ', arrondi'}`
          : 'Jamais récupéré'}
      </Text>
      {failure && (
        <Text variant="caption" className="mt-1 text-red-700 dark:text-red-400">
          Dernier essai : {failure}
        </Text>
      )}
      <form
        method="post"
        action="/api/hq/metrics"
        className="mt-auto flex gap-2 pt-4"
      >
        <input type="hidden" name="action" value="manual" />
        <input type="hidden" name="channel" value={channel} />
        <Input
          name="value"
          inputMode="numeric"
          pattern="[0-9\s.,]+"
          required
          size="sm"
          placeholder="Nombre exact"
          aria-label={`Nombre exact, ${info.label}`}
          title={info.manualHint}
          className="min-w-0 flex-1"
        />
        <Button as="button" variant="outline" size="sm">
          Enregistrer
        </Button>
      </form>
    </Card>
  );
}

const EMAIL: Channel[] = ['newsletter', 'leads'];
const SOCIAL = CHANNELS.filter((channel) => !EMAIL.includes(channel));

/**
 * Body of /hq/metrics. Takes the snapshots newest first, the per-channel
 * failures of the last refresh and a save error, all from the page.
 */
export function MetricsView({
  error = null,
  failures = {},
  snapshots,
}: {
  snapshots: Snapshot[];
  failures?: Partial<Record<string, string>>;
  error?: string | null;
}) {
  // Newest first, so the first two rows per channel are latest and previous.
  const history = new Map<string, Snapshot[]>();
  for (const row of snapshots) {
    const rows = history.get(row.channel) ?? [];
    if (rows.length < 2) history.set(row.channel, [...rows, row]);
  }
  const sum = (channels: readonly Channel[]) =>
    channels.reduce(
      (total, channel) => total + (history.get(channel)?.[0]?.value ?? 0),
      0,
    );
  const lastRefresh = snapshots[0]?.taken_at;

  const card = (channel: Channel) => (
    <MetricCard
      key={channel}
      channel={channel}
      latest={history.get(channel)?.[0]}
      previous={history.get(channel)?.[1]}
      failure={failures[channel]}
    />
  );

  return (
    <>
      {error && (
        <p
          role="alert"
          className="mb-6 rounded bg-red-50 px-3 py-2 text-sm text-red-800"
        >
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Card size="sm">
          <Text tone="muted" variant="c2">
            Liste email
          </Text>
          <Text as="p" variant="h3" className="mt-2 tabular-nums">
            {number.format(sum(EMAIL))}
          </Text>
          <Text variant="caption" tone="muted" className="mt-2">
            Abonnés actifs, Newsletter + Leads (une adresse peut être dans les
            deux)
          </Text>
        </Card>
        <Card size="sm">
          <Text tone="muted" variant="c2">
            Audience, tous canaux
          </Text>
          <Text as="p" variant="h3" className="mt-2 tabular-nums">
            {number.format(sum(CHANNELS))}
          </Text>
          <Text variant="caption" tone="muted" className="mt-2">
            {lastRefresh
              ? `Dernière mise à jour ${ago(lastRefresh)}`
              : 'Clique sur Rafraîchir pour récupérer les chiffres'}
          </Text>
        </Card>
      </div>

      <Text as="h2" variant="h6" className="mt-14">
        Email
      </Text>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">{EMAIL.map(card)}</div>

      <Text as="h2" variant="h6" className="mt-14">
        Réseaux
      </Text>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {SOCIAL.map(card)}
      </div>
    </>
  );
}
