import { SELF_AUDITS, selfAuditIdFrom } from '../audits/registry';

/**
 * One Slack message each time a capture form's email is sent, through an
 * incoming webhook (HQ_SLACK_WEBHOOK_URL). Failures go to PostHog instead
 * (utils/hq/posthog.ts).
 */

export interface NewLeadInput {
  email: string;
  hqUrl: string;
  source: string;
  magnetTitle?: string | null;
  /** Quiz score out of 100, for self-audit leads. */
  score?: number | null;
  /** The address was already a lead: a retaken or another form. */
  returning?: boolean;
}

/** Slack mrkdwn treats &, < and > as control characters. */
export function escapeSlack(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** Pure: the webhook payload for one email sent to a lead. */
export function newLeadMessage(input: NewLeadInput): { text: string } {
  const bold = (value: string) => `*${escapeSlack(value)}*`;
  // Self-Audit sources are `audit:<id>`; Slack shows them as "audit".
  const auditId = selfAuditIdFrom(input.source);
  const source = auditId === null ? input.source : 'audit';
  const resource =
    input.magnetTitle ||
    (auditId === null ? null : (SELF_AUDITS[auditId]?.name ?? auditId));
  return {
    text: [
      `${input.returning ? 'Lead de retour' : 'Nouveau lead'}: ${bold(resource || source)}`,
      `Source: ${bold(source)}`,
      `Ressource: ${bold(resource || '—')}`,
      ...(typeof input.score === 'number'
        ? [`Score: ${bold(`${input.score}/100`)}`]
        : []),
      `Email: ${bold(input.email)}`,
      '',
      `<${input.hqUrl}|Tous les leads>`,
    ].join('\n'),
  };
}

/**
 * Posts the message. Without HQ_SLACK_WEBHOOK_URL (local dev) it logs it
 * instead. Throws on a failed post so the caller can log it.
 */
export async function notifySlack(payload: { text: string }): Promise<void> {
  const url = process.env.HQ_SLACK_WEBHOOK_URL;
  if (!url) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Slack is not configured (HQ_SLACK_WEBHOOK_URL)');
    }
    console.info(`[hq] Slack not configured, message:\n${payload.text}`);
    return;
  }
  const response = await fetch(url, {
    body: JSON.stringify(payload),
    headers: { 'Content-Type': 'application/json' },
    method: 'POST',
  });
  if (!response.ok) {
    throw new Error(`Slack webhook answered ${response.status}`);
  }
}
