import { Badge } from '@weshipit/ui/badge/badge';
import { Surface } from '@weshipit/ui/surface/surface';
import { Text } from '@weshipit/ui/text/text';
import Link from 'next/link';
import {
  BOARD_COLUMN_LABELS,
  type BoardColumnId,
  type BoardView,
  CLOSED_LABELS,
  type OfferSummary,
  offerSummary,
} from '../../../utils/hq/businesses/board';
import { MISSING_LABELS } from '../../../utils/hq/businesses/readiness';
import type { BusinessView } from '../../../utils/hq/businesses/week';
import { Disclosure } from './buttons';
import { formatDay } from './format';

/** Cards shown in a column before "Afficher les N autres". */
const VISIBLE_CARDS = 8;

const muted = 'text-slate-500 dark:text-slate-400';

/** What a card says under the name: the one thing worth knowing. */
function detailOf(view: BusinessView): string {
  const { business } = view.bundle;
  const on = view.dueAt ? ` le ${formatDay(view.dueAt)}` : '';
  switch (view.group) {
    case 'ready':
      return `Premier message${on}`;
    case 'follow_up':
      return `${view.open?.kind === 'follow_up_2' ? 'Relance 2' : 'Relance 1'}${on}`;
    case 'reminder':
      return `Rappel${on}`;
    case 'preparing':
      return `Il manque : ${view.missing.map((piece) => MISSING_LABELS[piece]).join(', ')}`;
    case 'waiting':
      return 'Deux relances envoyées';
    case 'disqualified':
      return business.disqualified_reason ?? '';
    case 'in_discussion':
      return business.note ?? '';
    default:
      return '';
  }
}

const contactOf = (view: BusinessView) =>
  view.primary
    ? `${view.primary.first_name} ${view.primary.last_name}`
    : view.bundle.business.domain;

const OFFER_BADGES: Record<
  OfferSummary['status'],
  { one: string; many: string; variant: 'green' | 'yellow' | 'gray-light' }
> = {
  expired: {
    many: 'offres expirées',
    one: 'Offre expirée',
    variant: 'gray-light',
  },
  live: { many: 'offres en ligne', one: 'Offre en ligne', variant: 'green' },
  none: { many: 'Aucune offre', one: 'Aucune offre', variant: 'gray-light' },
  unverifiable: {
    many: 'offres non vérifiables',
    one: 'Offre non vérifiable',
    variant: 'yellow',
  },
};

/** The state of the postings of a business, the same words as its sheet. */
function OfferBadge({ offer }: { offer: OfferSummary }) {
  const badge = OFFER_BADGES[offer.status];
  const label = offer.count > 1 ? `${offer.count} ${badge.many}` : badge.one;
  return (
    <Badge size="sm" variant={badge.variant}>
      {offer.ageDays === null ? label : `${label} · ${offer.ageDays} j`}
    </Badge>
  );
}

/** One business on the board. The whole card opens its sheet. */
function BoardCard({ now, view }: { view: BusinessView; now: Date }) {
  const { business } = view.bundle;
  const detail = detailOf(view);
  return (
    <li className="min-w-0">
      <Link href={`/hq/businesses/${business.id}`} className="block rounded-xl">
        <Surface
          padding="none"
          className="space-y-2 p-3 transition-colors duration-150 hover:bg-secondary/50"
        >
          <div>
            {/* Wrapped, not cut: a column is narrow and names are how you look. */}
            <Text as="p" variant="c2" className="wrap-anywhere">
              {business.name}
            </Text>
            <Text
              as="p"
              variant="caption"
              tone="muted"
              className="wrap-anywhere"
            >
              {contactOf(view)}
            </Text>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <OfferBadge offer={offerSummary(view, now)} />
            {view.due && (
              <Badge size="sm" variant="yellow">
                Cette semaine
              </Badge>
            )}
          </div>
          {detail && (
            <Text
              as="p"
              variant="caption"
              tone="muted"
              className="wrap-anywhere"
            >
              {detail}
            </Text>
          )}
        </Surface>
      </Link>
    </li>
  );
}

/** Stacked in a column on a wide screen, two abreast when columns stack. */
const cardList = 'grid gap-2 sm:grid-cols-2 lg:grid-cols-1';

function Column({
  id,
  now,
  views,
}: {
  id: BoardColumnId;
  views: BusinessView[];
  now: Date;
}) {
  // No "show 1 more": the link would take the room of the card it hides.
  const cut = views.length > VISIBLE_CARDS + 1 ? VISIBLE_CARDS : views.length;
  const hidden = views.slice(cut);
  const cards = (list: BusinessView[]) =>
    list.map((view) => (
      <BoardCard key={view.bundle.business.id} view={view} now={now} />
    ));
  return (
    <section className="min-w-0">
      <Text as="h3" variant="c2">
        {BOARD_COLUMN_LABELS[id]}{' '}
        <span className={`font-normal ${muted}`}>{views.length}</span>
      </Text>
      {views.length === 0 ? (
        <Text as="p" variant="caption" tone="muted" className="mt-3">
          Aucune entreprise
        </Text>
      ) : (
        <ul className={`mt-3 ${cardList}`}>{cards(views.slice(0, cut))}</ul>
      )}
      {hidden.length > 0 && (
        <details className="group mt-2">
          <summary
            className={`cursor-pointer list-none rounded-lg px-3 py-2 text-xs font-medium hover:bg-slate-950/5 dark:hover:bg-white/5 [&::-webkit-details-marker]:hidden ${muted}`}
          >
            <span className="group-open:hidden">
              Afficher les {hidden.length} autres
            </span>
            <span className="hidden group-open:inline">
              Masquer les {hidden.length} dernières
            </span>
          </summary>
          <ul className={`mt-2 ${cardList}`}>{cards(hidden)}</ul>
        </details>
      )}
    </section>
  );
}

/** Closed businesses as lines: name, who it was, why it stopped. */
function ClosedRows({ views }: { views: BusinessView[] }) {
  return (
    <ul className="-mx-3 space-y-1">
      {views.map((view) => {
        const { business } = view.bundle;
        return (
          <li key={business.id}>
            <Link
              href={`/hq/businesses/${business.id}`}
              className="grid gap-x-6 gap-y-1 rounded-lg px-3 py-2.5 text-sm hover:bg-slate-950/5 sm:grid-cols-[minmax(0,14rem)_minmax(0,12rem)_minmax(0,1fr)] dark:hover:bg-white/5"
            >
              <span className="truncate font-medium text-slate-900 dark:text-white">
                {business.name}
              </span>
              <span className={`truncate ${muted}`}>{contactOf(view)}</span>
              <span className={`wrap-anywhere sm:truncate ${muted}`}>
                {detailOf(view)}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Every business, one column per step of the pipeline: in preparation,
 * ready, contacted, in discussion, customer. Read-only: a card opens the
 * sheet of its business, where the buttons are. The two dead ends (no
 * reply, set aside) are folded under the board.
 *
 * Five columns side by side on a wide screen; under that they stack, never
 * a board to scroll sideways.
 */
export function BusinessBoard({ board, now }: { board: BoardView; now: Date }) {
  const closed = board.closed.filter((entry) => entry.views.length > 0);
  return (
    <>
      <div className="mt-6 grid gap-x-4 gap-y-10 lg:grid-cols-5">
        {board.columns.map(({ id, views }) => (
          <Column key={id} id={id} views={views} now={now} />
        ))}
      </div>
      {closed.length > 0 && (
        <div className="mt-10 space-y-3">
          {closed.map(({ group, views }) => (
            <Disclosure
              key={group}
              label={`${CLOSED_LABELS[group]} · ${views.length}`}
            >
              <ClosedRows views={views} />
            </Disclosure>
          ))}
        </div>
      )}
    </>
  );
}
