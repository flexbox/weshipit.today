import {
  BET_ALERT_LABELS,
  type BetCounters,
  NO_REPLY_LIMIT,
} from '../../../utils/hq/businesses/bet';
import { formatDay } from './format';

function Counter({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <dt className="text-sm text-slate-500 dark:text-slate-400">{label}</dt>
      <dd className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">
        {value}
      </dd>
    </div>
  );
}

/**
 * Where the bet stands: does a Monday session held every week bring replies,
 * calls and a customer? Alerts are shown, nothing is ever blocked.
 */
export function BetBanner({ bet }: { bet: BetCounters }) {
  return (
    <section aria-label="Le pari" className="mb-10">
      <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-6">
        <Counter label="Lundis tenus" value={bet.weeksHeld} />
        <Counter label="Boîtes contactées" value={bet.contacted} />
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
