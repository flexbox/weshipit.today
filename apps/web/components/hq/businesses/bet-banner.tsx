import { Surface } from '@weshipit/ui/surface/surface';
import { Text } from '@weshipit/ui/text/text';
import {
  BET_ALERT_LABELS,
  type BetCounters,
  NO_REPLY_LIMIT,
} from '../../../utils/hq/businesses/bet';
import { formatDay } from './format';

/** The same card as the figures of the dashboard (app/(fr)/hq/page.tsx). */
function Counter({ label, value }: { label: string; value: string | number }) {
  return (
    <Surface padding="sm" radius="2xl">
      <Text as="dt" tone="muted" variant="c2">
        {label}
      </Text>
      <Text as="dd" variant="h5" className="mt-2 tabular-nums">
        {value}
      </Text>
    </Surface>
  );
}

/**
 * Where the bet stands: does a Monday session held every week bring replies,
 * calls and a customer? Alerts are shown, nothing is ever blocked.
 */
export function BetBanner({ bet }: { bet: BetCounters }) {
  return (
    <section aria-label="Le pari">
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
        <Counter label="Lundis tenus" value={bet.weeksHeld} />
        <Counter label="Entreprises contactées" value={bet.contacted} />
        <Counter label="Réponses" value={bet.replies} />
        <Counter label="Appels" value={bet.calls} />
        <Counter label="Clientes" value={bet.customers} />
        <Counter
          label="Closes sans réponse"
          value={`${bet.closedNoReply}/${NO_REPLY_LIMIT}`}
        />
      </dl>
      {bet.callDeadline && bet.customerDeadline && (
        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
          Un appel avant le {formatDay(bet.callDeadline)}, un client avant le{' '}
          {formatDay(bet.customerDeadline)}.
        </p>
      )}
      {bet.alerts.length > 0 && (
        <p
          role="status"
          className="mt-4 rounded bg-yellow-50 px-3 py-2 text-sm text-yellow-900 dark:bg-yellow-400/10 dark:text-yellow-200"
        >
          Le pari est à réexaminer :{' '}
          {bet.alerts.map((alert) => BET_ALERT_LABELS[alert]).join(', ')}.
        </p>
      )}
    </section>
  );
}
