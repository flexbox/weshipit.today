'use client';

import { Button } from '@weshipit/ui/button/button';
import { Surface } from '@weshipit/ui/surface/surface';
import { Text } from '@weshipit/ui/text/text';
import { PaperAirplaneIcon } from '@heroicons/react/20/solid';
import clsx from 'clsx';
import { FormEvent, useState } from 'react';
import { track } from '../utils/analytics';
import { ANSWERS_MAX_LENGTH } from '../utils/audits/answers';
import type { SelfAudit, SelfAuditLocale } from '../utils/audits/types';
import { AUDIT_NOTICE_LABELS, AUDIT_SOURCE_PREFIX } from '../utils/hq/consent';

export interface SelfAuditLabels {
  step: string;
  next: string;
  error: string;
  /** Shown when the lead was saved but the report email failed. */
  emailError: string;
  submit: string;
  answered: string;
  previous: string;
  seeScore: string;
  nameLabel: string;
  emailLabel: string;
  submitting: string;
  successText: string;
  successTitle: string;
  reportEyebrow: string;
  namePlaceholder: string;
  emailPlaceholder: string;
  answers: { no: string; unknown: string; yes: string };
}

const FR_LABELS: SelfAuditLabels = {
  answered: 'répondues',
  answers: { no: 'Non', unknown: 'Incertain', yes: 'Oui' },
  emailLabel: 'Email pro',
  emailPlaceholder: 'toi@entreprise.com',
  error: 'Une erreur est survenue. Réessaie, ou écris-nous directement.',
  emailError:
    'Le rapport n’a pas pu être envoyé. Réessaie dans une minute, ou écris à david@weshipit.today.',
  nameLabel: 'Prénom',
  namePlaceholder: 'Ton prénom',
  next: 'Suivant :',
  previous: 'Précédent',
  reportEyebrow: 'Rapport détaillé',
  seeScore: 'Voir mon score',
  step: 'Étape',
  submit: 'Recevoir mon rapport',
  submitting: 'Envoi en cours…',
  successText:
    'Vérifie ta boîte mail (et le dossier spam) dans les prochaines minutes.',
  successTitle: 'Rapport en route',
};

const EN_LABELS: SelfAuditLabels = {
  answered: 'answered',
  answers: { no: 'No', unknown: 'Unknown', yes: 'Yes' },
  emailLabel: 'Work email',
  emailPlaceholder: 'you@company.com',
  error: 'Something went wrong. Try again, or email us directly.',
  emailError:
    'Your report could not be sent. Try again in a minute, or write to david@weshipit.today.',
  nameLabel: 'First name',
  namePlaceholder: 'Your first name',
  next: 'Next:',
  previous: 'Previous',
  reportEyebrow: 'Detailed report',
  seeScore: 'See my score',
  step: 'Step',
  submit: 'Get my report',
  submitting: 'Sending…',
  successText: 'Check your inbox (and spam folder) in the next few minutes.',
  successTitle: 'Report on its way',
};

export const SELF_AUDIT_LABELS: Record<SelfAuditLocale, SelfAuditLabels> = {
  en: EN_LABELS,
  fr: FR_LABELS,
};

interface SelfAuditReportFormProps {
  audit: SelfAudit;
  score: number;
  /** The Gaps as encodeGaps() writes them: `r1:n,w3:u`. */
  gaps: string;
  /** Extra numbers kept on the lead (HQ only), e.g. the screen count. */
  extraMeta?: Record<string, number | string>;
  /** Overrides the submit button label. */
  submitLabel?: string;
}

/**
 * The Report block under a Self-Audit's results: what the email contains,
 * and the form that posts to /api/lm/subscribe. The server builds the Report
 * from the Gaps and sends it through Shipmail (docs/audits/README.md).
 */
export function SelfAuditReportForm({
  audit,
  extraMeta,
  gaps,
  score,
  submitLabel,
}: SelfAuditReportFormProps) {
  const { page } = audit;
  const labels = SELF_AUDIT_LABELS[audit.locale];
  const [formStatus, setFormStatus] = useState<
    'idle' | 'submitting' | 'success' | 'error' | 'emailError'
  >('idle');
  const isSent = formStatus === 'success';

  const handleSubscribe = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSent) return;
    setFormStatus('submitting');
    track('audit_requested', { audit: audit.id, score: String(score) });
    const form = new FormData(event.currentTarget);
    const params = new URLSearchParams(window.location.search);
    // Dropped if too long; a unit test keeps every Self-Audit under it.
    const answers = gaps.length <= ANSWERS_MAX_LENGTH ? { answers: gaps } : {};
    try {
      const response = await fetch('/api/lm/subscribe', {
        body: JSON.stringify({
          email: form.get('email'),
          first_name: form.get('name'),
          locale: audit.locale,
          // Sending the form is the opt-in: the notice under the button says
          // the report comes with occasional emails.
          marketing_consent: true,
          meta: { ...extraMeta, score, ...answers },
          source: `${AUDIT_SOURCE_PREFIX}${audit.id}`,
          utm_campaign: params.get('utm_campaign') ?? undefined,
          utm_medium: params.get('utm_medium') ?? undefined,
          utm_source: params.get('utm_source') ?? undefined,
          website: form.get('hp'),
        }),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
      });
      if (response.ok) {
        setFormStatus('success');
      } else {
        const body = await response.json().catch(() => null);
        setFormStatus(body?.code === 'email_failed' ? 'emailError' : 'error');
      }
    } catch {
      setFormStatus('error');
    }
  };

  return (
    <Surface
      className="overflow-hidden mt-8 grid gap-10 md:grid-cols-2"
      padding="lg"
      radius="3xl"
    >
      <div>
        <Text
          as="p"
          variant="c2"
          className="uppercase tracking-wide text-green-600 dark:text-green-400"
        >
          {labels.reportEyebrow}
        </Text>
        <Text as="h3" variant="h4" className="mt-3">
          {page.form.title}
        </Text>
        <Text
          as="p"
          variant="p2"
          className="mt-4 text-slate-600 dark:text-slate-300"
        >
          {page.form.text}
        </Text>
        <ul className="mt-6 space-y-3">
          {page.form.bullets.map((bullet) => (
            <li
              key={bullet}
              className="flex gap-3 text-sm text-slate-600 dark:text-slate-300"
            >
              <span
                aria-hidden="true"
                className="text-blue-600 dark:text-blue-400"
              >
                →
              </span>
              {bullet}
            </li>
          ))}
        </ul>
      </div>

      <form onSubmit={handleSubscribe} className="flex flex-col justify-center">
        <div className="mb-4">
          <label
            htmlFor={`${audit.id}-name`}
            className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            {labels.nameLabel}
          </label>
          <input
            type="text"
            id={`${audit.id}-name`}
            name="name"
            placeholder={labels.namePlaceholder}
            autoComplete="given-name"
            readOnly={isSent}
            className="w-full rounded-md border border-transparent bg-white px-3.5 py-2.5 text-slate-900 shadow-xs ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 dark:bg-white/5 dark:text-white dark:ring-white/10"
          />
        </div>

        <div className="mb-6">
          <label
            htmlFor={`${audit.id}-email`}
            className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            {labels.emailLabel}
          </label>
          <input
            type="email"
            id={`${audit.id}-email`}
            name="email"
            placeholder={labels.emailPlaceholder}
            required
            autoComplete="email"
            readOnly={isSent}
            className="w-full rounded-md border border-transparent bg-white px-3.5 py-2.5 text-slate-900 shadow-xs ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 dark:bg-white/5 dark:text-white dark:ring-white/10"
          />
        </div>

        {/* Honeypot: off-screen for people, tempting for bots. */}
        <div aria-hidden="true" className="absolute -left-[9999px]">
          <input type="text" name="hp" tabIndex={-1} autoComplete="off" />
        </div>

        <Button
          as="button"
          variant={isSent ? 'success' : 'primary'}
          size="xl"
          className="w-full justify-center"
          disabled={formStatus === 'submitting'}
          aria-disabled={isSent || undefined}
          accessoryRight={
            isSent ? (
              <PaperAirplaneIcon
                aria-hidden="true"
                className="-mr-0.5 ml-2 size-5"
              />
            ) : undefined
          }
        >
          {isSent
            ? labels.successTitle
            : formStatus === 'submitting'
              ? labels.submitting
              : (submitLabel ?? labels.submit)}
        </Button>

        {(formStatus === 'error' || formStatus === 'emailError') && (
          <Text
            as="p"
            variant="c1"
            role="alert"
            className="mt-4 text-red-600 dark:text-red-400"
          >
            {formStatus === 'emailError' ? labels.emailError : labels.error}
          </Text>
        )}

        <Text
          as="p"
          variant="c2"
          role="status"
          className={clsx(
            'mt-4',
            isSent
              ? 'text-green-700 dark:text-green-400'
              : 'text-slate-600 dark:text-slate-400',
          )}
        >
          {isSent ? labels.successText : AUDIT_NOTICE_LABELS[audit.locale]}
        </Text>
      </form>
    </Surface>
  );
}
