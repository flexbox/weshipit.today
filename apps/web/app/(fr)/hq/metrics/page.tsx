import { HqShell } from '../../../../components/hq/hq-shell';
import {
  MetricsView,
  RefreshButton,
} from '../../../../components/hq/metrics-view';
import { hqMetadata } from '../../../../utils/hq/metadata';
import { requireOwner } from '../../../../utils/hq/owner';
import { getHqAdmin } from '../../../../utils/hq/supabase';

// Private, per request: never prerendered or cached.
export const dynamic = 'force-dynamic';

export const metadata = hqMetadata('Métriques');

export default async function HqMetrics({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireOwner();
  const query = await searchParams;
  const error = typeof query.error === 'string' ? query.error : null;
  // ?failed= holds "channel: reason" lines from the last refresh.
  const failures = Object.fromEntries(
    (typeof query.failed === 'string' ? query.failed.split('\n') : []).map(
      (line) => {
        const [channel, ...reason] = line.split(': ');
        return [channel, reason.join(': ')];
      },
    ),
  );

  // Few rows per refresh, so the last 300 hold the two latest per channel.
  const { data, error: dbError } = await getHqAdmin()
    .from('audience_snapshots')
    .select('channel, value, exact, source, taken_at')
    .order('taken_at', { ascending: false })
    .limit(300);
  if (dbError) throw dbError;

  return (
    <HqShell title="Métriques" actions={<RefreshButton />}>
      <MetricsView snapshots={data} failures={failures} error={error} />
    </HqShell>
  );
}
