import { Badge } from '@weshipit/ui/badge/badge';
import { Input } from '@weshipit/ui/field/field';
import { Surface } from '@weshipit/ui/surface/surface';
import Link from 'next/link';
import { emailFooter } from '../../../utils/hq/businesses/drafts';
import type { ActionKind } from '../../../utils/hq/businesses/model';
import { postingAgeDays } from '../../../utils/hq/businesses/readiness';
import type { BusinessView } from '../../../utils/hq/businesses/week';
import { ACT_URL, ActButton, ActFields } from './buttons';
import { DraftForm } from './draft-form';
import { ChannelBadge, ExternalLink, formatDay, hostOf } from './format';

const KIND_LABELS: Record<ActionKind, string> = {
  first_message: 'Premier message',
  follow_up_1: 'Relance 1',
  follow_up_2: 'Relance 2',
  reminder: 'Rappel',
};

/**
 * One business of the Monday session: why now, the posting, the message to
 * send and the buttons. Also shown on the business sheet for its open
 * action.
 */
export function BusinessCard({
  now,
  returnTo,
  shipmailReady,
  view,
}: {
  view: BusinessView;
  now: Date;
  returnTo: string;
  shipmailReady: boolean;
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
    <Surface as="article" className="space-y-5">
      <header className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            <Link
              href={`/hq/businesses/${business.id}`}
              className="hover:underline"
            >
              {business.name}
            </Link>
          </h3>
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
            <Badge
              size="sm"
              variant="gray-light"
              title="HQ ne peut pas lire cette page. La veille l’a vue en ligne il y a moins de 7 jours."
            >
              Offre non vérifiable, vue récemment
            </Badge>
          )}
          {open.snoozed_until && !view.due && view.dueAt && (
            <span className="text-sm text-slate-500 dark:text-slate-400">
              Reportée au {formatDay(view.dueAt)}
            </span>
          )}
          {!open.snoozed_until && !view.due && view.dueAt && (
            <span className="text-sm text-slate-500 dark:text-slate-400">
              Prévue le {formatDay(view.dueAt)}
            </span>
          )}
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          <ExternalLink href={`https://${business.domain}`}>
            {business.domain}
          </ExternalLink>
          {contactName && (
            <>
              {' · '}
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
        <p className="text-sm whitespace-pre-line text-slate-900 dark:text-white">
          {business.note || 'Pas de note.'}
        </p>
      )}

      {kind !== 'reminder' && (
        <ul className="space-y-1 text-sm text-slate-500 dark:text-slate-400">
          {view.live.length === 0 && <li>Plus d’offre en ligne.</li>}
          {view.live.map((posting) => (
            <li key={posting.id}>
              <ExternalLink href={posting.url}>{posting.title}</ExternalLink>
              {` · ${hostOf(posting.url)} · en ligne depuis ${postingAgeDays(posting, now)} j`}
            </li>
          ))}
        </ul>
      )}

      {canWrite && primary && channel ? (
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
      ) : (
        kind === 'reminder' && (
          <form method="post" action={ACT_URL}>
            <ActFields
              returnTo={returnTo}
              businessId={business.id}
              actionId={open.id}
            />
            <ActButton intent="done" variant="primary">
              Fait
            </ActButton>
          </form>
        )
      )}

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
        <form
          method="post"
          action={ACT_URL}
          className="flex flex-wrap items-center gap-2"
        >
          <ActFields
            returnTo={returnTo}
            businessId={business.id}
            actionId={open.id}
          />
          <span className="text-slate-500 dark:text-slate-400">
            Reporter de
          </span>
          {[1, 2, 4].map((weeks) => (
            <ActButton
              key={weeks}
              intent={`snooze:${weeks}`}
              variant="ghost"
              size="sm"
            >
              {weeks} sem.
            </ActButton>
          ))}
        </form>
        {(kind === 'follow_up_1' || kind === 'follow_up_2') && (
          <form method="post" action={ACT_URL}>
            <ActFields returnTo={returnTo} businessId={business.id} />
            <ActButton intent="replied" variant="ghost" size="sm">
              A répondu
            </ActButton>
          </form>
        )}
        <details className="group">
          <summary className="cursor-pointer rounded px-2 py-1 text-slate-900 hover:bg-gray-50 dark:text-white dark:hover:bg-white/20">
            Écarter
          </summary>
          <form
            method="post"
            action={ACT_URL}
            className="mt-2 flex flex-wrap items-center gap-2"
          >
            <ActFields returnTo={returnTo} businessId={business.id} />
            <Input
              name="reason"
              required
              maxLength={300}
              size="sm"
              placeholder="Raison (obligatoire)"
              aria-label="Raison"
              className="w-64"
            />
            <ActButton intent="disqualify" size="sm">
              Écarter
            </ActButton>
          </form>
        </details>
      </div>
    </Surface>
  );
}
