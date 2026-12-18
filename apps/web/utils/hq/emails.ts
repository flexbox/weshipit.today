/**
 * The HQ emails, as plain data. No sending here, so the copy is easy to
 * test and to change. Everything a visitor typed is escaped before it goes
 * into HTML.
 */

import {
  allChecks,
  buildPlan,
  type Gap,
  type PlanStep,
} from '../audits/answers';
import type { SelfAudit, SelfAuditMeta } from '../audits/types';

export { FOLLOWUP_MAX_LENGTH } from './email-limits';

export interface EmailContent {
  html: string;
  text: string;
  subject: string;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Every email gets straight to the point: no greeting, no signature.
 * People's time matters more than politeness padding.
 */
function wrapHtml(
  paragraphs: string[],
  footer?: string,
  lang: 'fr' | 'en' = 'fr',
): string {
  const body = paragraphs
    .map((paragraph) => `<p style="margin:0 0 16px">${paragraph}</p>`)
    .join('');
  const foot = footer
    ? `<p style="margin:32px 0 0;font-size:13px;color:#64748b">${footer}</p>`
    : '';
  return `<!doctype html><html lang="${lang}"><body style="margin:0;padding:24px;background:#ffffff"><div style="max-width:560px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:16px;line-height:1.6;color:#0f172a">${body}${foot}</div></body></html>`;
}

const link = (url: string, label = url) =>
  `<a href="${escapeHtml(url)}" style="color:#2563eb">${escapeHtml(label)}</a>`;

export type EmailLocale = 'fr' | 'en';

/** Visitor-facing copy, in the language of the form they filled in. */
const COPY = {
  en: {
    ask: 'Questions? Reply to this email.',
    done: 'Thanks, got it.',
    doneSubject: 'Thanks, got it',
    followupAudit: 'Thanks for taking the audit. Did your score surprise you?',
    followupMagnet: (title: string) =>
      `Thanks for downloading “${title}”. What did you think?`,
    followupOther: 'Thanks for subscribing. What made you sign up?',
    followupSubject: 'Thanks!',
    here: (title: string) => `Here’s “${title}”:`,
    open: 'Open the resource',
    resourceSubject: (title: string) => `Your resource: ${title}`,
    score: (score: number) => `Your score: ${score}/100.`,
    scoreSubject: (score: number) => `Your audit: ${score}/100`,
    unsubscribe: 'Unsubscribe',
    unsubscribeLine: (url: string) => `Unsubscribe: ${url}`,
  },
  fr: {
    ask: 'Une question ? Réponds à cet email.',
    done: 'Merci, c’est noté.',
    doneSubject: 'Merci, c’est noté',
    followupAudit: 'Merci d’avoir fait l’audit. Ton score t’a surpris ?',
    followupMagnet: (title: string) =>
      `Merci d’avoir téléchargé « ${title} ». Qu’est-ce que tu en as pensé ?`,
    followupOther: 'Merci de t’être inscrit. Qu’est-ce qui t’a amené ici ?',
    followupSubject: 'Merci !',
    here: (title: string) => `Voici « ${title} » :`,
    open: 'Ouvrir la ressource',
    resourceSubject: (title: string) => `Ta ressource : ${title}`,
    score: (score: number) => `Ton score : ${score}/100.`,
    scoreSubject: (score: number) => `Ton audit : ${score}/100`,
    unsubscribe: 'Ne plus recevoir d’emails',
    unsubscribeLine: (url: string) => `Ne plus recevoir d’emails : ${url}`,
  },
} satisfies Record<EmailLocale, unknown>;

export interface VisitorEmailInput {
  /** Language of the form they filled in. Defaults to French. */
  locale?: EmailLocale;
  /** Set when the lead came from a magnet: the email carries its link. */
  magnet?: { title: string; accessUrl: string } | null;
  /** Quiz score out of 100, when the lead came from a self-audit. */
  score?: number | null;
  unsubscribeUrl: string;
}

/** Sent to every lead: the resource link, or a short thank-you. */
export function visitorEmail({
  locale = 'fr',
  magnet,
  score,
  unsubscribeUrl,
}: VisitorEmailInput): EmailContent {
  const copy = COPY[locale];
  const footer = link(unsubscribeUrl, copy.unsubscribe);

  if (magnet) {
    const text = [
      copy.here(magnet.title),
      magnet.accessUrl,
      '',
      copy.ask,
      '',
      copy.unsubscribeLine(unsubscribeUrl),
    ].join('\n');
    const html = wrapHtml(
      [
        `${escapeHtml(copy.here(magnet.title))}<br>${link(magnet.accessUrl, copy.open)}`,
        escapeHtml(copy.ask),
      ],
      footer,
      locale,
    );
    return { html, subject: copy.resourceSubject(magnet.title), text };
  }

  const hasScore = typeof score === 'number';
  const subject = hasScore ? copy.scoreSubject(score) : copy.doneSubject;
  const first = hasScore ? copy.score(score) : copy.done;
  const text = [
    first,
    '',
    copy.ask,
    '',
    copy.unsubscribeLine(unsubscribeUrl),
  ].join('\n');
  const html = wrapHtml(
    [escapeHtml(first), escapeHtml(copy.ask)],
    footer,
    locale,
  );
  return { html, subject, text };
}

export interface NewsletterLink {
  label: string;
  url: string;
  /** What they'll find there, shown after the link. */
  note: string;
}

export const NEWSLETTER_LINKS: Record<'podcast' | 'youtube', NewsletterLink> = {
  podcast: {
    label: 'Le Cross-Platform Show',
    note: 'my podcast with people who ship mobile apps (in French)',
    url: 'https://weshipit.today/podcast',
  },
  youtube: {
    label: 'YouTube',
    note: 'talks, workshops and live coding',
    url: 'https://www.youtube.com/channel/UCO0X5b0mQ4eIHitXHXSFUyw?sub_confirmation=1',
  },
};

/** Source sent by the davidl.fr newsletter form (English speakers). */
export const NEWSLETTER_SOURCE = 'davidl-newsletter';

/** Source sent by the weshipit.today/newsletter page (English speakers). */
export const NEWSLETTER_PAGE_SOURCE = 'newsletter-page';

/** Forms that sign up to the newsletter itself, not to a magnet or audit. */
export function isNewsletterSource(source: string): boolean {
  return source === NEWSLETTER_SOURCE || source === NEWSLETTER_PAGE_SOURCE;
}

/** Source sent by the waiting list form of weshipit.today/agentic-sprint (French). */
export const AGENTIC_SPRINT_WAITLIST_SOURCE = 'agentic-sprint-waitlist';

export interface WaitlistEmailInput {
  unsubscribeUrl: string;
}

/**
 * Confirmation for the Agentic Sprint waiting list. The page is in French,
 * so this one is too.
 */
export function agenticSprintWaitlistEmail({
  unsubscribeUrl,
}: WaitlistEmailInput): EmailContent {
  const subject = 'Tu es sur la liste d’attente de l’Agentic Sprint';
  const intro =
    'C’est noté : tu es sur la liste d’attente du prochain batch de l’Agentic Sprint.';
  const next =
    'Tu auras les dates et l’ouverture des inscriptions avant tout le monde, par email.';
  const ask =
    'En attendant : quelle tâche tu aimerais confier à un agent sur ton app React Native ? Réponds à cet email, je lis tout.';
  const unsubscribe = 'Se désabonner';

  const text = [
    intro,
    '',
    next,
    '',
    ask,
    '',
    `${unsubscribe} : ${unsubscribeUrl}`,
  ].join('\n');
  const html = wrapHtml(
    [escapeHtml(intro), escapeHtml(next), escapeHtml(ask)],
    link(unsubscribeUrl, unsubscribe),
    'fr',
  );
  return { html, subject, text };
}

export interface NewsletterEmailInput {
  unsubscribeUrl: string;
}

/**
 * Welcome email for the newsletter forms (davidl.fr and /newsletter). The form is in English,
 * so this one is too.
 */
export function newsletterEmail({
  unsubscribeUrl,
}: NewsletterEmailInput): EmailContent {
  const subject = 'Welcome to the newsletter';
  const intro =
    'You’re in. New articles and resources from real React Native projects land here first.';
  const meanwhile = 'In the meantime:';
  const items = [NEWSLETTER_LINKS.podcast, NEWSLETTER_LINKS.youtube];
  const ask = 'What are you building right now? Hit reply, I read every email.';
  const unsubscribe = 'Unsubscribe';

  const text = [
    intro,
    '',
    meanwhile,
    ...items.map(({ label, note, url }) => `- ${label}, ${note}: ${url}`),
    '',
    ask,
    '',
    `${unsubscribe}: ${unsubscribeUrl}`,
  ].join('\n');

  const list = `<ul style="margin:0 0 16px;padding-left:20px">${items
    .map(
      ({ label, note, url }) =>
        `<li style="margin:0 0 8px">${link(url, label)}, ${escapeHtml(note)}</li>`,
    )
    .join('')}</ul>`;
  const html = wrapHtml(
    [
      escapeHtml(intro),
      `${escapeHtml(meanwhile)}</p>${list}<p style="margin:0 0 16px">${escapeHtml(ask)}`,
    ],
    link(unsubscribeUrl, unsubscribe),
    'en',
  );
  return { html, subject, text };
}

export interface FollowupEmailInput {
  /** Language of the form they filled in. Defaults to French. */
  locale?: EmailLocale;
  /** The magnet they downloaded; null for newsletter and quiz leads. */
  magnetTitle?: string | null;
  /** Where the lead came from: picks the question. */
  source?: string | null;
}

/**
 * The one-line "Merci !" I send by hand from HQ, within 24 hours of a
 * signup. It must read like a personal note, so no layout and no visible
 * footer: unsubscribing goes through the List-Unsubscribe header.
 */
export function followupEmail({
  locale = 'fr',
  magnetTitle,
  source,
}: FollowupEmailInput): EmailContent {
  const copy = COPY[locale];
  const ask = magnetTitle
    ? copy.followupMagnet(magnetTitle)
    : source?.startsWith('audit:')
      ? copy.followupAudit
      : copy.followupOther;
  return {
    html: wrapHtml([escapeHtml(ask)], undefined, locale),
    subject: copy.followupSubject,
    text: ask,
  };
}

export interface EditedFollowupInput {
  locale?: EmailLocale;
  subject: string;
  /** Plain text: a blank line starts a new paragraph. */
  text: string;
}

/**
 * The "Merci !" after I edited it in the HQ lead sheet. Same bare layout as
 * followupEmail(); the HTML is built from the escaped text, never taken as is.
 */
export function editedFollowupEmail({
  locale = 'fr',
  subject,
  text,
}: EditedFollowupInput): EmailContent {
  const body = text.replace(/\r\n/g, '\n').trim();
  const paragraphs = body
    .split(/\n\s*\n/)
    .map((paragraph) => escapeHtml(paragraph.trim()).replace(/\n/g, '<br>'));
  return {
    html: wrapHtml(paragraphs, undefined, locale),
    subject: subject.trim(),
    text: body,
  };
}

/**
 * Language of a stored lead: the locale saved in its meta at signup, or a
 * best guess for leads saved before that (the newsletter form is English).
 */
export function leadLocale(lead: {
  meta: unknown;
  source: string;
}): EmailLocale {
  const saved =
    lead.meta && typeof lead.meta === 'object'
      ? (lead.meta as Record<string, unknown>).locale
      : undefined;
  if (saved === 'en' || saved === 'fr') return saved;
  return isNewsletterSource(lead.source) ? 'en' : 'fr';
}

export const FOLLOWUP_STATUSES = ['to_contact', 'sent', 'replied'] as const;
export type FollowupStatus = (typeof FOLLOWUP_STATUSES)[number];

export interface SelfAuditReportInput {
  audit: SelfAudit;
  /** Score out of 100. */
  score: number;
  /** The No and Unknown answers, from parseGaps(). */
  gaps: Map<string, Gap>;
  /** Site origin, for the paid Audit link and the closing step's page. */
  origin: string;
  unsubscribeUrl: string;
  /** The numbers the quiz sent, for the Self-Audit's own Report sections. */
  meta?: SelfAuditMeta;
}

/** The Report's fixed wording, in the language of each Self-Audit. */
const REPORT_COPY = {
  en: {
    ask: 'Stuck on one fix? Reply with its number.',
    askClear: 'Questions? Reply to this email.',
    clear: (total: number) => `All ${total} checks pass. Nothing left to fix.`,
    passed: (ok: number, total: number, left: number) =>
      `${ok} of ${total} checks already pass. ` +
      (left === 1
        ? 'Here is the other one.'
        : `Here are the other ${left}, in the order to tackle them.`),
    subject: (count: number) =>
      count === 0
        ? 'nothing to fix'
        : `${count} ${count === 1 ? 'fix' : 'fixes in order'}`,
    unsubscribe: 'Unsubscribe',
    verify: (label: string) => `Verify: ${label}`,
  },
  fr: {
    ask: 'Bloqué sur un point ? Réponds avec son numéro.',
    askClear: 'Une question ? Réponds à cet email.',
    clear: (total: number) => `Les ${total} points sont bons. Rien à corriger.`,
    passed: (ok: number, total: number, left: number) =>
      `${ok} ${ok === 1 ? 'point' : 'points'} sur ${total} ${ok === 1 ? 'est déjà bon' : 'sont déjà bons'}. ` +
      (left === 1
        ? 'Voici celui qui reste.'
        : `Voici les ${left} autres, dans l’ordre où les traiter.`),
    subject: (count: number) =>
      count === 0
        ? 'rien à corriger'
        : `${count} ${count === 1 ? 'point' : 'points'} à corriger`,
    unsubscribe: 'Ne plus recevoir d’emails',
    verify: (label: string) => `À vérifier : ${label}`,
  },
} satisfies Record<EmailLocale, unknown>;

/**
 * The Report a visitor gets after a Self-Audit: their Gaps as a numbered
 * plan under each Priority, then the audit's closing step and offer.
 * Same skeleton for every Self-Audit (docs/audits/README.md).
 */
export function selfAuditReportEmail({
  audit,
  gaps,
  meta,
  origin,
  score,
  unsubscribeUrl,
}: SelfAuditReportInput): EmailContent {
  const copy = REPORT_COPY[audit.locale];
  const separator = audit.locale === 'fr' ? ' : ' : ': ';
  const checks = allChecks(audit);
  const plan = buildPlan(audit, gaps);
  const left = plan.reduce((sum, group) => sum + group.steps.length, 0);
  const verdict = audit.getVerdict(score);
  const auditUrl = `${origin}/audit`;
  const { closing } = audit.report;
  const closingUrl = closing.path ? `${origin}${closing.path}` : null;

  const subject = `${audit.report.subject}${separator}${score}/100, ${copy.subject(left)}`;
  const headline = `${score}/100. ${verdict.label}.`;
  const summary = left
    ? copy.passed(checks.length - left, checks.length, left)
    : copy.clear(checks.length);
  const ask = left ? copy.ask : copy.askClear;
  const details =
    meta && audit.report.details ? audit.report.details(meta) : [];
  const title = (step: PlanStep) =>
    step.gap === 'unknown' ? copy.verify(step.label) : step.label;

  let number = 0;
  const textPlan = plan.flatMap(({ priority, steps }) => [
    priority.label.toUpperCase(),
    ...steps.flatMap((step) => {
      number += 1;
      return [
        `${number}. ${title(step)}`,
        `   ${step.fix}`,
        ...(step.command ? [`   $ ${step.command}`] : []),
      ];
    }),
    '',
  ]);
  const textDetails = details.flatMap((section) => [
    section.title.toUpperCase(),
    ...section.lines,
    '',
  ]);
  const text = [
    headline,
    summary,
    '',
    ...textDetails,
    ...textPlan,
    closing.text,
    closing.command ? `$ ${closing.command}` : closingUrl,
    '',
    `${audit.report.offer} ${auditUrl}`,
    '',
    ask,
    '',
    `${copy.unsubscribe}: ${unsubscribeUrl}`,
  ].join('\n');

  const code = (command: string) =>
    `<code style="font-family:ui-monospace,Menlo,monospace;font-size:14px">${escapeHtml(command)}</code>`;
  let htmlNumber = 0;
  const htmlPlan = plan
    .map(({ priority, steps }) => {
      const items = steps
        .map((step) => {
          htmlNumber += 1;
          const command = step.command ? `<br>${code(step.command)}` : '';
          return `<li value="${htmlNumber}" style="margin:0 0 12px"><strong>${escapeHtml(title(step))}</strong><br>${escapeHtml(step.fix)}${command}</li>`;
        })
        .join('');
      return `<p style="margin:0 0 8px"><strong>${escapeHtml(priority.label)}</strong></p><ol style="margin:0 0 16px;padding-left:20px">${items}</ol>`;
    })
    .join('');
  const htmlDetails = details
    .map(
      (section) =>
        `<p style="margin:0 0 16px"><strong>${escapeHtml(section.title)}</strong><br>${section.lines.map(escapeHtml).join('<br>')}</p>`,
    )
    .join('');
  const body = [
    // The plan sits between paragraphs, so it closes and reopens one.
    `<strong>${escapeHtml(headline)}</strong><br>${escapeHtml(summary)}${
      htmlDetails || htmlPlan
        ? `</p>${htmlDetails}${htmlPlan}<p style="margin:0 0 16px">`
        : ''
    }`,
    `${escapeHtml(closing.text)}<br>${
      closing.command ? code(closing.command) : link(closingUrl ?? origin)
    }`,
    `${escapeHtml(audit.report.offer)} ${link(auditUrl)}`,
    escapeHtml(ask),
  ];
  const html = wrapHtml(
    body,
    link(unsubscribeUrl, copy.unsubscribe),
    audit.locale,
  );
  return { html, subject, text };
}

/**
 * The HQ sign-in link, sent to the owner only. The link comes first; the two
 * lines under it are the only things worth knowing about it.
 */
export function signInEmail(url: string): EmailContent {
  const notes = [
    'Il ne marche qu’une fois, pendant 1 heure.',
    'Tu n’as rien demandé ? Ignore cet email : sans ce lien, personne ne peut se connecter.',
  ];
  return {
    html: wrapHtml([link(url, 'Se connecter à HQ'), ...notes.map(escapeHtml)]),
    subject: 'Ton lien de connexion HQ',
    text: [`Se connecter à HQ : ${url}`, ...notes].join('\n\n'),
  };
}
