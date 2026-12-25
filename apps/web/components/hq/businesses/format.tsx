import { Badge } from '@weshipit/ui/badge/badge';
import type { ReactNode } from 'react';
import {
  type BusinessStatus,
  STATUS_LABELS,
} from '../../../utils/hq/businesses/model';
import type { BusinessGroup } from '../../../utils/hq/businesses/week';

/** Shared by the Businesses screens. No hooks: server and client. */

export const dayFormat = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  timeZone: 'Europe/Paris',
  year: 'numeric',
});

export const dateTimeFormat = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'Europe/Paris',
});

/** "14:32", in Paris. */
export const timeFormat = new Intl.DateTimeFormat('fr-FR', {
  timeStyle: 'short',
  timeZone: 'Europe/Paris',
});

export const formatDay = (value: string | Date) =>
  dayFormat.format(typeof value === 'string' ? new Date(value) : value);

/** "il y a 3 jours", "aujourd’hui", "dans 5 jours". */
export function relativeDays(days: number): string {
  if (days === 0) return 'aujourd’hui';
  const count = Math.abs(days);
  const unit = count > 1 ? 'jours' : 'jour';
  return days < 0 ? `il y a ${count} ${unit}` : `dans ${count} ${unit}`;
}

/** Why a posting HQ can't read still counts as live. A tooltip. */
export const VOUCHED_HINT =
  'HQ ne peut pas lire cette page. La veille l’a vue en ligne il y a moins de 7 jours.';

/** The same rule in full, under the postings of a sheet: no hover needed. */
export const UNVERIFIABLE_NOTE =
  '« Non vérifiable » : HQ ne peut pas lire la page. L’offre compte comme en ligne (« vue en ligne ») tant que la veille l’a vue il y a moins de 7 jours.';

type BadgeVariant = 'yellow' | 'blue' | 'green' | 'red' | 'gray-light';

const STATUS_VARIANTS: Record<BusinessStatus, BadgeVariant> = {
  contacted: 'blue',
  customer: 'green',
  disqualified: 'gray-light',
  in_discussion: 'green',
  no_reply: 'gray-light',
  prospect: 'yellow',
};

export function StatusBadge({ status }: { status: string }) {
  const known = status in STATUS_LABELS ? (status as BusinessStatus) : null;
  return (
    <Badge size="sm" variant={known ? STATUS_VARIANTS[known] : 'gray-light'}>
      {known ? STATUS_LABELS[known] : status}
    </Badge>
  );
}

const GROUP_BADGES: Partial<
  Record<BusinessGroup, { label: string; variant: BadgeVariant }>
> = {
  preparing: { label: 'En préparation', variant: 'gray-light' },
  ready: { label: 'Prête', variant: 'yellow' },
  waiting: { label: 'En attente de réponse', variant: 'blue' },
};

/** The status, or the finer group when it says more. */
export function GroupBadge({
  group,
  status,
}: {
  group: BusinessGroup;
  status: string;
}) {
  const badge = GROUP_BADGES[group];
  return badge ? (
    <Badge size="sm" variant={badge.variant}>
      {badge.label}
    </Badge>
  ) : (
    <StatusBadge status={status} />
  );
}

export function ChannelBadge({ channel }: { channel: string | null }) {
  if (!channel) return null;
  return (
    <Badge size="sm" variant={channel === 'email' ? 'blue' : 'gray-light'}>
      {channel === 'email' ? 'Email' : 'LinkedIn'}
    </Badge>
  );
}

/** Red for an error, green for a confirmation, above the page content. */
export function Banner({
  children,
  tone,
}: {
  tone: 'error' | 'notice';
  children: ReactNode;
}) {
  return (
    <p
      role={tone === 'error' ? 'alert' : 'status'}
      className={
        tone === 'error'
          ? 'mb-6 rounded bg-red-50 px-3 py-2 text-sm text-red-800 dark:bg-red-400/10 dark:text-red-300'
          : 'mb-6 rounded bg-green-50 px-3 py-2 text-sm text-green-800 dark:bg-green-400/10 dark:text-green-300'
      }
    >
      {children}
    </p>
  );
}

/** The `?error=` and `?notice=` a form action redirected with. */
export function Banners({
  params,
}: {
  params: Record<string, string | string[] | undefined>;
}) {
  const error = typeof params.error === 'string' ? params.error : null;
  const notice = typeof params.notice === 'string' ? params.notice : null;
  return (
    <>
      {error && <Banner tone="error">{error}</Banner>}
      {notice && <Banner tone="notice">{notice}</Banner>}
    </>
  );
}

/** A link that leaves HQ: a posting, a profile, a source page. */
export function ExternalLink({
  children,
  href,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="wrap-anywhere text-blue-600 hover:underline dark:text-blue-400"
    >
      {children}
    </a>
  );
}

/** The host of a URL, to show a link without its whole address. */
export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

const ACTOR_LABELS: Record<string, string> = {
  owner: 'David',
  system: 'HQ',
  task: 'Veille',
};

export const actorLabel = (actor: string) => ACTOR_LABELS[actor] ?? actor;

const KINDS: Record<string, string> = {
  first_message: 'Premier message',
  follow_up_1: 'Relance 1',
  follow_up_2: 'Relance 2',
  reminder: 'Rappel',
};

const text = (value: unknown) => (typeof value === 'string' ? value : '');

const statusLabel = (value: unknown) =>
  typeof value === 'string' && value in STATUS_LABELS
    ? STATUS_LABELS[value as BusinessStatus].toLowerCase()
    : text(value);

/** One line of the history of a business, in plain French. */
export function activityLabel(type: string, detail: unknown): string {
  const data = (detail && typeof detail === 'object' ? detail : {}) as Record<
    string,
    unknown
  >;
  switch (type) {
    case 'posting_detected':
      return `Offre repérée : ${text(data.title) || text(data.url)}`;
    case 'posting_expired':
      return `Offre expirée (${text(data.reason) || 'raison inconnue'}) : ${text(data.url)}`;
    case 'posting_revived':
      return `Offre de nouveau en ligne : ${text(data.url)}`;
    case 'email_found':
      return data.status === 'verified'
        ? 'Email trouvé et vérifié par Hunter'
        : 'Email trouvé par Hunter, non vérifié';
    case 'email_not_found':
      return data.claimed
        ? 'Hunter : cette personne a demandé à ne plus être traitée'
        : 'Hunter n’a pas trouvé d’email';
    case 'contacts_found': {
      const names = Array.isArray(data.names)
        ? data.names.map((name) => text(name)).filter(Boolean)
        : [];
      return `Décideurs trouvés par Hunter${names.length ? ` : ${names.join(', ')}` : ''}`;
    }
    case 'contacts_not_found':
      return 'Hunter n’a pas trouvé de décideur';
    case 'message_sent':
      return `${KINDS[text(data.kind)] ?? 'Message'} envoyé${
        data.channel === 'linkedin' ? ' sur LinkedIn' : ' par email'
      }`;
    case 'replied':
      return 'A répondu';
    case 'call_booked':
      return 'Appel obtenu';
    case 'status_changed':
      return `Statut : ${statusLabel(data.from)} → ${statusLabel(data.to)}${
        data.reason ? ` (${text(data.reason)})` : ''
      }`;
    case 'snoozed':
      return `${KINDS[text(data.kind)] ?? 'Action'} reporté de ${text(String(data.weeks ?? ''))} semaine(s)`;
    case 'note':
      return `Note : ${text(data.text)}`;
    default:
      return type;
  }
}

/**
 * The favicon of a business's website, from Google's favicon service: it
 * answers for any domain, with a plain globe when the site has none, so the
 * icon never breaks and needs no client code. Decorative: the name is next
 * to it.
 */
export function BusinessIcon({
  className = '',
  domain,
  size = 16,
}: {
  domain: string;
  size?: number;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=${size * 2}`}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      loading="lazy"
      className={`inline-block shrink-0 rounded-sm ${className}`}
    />
  );
}
