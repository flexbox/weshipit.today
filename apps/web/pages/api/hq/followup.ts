import type { NextApiRequest, NextApiResponse } from 'next';
import { baseUrl } from '../../../utils/hq/base-url';
import {
  editedFollowupEmail,
  FOLLOWUP_MAX_LENGTH,
  followupEmail,
  leadLocale,
  type FollowupStatus,
} from '../../../utils/hq/emails';
import { getOwner } from '../../../utils/hq/require-owner';
import { sendEmail } from '../../../utils/hq/shipmail';
import { getHqAdmin } from '../../../utils/hq/supabase';

const ACTIONS = ['send'] as const;
type Action = (typeof ACTIONS)[number];

/**
 * Only HQ pages, so the redirect can't be pointed somewhere else. Judged as
 * a browser reads it: "/hq/../..//example.com" is "//example.com", another
 * site.
 */
function safeReturnTo(value: unknown): string {
  if (typeof value !== 'string') return '/hq/leads';
  let url: URL;
  try {
    url = new URL(value, 'http://hq');
  } catch {
    return '/hq/leads';
  }
  const page = `${url.pathname}${url.search}`;
  return url.origin === 'http://hq' && /^\/hq(\/|\?|$)/.test(page)
    ? page
    : '/hq/leads';
}

/** The sheet's edited email: null when the form didn't send one. */
function readEditedEmail(
  body: Record<string, unknown> | undefined,
): { subject: string; text: string } | null | 'invalid' {
  const { subject, text } = body ?? {};
  if (subject === undefined && text === undefined) return null;
  if (typeof subject !== 'string' || typeof text !== 'string') {
    return 'invalid';
  }
  const trimmed = { subject: subject.trim(), text: text.trim() };
  if (
    !trimmed.subject ||
    !trimmed.text ||
    trimmed.subject.length > FOLLOWUP_MAX_LENGTH.subject ||
    trimmed.text.length > FOLLOWUP_MAX_LENGTH.text
  ) {
    return 'invalid';
  }
  return trimmed;
}

/**
 * The lead sheet posts here (action `send`): sends the "Merci !" email, then
 * marks the lead `sent`. It posts its edited `subject` and `text`; without
 * them the default copy goes out.
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end();
  }
  if (!(await getOwner(req, res))) return res.status(401).end();

  const returnTo = safeReturnTo(req.body?.returnTo);
  const back = (error?: string) => {
    if (!error) return res.redirect(303, returnTo);
    const url = new URL(returnTo, 'http://hq');
    url.searchParams.set('error', error);
    return res.redirect(303, `${url.pathname}${url.search}`);
  };

  const id = req.body?.id;
  const action = req.body?.action as Action;
  if (
    typeof id !== 'string' ||
    !/^[0-9a-f-]{36}$/i.test(id) ||
    !ACTIONS.includes(action)
  ) {
    return back('Requête invalide. Recharge la page et réessaie.');
  }

  const db = getHqAdmin();
  const { data: lead, error } = await db
    .from('leads')
    .select(
      'id, email, first_name, source, meta, followup_status, unsubscribed_at, unsubscribe_token, lead_magnets(title)',
    )
    .eq('id', id)
    .single();
  if (error || !lead)
    return back(
      'Lead introuvable, il a peut-être été supprimé. Recharge la page.',
    );

  if (lead.unsubscribed_at) return back('Ce lead s’est désabonné.');
  if (lead.followup_status !== 'to_contact') {
    return back('Relance déjà envoyée.');
  }
  const edited = readEditedEmail(req.body);
  if (edited === 'invalid') {
    return back(
      `Objet (${FOLLOWUP_MAX_LENGTH.subject} caractères max) et message (${FOLLOWUP_MAX_LENGTH.text} max) obligatoires.`,
    );
  }
  const locale = leadLocale(lead);
  const unsubscribeUrl = `${baseUrl(req.headers)}/api/lm/unsubscribe?t=${lead.unsubscribe_token}`;
  try {
    await sendEmail({
      ...(edited
        ? editedFollowupEmail({ locale, ...edited })
        : followupEmail({
            locale,
            magnetTitle: lead.lead_magnets?.title,
            source: lead.source,
          })),
      // One follow-up per lead, even on a double click.
      idempotencyKey: `followup:${lead.id}`,
      metadata: { kind: 'followup', lead_id: lead.id },
      to: { address: lead.email, name: lead.first_name ?? undefined },
      unsubscribeUrl,
    });
  } catch (sendError) {
    console.error('[hq] followup: send failed', sendError);
    return back('Envoi impossible, réessaie.');
  }
  const update: { followup_status: FollowupStatus; followup_sent_at: string } =
    {
      followup_sent_at: new Date().toISOString(),
      followup_status: 'sent',
    };

  const result = await db.from('leads').update(update).eq('id', id);
  if (result.error) {
    console.error('[hq] followup: update failed', result.error);
    return back('Statut non enregistré. Recharge la page et réessaie.');
  }
  return back();
}
