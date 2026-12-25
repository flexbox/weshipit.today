import { CheckIcon } from '@heroicons/react/20/solid';
import { Badge } from '@weshipit/ui/badge/badge';
import { Input, Label } from '@weshipit/ui/field/field';
import { Surface } from '@weshipit/ui/surface/surface';
import Link from 'next/link';
import { emailFooter } from '../../../utils/hq/businesses/drafts';
import {
  type ActionKind,
  BUSINESS_STATUSES,
  type BusinessStatus,
  STATUS_LABELS,
} from '../../../utils/hq/businesses/model';
import { postingAgeDays } from '../../../utils/hq/businesses/readiness';
import type { BusinessView } from '../../../utils/hq/businesses/week';
import { ActButton, ActForm, Disclosure } from './buttons';
import { DraftForm } from './draft-form';
import {
  BusinessIcon,
  ChannelBadge,
  ExternalLink,
  formatDay,
  hostOf,
  VOUCHED_HINT,
} from './format';

const KIND_LABELS: Record<ActionKind, string> = {
  first_message: 'Premier message',
  follow_up_1: 'Relance 1',
  follow_up_2: 'Relance 2',
  reminder: 'Rappel',
};

/**
 * One business of the Monday session: why now, the posting, the message to
 * send and the buttons. Also shown on the business sheet for its open
 * action, where `hideIdentity` drops the name the page title already gives.
 *
 * With room (a wide card), what explains the message sits beside it, so the
 * message keeps a readable line length. The card measures itself, not the
 * window: on the sheet it is narrower and stays in one column.
 */
export function BusinessCard({
  hideIdentity = false,
  now,
  returnTo,
  shipmailReady,
  view,
}: {
  view: BusinessView;
  now: Date;
  returnTo: string;
  shipmailReady: boolean;
  hideIdentity?: boolean;
}) {
  const { bundle, open, primary } = view;
  const { business } = bundle;
  if (!open) return null;
  const kind = open.kind as ActionKind;
  const channel = open.channel as 'email' | 'linkedin' | null;
  const contactName = primary
    ? `${primary.first_name} ${primary.last_name}`
    : null;
  const canWrite =
    kind !== 'reminder' && channel !== null && primary && !primary.opted_out;

  return (
    <Surface as="article" className="@container">
      <div
        className={
          canWrite
            ? 'grid grid-cols-1 gap-6 @3xl:grid-cols-[minmax(0,19rem)_minmax(0,42rem)] @3xl:gap-x-10'
            : 'grid grid-cols-1 gap-6'
        }
      >
        <div className="space-y-4">
          <header className="space-y-2">
            {!hideIdentity && (
              <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
                <BusinessIcon domain={business.domain} size={20} />
                <Link
                  href={`/hq/businesses/${business.id}`}
                  className="min-w-0 hover:underline"
                >
                  {business.name}
                </Link>
              </h3>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <Badge size="sm" variant="gray-light">
                {KIND_LABELS[kind]}
              </Badge>
              <ChannelBadge channel={channel} />
              {view.emailUnverified && channel === 'email' && (
                <Badge size="sm" variant="yellow">
                  Email non vérifié
                </Badge>
              )}
              {view.vouchedOnly && (
                // The words and the green of the board: it counts as live.
                <Badge size="sm" variant="green" title={VOUCHED_HINT}>
                  Offre vue en ligne
                </Badge>
              )}
            </div>
            {!view.due && view.dueAt && (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {open.snoozed_until ? 'Reportée au' : 'Prévue le'}{' '}
                {formatDay(view.dueAt)}
              </p>
            )}
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {!hideIdentity && (
                <ExternalLink href={`https://${business.domain}`}>
                  {business.domain}
                </ExternalLink>
              )}
              {contactName && (
                <>
                  {!hideIdentity && ' · '}
                  <span className="text-slate-700 dark:text-slate-300">
                    {contactName}
                  </span>
                  {primary?.title ? `, ${primary.title}` : ''}
                </>
              )}
            </p>
          </header>

          {open.signal && (
            <p className="text-sm text-pretty text-slate-900 dark:text-white">
              {open.signal}
            </p>
          )}
          {kind === 'reminder' && (
            <p className="max-w-2xl text-sm whitespace-pre-line text-slate-900 dark:text-white">
              {business.note || 'Pas de note.'}
            </p>
          )}

          {kind !== 'reminder' && (
            <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
              {view.live.length === 0 && <li>Plus d’offre en ligne.</li>}
              {view.live.map((posting) => (
                <li key={posting.id}>
                  <ExternalLink href={posting.url}>
                    {posting.title}
                  </ExternalLink>
                  <span className="block">
                    {`${hostOf(posting.url)} · en ligne depuis ${postingAgeDays(posting, now)} j`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {canWrite && primary && channel && (
          <DraftForm
            key={`${open.id}:${open.updated_at}`}
            actionId={open.id}
            businessId={business.id}
            channel={channel}
            subject={open.draft_subject ?? ''}
            body={open.draft_body ?? ''}
            to={
              channel === 'email' && primary.email
                ? `${contactName} <${primary.email}>`
                : `${contactName} (LinkedIn)`
            }
            linkedinUrl={primary.linkedin_url}
            footer={channel === 'email' ? emailFooter(kind, primary) : null}
            shipmailReady={shipmailReady}
            returnTo={returnTo}
          />
        )}

        <div
          className={`flex flex-wrap items-start gap-x-6 gap-y-3 text-sm ${canWrite ? '@3xl:col-span-2' : ''}`}
        >
          {kind === 'reminder' && (
            <ActForm
              returnTo={returnTo}
              businessId={business.id}
              actionId={open.id}
            >
              <ActButton
                intent="done"
                variant="primary"
                size="sm"
                icon={
                  <CheckIcon className="size-4 shrink-0" aria-hidden="true" />
                }
              >
                Fait
              </ActButton>
            </ActForm>
          )}
          <ActForm
            returnTo={returnTo}
            businessId={business.id}
            actionId={open.id}
            className="flex flex-wrap items-center gap-2"
          >
            <span className="text-slate-500 dark:text-slate-400">
              Reporter de
            </span>
            {[1, 2, 4].map((weeks) => (
              <ActButton key={weeks} intent={`snooze:${weeks}`} size="sm">
                {weeks} sem.
              </ActButton>
            ))}
          </ActForm>
          {(kind === 'follow_up_1' || kind === 'follow_up_2') && (
            <ActForm returnTo={returnTo} businessId={business.id}>
              <ActButton intent="replied" size="sm">
                A répondu
              </ActButton>
            </ActForm>
          )}
          <DisqualifyForm returnTo={returnTo} businessId={business.id} />
        </div>
      </div>
    </Surface>
  );
}

/** "Écarter": asks for the reason, since a business set aside leaves the session. */
export function DisqualifyForm({
  businessId,
  returnTo,
  size = 'sm',
}: {
  businessId: string;
  returnTo: string;
  size?: 'sm' | 'md';
}) {
  return (
    <Disclosure label="Écarter" size={size}>
      <ActForm returnTo={returnTo} businessId={businessId}>
        <Label htmlFor={`disqualify-${businessId}`}>Raison</Label>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Input
            id={`disqualify-${businessId}`}
            name="reason"
            required
            maxLength={300}
            size="sm"
            placeholder="Hors cible"
            className="w-64 max-w-full"
          />
          <ActButton intent="disqualify" size="sm">
            Écarter
          </ActButton>
        </div>
      </ActForm>
    </Disclosure>
  );
}

/**
 * "Statut": sets the status by hand, when the buttons don't fit what
 * happened (a reply by phone, a business already in talks). "Écartée" is
 * left to `DisqualifyForm`, which asks for the reason.
 */
export function StatusMenu({
  businessId,
  returnTo,
  status,
  size = 'sm',
}: {
  businessId: string;
  returnTo: string;
  status: string;
  size?: 'sm' | 'md';
}) {
  const choices = BUSINESS_STATUSES.filter(
    (choice): choice is Exclude<BusinessStatus, 'disqualified'> =>
      choice !== status && choice !== 'disqualified',
  );
  return (
    <Disclosure label="Changer le statut" size={size}>
      <ActForm
        returnTo={returnTo}
        businessId={businessId}
        className="flex flex-wrap gap-2"
      >
        {choices.map((choice) => (
          <ActButton key={choice} intent={`set_status:${choice}`} size="sm">
            {STATUS_LABELS[choice]}
          </ActButton>
        ))}
      </ActForm>
    </Disclosure>
  );
}
