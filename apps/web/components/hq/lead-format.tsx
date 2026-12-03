import { Badge } from '@weshipit/ui/badge/badge';
import type { FollowupStatus } from '../../utils/hq/emails';
import type { LeadRow } from './leads-table';

/** Shared by the leads table and the lead sheet. */
export const dateFormat = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'Europe/Paris',
});

const FOLLOWUP_BADGES: Record<
  FollowupStatus,
  { label: string; variant: 'yellow' | 'blue' | 'green' }
> = {
  replied: { label: 'A répondu', variant: 'green' },
  sent: { label: 'Relance envoyée', variant: 'blue' },
  to_contact: { label: 'À contacter', variant: 'yellow' },
};

export function followupStatus(lead: LeadRow): FollowupStatus {
  return lead.followup_status in FOLLOWUP_BADGES
    ? (lead.followup_status as FollowupStatus)
    : 'to_contact';
}

export function FollowupBadge({ lead }: { lead: LeadRow }) {
  const badge = FOLLOWUP_BADGES[followupStatus(lead)];
  return (
    <Badge
      size="sm"
      variant={badge.variant}
      title={
        lead.followup_sent_at
          ? `Envoyée le ${dateFormat.format(new Date(lead.followup_sent_at))}`
          : undefined
      }
    >
      {badge.label}
    </Badge>
  );
}

export function NewsletterBadge({ lead }: { lead: LeadRow }) {
  if (lead.unsubscribed_at) {
    return (
      <Badge size="sm" variant="red">
        Désabonné
      </Badge>
    );
  }
  return lead.marketing_consent ? (
    <Badge size="sm" variant="green">
      Oui
    </Badge>
  ) : (
    <Badge size="sm" variant="gray-light">
      Non
    </Badge>
  );
}
