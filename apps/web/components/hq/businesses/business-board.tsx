import { Badge } from '@weshipit/ui/badge/badge';
import { Surface } from '@weshipit/ui/surface/surface';
import { Text } from '@weshipit/ui/text/text';
import Link from 'next/link';
import {
  BOARD_COLUMN_LABELS,
  type BoardCard,
  type BoardView,
  CLOSED_LABELS,
} from '../../../utils/hq/businesses/board';
import {
  MISSING_LABELS,
  type PostingSummary,
} from '../../../utils/hq/businesses/readiness';
import type { BusinessView } from '../../../utils/hq/businesses/week';
import { Disclosure } from './buttons';
import { BusinessIcon, formatDay, VOUCHED_HINT } from './format';

/** Cards shown in a column; the rest is behind "N autres entreprises". */
const VISIBLE_CARDS = 8;

/** Keeps a value in one piece: "12 j", "21 déc. 2026", the space before ":". */
const NBSP = '\u00a0';

/**
 * What a card says last: the one thing worth knowing. A date is only given
 * for what is planned: on a due card it would read as the day it was done.
 */
function detailOf(view: BusinessView): string {
  const { business } = view.bundle;
  const on = (todo: string) =>
    view.due || !view.dueAt
      ? todo
      : `le ${formatDay(view.dueAt).replaceAll(' ', NBSP)}`;
  switch (view.group) {
    case 'ready':
      return `Premier message ${on('à envoyer')}`;
    case 'follow_up':
      return `${view.open?.kind === 'follow_up_2' ? 'Relance 2' : 'Relance 1'} ${on('à faire')}`;
    case 'reminder':
      return `Rappel ${on('à traiter')}`;
    case 'preparing':
      return `Il manque${NBSP}: ${view.missing.map((piece) => MISSING_LABELS[piece]).join(', ')}`;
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

/** Who to talk to, or the website while nobody is known there. */
const contactOrDomain = (view: BusinessView) =>
  view.primary
    ? `${view.primary.first_name} ${view.primary.last_name}`
    : view.bundle.business.domain;

const POSTING_WORDS: Record<
  Exclude<PostingSummary['status'], 'none'>,
  { one: string; many: string }
> = {
  expired: { many: 'offres expirées', one: 'Offre expirée' },
  live: { many: 'offres en ligne', one: 'Offre en ligne' },
  unverifiable: { many: 'offres non vérifiables', one: 'Offre non vérifiable' },
  vouched: { many: 'offres vues en ligne', one: 'Offre vue en ligne' },
};

/**
 * What the postings of a business amount to. Green when one counts as
 * live, by the rule that makes a business ready; grey when none does. The
 * sheet lists each posting with its own state.
 */
function PostingBadge({ postings }: { postings: PostingSummary }) {
  if (postings.status === 'none') {
    return (
      <Badge size="sm" variant="gray-light">
        Aucune offre
      </Badge>
    );
  }
  const words = POSTING_WORDS[postings.status];
  const label =
    postings.count > 1 ? `${postings.count} ${words.many}` : words.one;
  return (
    <Badge
      size="sm"
      variant={postings.ageDays === null ? 'gray-light' : 'green'}
      title={postings.status === 'vouched' ? VOUCHED_HINT : undefined}
    >
      {postings.ageDays === null
        ? label
        : `${label}${NBSP}· ${postings.ageDays}${NBSP}j`}
    </Badge>
  );
}

/** One business on the board. The whole card opens its sheet. */
function Card({ card: { postings, view } }: { card: BoardCard }) {
  const { business } = view.bundle;
  const detail = detailOf(view);
  // Only a note has no end: what HQ writes itself is short and shown whole.
  const note = view.group === 'in_discussion';
  return (
    // No padding on the surface: the link fills the card, so it carries it.
    <Surface as="li" padding="none" transition="shadow" className="min-w-0">
      <Link
        href={`/hq/businesses/${business.id}`}
        className="block space-y-2 rounded-xl p-3"
      >
        <div>
          {/* Wrapped, not cut: a column is narrow and the name is the key. */}
          <Text variant="c2" className="flex items-start gap-2 wrap-anywhere">
            <BusinessIcon domain={business.domain} className="mt-0.5" />
            <span className="min-w-0">{business.name}</span>
          </Text>
          <Text variant="caption" tone="muted" className="wrap-anywhere">
            {contactOrDomain(view)}
          </Text>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <PostingBadge postings={postings} />
          {view.due && (
            <Badge size="sm" variant="yellow">
              Cette semaine
            </Badge>
          )}
        </div>
        {detail && (
          <Text
            variant="caption"
            tone="muted"
            // Three lines of small text need more air than a one-line caption.
            className={`leading-normal wrap-anywhere ${note ? 'line-clamp-3' : ''}`}
            title={note ? detail : undefined}
          >
            {detail}
          </Text>
        )}
      </Link>
    </Surface>
  );
}

/** Stacked in a column of the board, two abreast when the columns stack. */
const cardList = 'grid gap-2 @xl:grid-cols-2 @5xl:grid-cols-1';

const empty = (
  <Text variant="caption" tone="muted">
    Aucune entreprise
  </Text>
);

function Column({ cards, title }: { title: string; cards: BoardCard[] }) {
  const hidden = cards.slice(VISIBLE_CARDS);
  const list = (shown: BoardCard[]) => (
    <ul className={cardList}>
      {shown.map((card) => (
        <Card key={card.view.bundle.business.id} card={card} />
      ))}
    </ul>
  );
  return (
    <section className="min-w-0">
      <Text as="h3" variant="c2">
        {title}{' '}
        <Text as="span" variant="inherit" tone="muted" className="font-normal">
          {cards.length}
        </Text>
      </Text>
      <div className="mt-3">
        {cards.length === 0 ? empty : list(cards.slice(0, VISIBLE_CARDS))}
      </div>
      {hidden.length > 0 && (
        <Disclosure
          className="mt-2"
          // True open or closed: the chevron says which.
          label={
            hidden.length === 1
              ? '1 autre entreprise'
              : `${hidden.length} autres entreprises`
          }
        >
          {list(hidden)}
        </Disclosure>
      )}
    </section>
  );
}

/** Closed businesses as lines: name, who it was, why it stopped. */
function ClosedRows({ views }: { views: BusinessView[] }) {
  if (views.length === 0) return empty;
  return (
    <ul className="-mx-3 space-y-1">
      {views.map((view) => {
        const { business } = view.bundle;
        return (
          <li key={business.id}>
            <Link
              href={`/hq/businesses/${business.id}`}
              className="grid gap-x-6 gap-y-1 rounded-lg px-3 py-2.5 text-sm wrap-anywhere hover:bg-slate-950/5 sm:grid-cols-[minmax(0,14rem)_minmax(0,12rem)_minmax(0,1fr)] dark:hover:bg-white/5"
            >
              <Text
                as="span"
                variant="inherit"
                className="flex items-start gap-2 font-medium"
              >
                <BusinessIcon domain={business.domain} className="mt-0.5" />
                <span className="min-w-0">{business.name}</span>
              </Text>
              <Text as="span" variant="inherit" tone="muted">
                {contactOrDomain(view)}
              </Text>
              <Text as="span" variant="inherit" tone="muted">
                {detailOf(view)}
              </Text>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Every business, one column per stage of the pipeline: in preparation,
 * ready, contacted, in discussion, customer. Read-only: a card opens the
 * sheet of its business, where the buttons are. The two dead ends (no
 * reply, set aside) are folded under the board.
 *
 * Five columns side by side once the board itself is 64rem wide, whatever
 * the sidebar takes of the window: under that a card is too narrow for its
 * badge. Then the columns stack, never a board to scroll sideways.
 */
export function BusinessBoard({ board }: { board: BoardView }) {
  return (
    <div className="@container">
      <div className="mt-6 grid gap-x-4 gap-y-10 @5xl:grid-cols-5">
        {board.columns.map(({ cards, id }) => (
          <Column key={id} title={BOARD_COLUMN_LABELS[id]} cards={cards} />
        ))}
      </div>
      <div className="mt-10 space-y-3">
        {board.closed.map(({ group, views }) => (
          <Disclosure
            key={group}
            label={`${CLOSED_LABELS[group]} · ${views.length}`}
          >
            <ClosedRows views={views} />
          </Disclosure>
        ))}
      </div>
    </div>
  );
}
