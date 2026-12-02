import { Text } from '@weshipit/ui/text/text';
import { followupEmail, leadLocale } from '../../utils/hq/emails';
import { LeadsRows } from './leads-rows';

export interface LeadRow {
  id: string;
  email: string;
  source: string;
  created_at: string;
  followup_status: string;
  first_name: string | null;
  utm_source: string | null;
  marketing_consent: boolean;
  unsubscribed_at: string | null;
  followup_sent_at: string | null;
  /** Language saved at signup, from `meta`; null for older leads. */
  locale: string | null;
  lead_magnets: { title: string } | null;
}

/** A row plus the default "Merci !" the lead sheet starts from. */
export interface LeadWithDraft extends LeadRow {
  draft: { subject: string; text: string };
}

/** Columns the leads tables select; keep in sync with LeadRow. */
export const LEAD_ROW_COLUMNS =
  'id, email, first_name, source, marketing_consent, unsubscribed_at, utm_source, created_at, followup_status, followup_sent_at, locale:meta->>locale, lead_magnets(title)';

type SearchParams = Record<string, string | string[] | undefined>;

/**
 * Where the follow-up and delete forms send the browser back to (the same
 * page with the same filters, minus a previous error), and the error an
 * API route sent back, if any.
 */
export function leadsTableState(pathname: string, searchParams: SearchParams) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (key === 'error') continue;
    for (const item of Array.isArray(value) ? value : [value]) {
      if (item !== undefined) params.append(key, item);
    }
  }
  const query = params.toString();
  return {
    error: typeof searchParams.error === 'string' ? searchParams.error : null,
    returnTo: query ? `${pathname}?${query}` : pathname,
  };
}

/** Built here, on the server, so the email copy stays out of the bundle. */
function withDraft(lead: LeadRow): LeadWithDraft {
  const { subject, text } = followupEmail({
    locale: leadLocale({ meta: { locale: lead.locale }, source: lead.source }),
    magnetTitle: lead.lead_magnets?.title,
    source: lead.source,
  });
  return { ...lead, draft: { subject, text } };
}

/** Shared by /hq and /hq/leads. Props come from `leadsTableState()`. */
export function LeadsTable({
  error,
  leads,
  returnTo,
}: {
  leads: LeadRow[];
  returnTo: string;
  error: string | null;
}) {
  return (
    <div>
      {/* Above the empty state: deleting the last lead can still fail. */}
      {error && (
        <p
          role="alert"
          className="mb-4 rounded bg-red-50 px-3 py-2 text-sm text-red-800 dark:bg-red-400/10 dark:text-red-300"
        >
          {error}
        </p>
      )}
      {leads.length === 0 ? (
        <Text variant="c1">
          Aucun lead pour l’instant. Ils arrivent dès qu’un visiteur remplit une
          page /r ou un quiz.
        </Text>
      ) : (
        <LeadsRows leads={leads.map(withDraft)} returnTo={returnTo} />
      )}
    </div>
  );
}
