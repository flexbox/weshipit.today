'use client';

import {
  Description,
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from '@headlessui/react';
import { PaperAirplaneIcon } from '@heroicons/react/20/solid';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { buttonVariants } from '@weshipit/ui/button/button';
import { Input, Label, Textarea } from '@weshipit/ui/field/field';
import { Text } from '@weshipit/ui/text/text';
import { type ReactNode, useState } from 'react';
import { FOLLOWUP_MAX_LENGTH } from '../../utils/hq/email-limits';
import { DeleteLeadButton } from './delete-lead-button';
import {
  dateFormat,
  FollowupBadge,
  followupStatus,
  MarkRepliedForm,
  NewsletterBadge,
} from './lead-format';
import type { LeadWithDraft } from './leads-table';
import { Spinner } from './spinner';

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-slate-500 dark:text-slate-400">{label}</dt>
      <dd className="min-w-0 break-words text-slate-900 dark:text-white">
        {children}
      </dd>
    </>
  );
}

/**
 * The "Merci !" as it will go out, editable. Plain text: a blank line starts
 * a new paragraph. The unsubscribe link rides in the List-Unsubscribe header.
 */
function FollowupComposer({
  formId,
  lead,
  returnTo,
  onPendingChange,
}: {
  formId: string;
  lead: LeadWithDraft;
  returnTo: string;
  onPendingChange: (pending: boolean) => void;
}) {
  const [subject, setSubject] = useState(lead.draft.subject);
  const [text, setText] = useState(lead.draft.text);
  const edited = subject !== lead.draft.subject || text !== lead.draft.text;
  const to = lead.first_name
    ? `${lead.first_name} <${lead.email}>`
    : lead.email;

  return (
    <form
      id={formId}
      method="post"
      action="/api/hq/followup"
      onSubmit={() => onPendingChange(true)}
      className="space-y-4"
    >
      <input type="hidden" name="id" value={lead.id} />
      <input type="hidden" name="action" value="send" />
      <input type="hidden" name="returnTo" value={returnTo} />

      <div className="text-sm">
        <span className="text-slate-500 dark:text-slate-400">À </span>
        <span className="break-all text-slate-900 dark:text-white">{to}</span>
      </div>
      <div>
        <Label htmlFor={`${formId}-subject`}>Objet</Label>
        <Input
          id={`${formId}-subject`}
          name="subject"
          required
          maxLength={FOLLOWUP_MAX_LENGTH.subject}
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
          className="mt-2"
        />
      </div>
      <div>
        <Label htmlFor={`${formId}-text`}>Message</Label>
        <Textarea
          id={`${formId}-text`}
          name="text"
          required
          rows={7}
          maxLength={FOLLOWUP_MAX_LENGTH.text}
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-describedby={`${formId}-hint`}
          className="mt-2 resize-y"
        />
        <div className="mt-2 flex items-start justify-between gap-4">
          <Text
            id={`${formId}-hint`}
            variant="caption"
            tone="muted"
            className="text-pretty"
          >
            Texte simple, sans signature. Une ligne vide crée un paragraphe.
          </Text>
          {edited && (
            <button
              type="button"
              onClick={() => {
                setSubject(lead.draft.subject);
                setText(lead.draft.text);
              }}
              className="shrink-0 cursor-pointer text-sm text-blue-600 hover:underline dark:text-blue-400"
            >
              Rétablir
            </button>
          )}
        </div>
      </div>
    </form>
  );
}

/** Right-hand sheet with one lead's details and its "Merci !" email. */
export function LeadSheet({
  lead,
  open,
  onClose,
  returnTo,
}: {
  lead: LeadWithDraft | null;
  open: boolean;
  onClose: () => void;
  returnTo: string;
}) {
  const [pending, setPending] = useState(false);
  if (!lead) return null;

  const status = followupStatus(lead);
  const canSend = status === 'to_contact' && !lead.unsubscribed_at;
  const formId = `followup-${lead.id}`;

  return (
    <Dialog open={open} onClose={onClose} className="relative z-50">
      <DialogBackdrop
        transition
        className="fixed inset-0 bg-black/30 transition data-closed:opacity-0 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in"
      />
      <div className="pointer-events-none fixed inset-0 flex justify-end sm:p-2">
        <DialogPanel
          transition
          className="pointer-events-auto flex h-full w-full flex-col bg-white shadow-xl ring-1 ring-slate-950/5 transition duration-300 ease-out data-closed:opacity-0 data-leave:duration-200 data-leave:ease-in sm:max-w-lg sm:rounded-lg motion-safe:data-closed:translate-x-full dark:bg-slate-900 dark:ring-white/10"
        >
          <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4">
            <div className="min-w-0">
              <DialogTitle
                as="h2"
                className="text-base font-semibold break-all text-slate-900 dark:text-white"
              >
                {lead.first_name ?? lead.email}
              </DialogTitle>
              <Description className="mt-1 text-sm break-all text-slate-500 dark:text-slate-400">
                {lead.first_name
                  ? lead.email
                  : `Inscrit le ${dateFormat.format(new Date(lead.created_at))}`}
              </Description>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer"
              className="-mt-1 -mr-2 shrink-0 cursor-pointer rounded-lg p-2 text-slate-500 hover:bg-slate-950/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white"
            >
              <XMarkIcon className="size-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain px-6 pb-6">
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
              <Detail label="Email">
                <a
                  href={`mailto:${lead.email}`}
                  className="break-all underline decoration-slate-300 underline-offset-2 hover:decoration-current dark:decoration-slate-600"
                >
                  {lead.email}
                </a>
              </Detail>
              <Detail label="Prénom">{lead.first_name ?? '—'}</Detail>
              <Detail label="Origine">
                {lead.lead_magnets?.title ?? lead.source}
              </Detail>
              <Detail label="UTM">{lead.utm_source ?? '—'}</Detail>
              <Detail label="Newsletter">
                <NewsletterBadge lead={lead} />
              </Detail>
              <Detail label="Suivi">
                <FollowupBadge lead={lead} />
              </Detail>
              <Detail label="Inscrit le">
                <span className="tabular-nums">
                  {dateFormat.format(new Date(lead.created_at))}
                </span>
              </Detail>
            </dl>

            <Text as="h3" variant="c1" className="mt-10 font-semibold">
              Relance « Merci ! »
            </Text>
            <div className="mt-4">
              {canSend ? (
                <FollowupComposer
                  key={lead.id}
                  formId={formId}
                  lead={lead}
                  returnTo={returnTo}
                  onPendingChange={setPending}
                />
              ) : (
                <Text variant="c2" tone="muted">
                  {lead.unsubscribed_at
                    ? 'Ce lead s’est désabonné : pas de relance.'
                    : lead.followup_sent_at
                      ? `Envoyée le ${dateFormat.format(new Date(lead.followup_sent_at))}.`
                      : status === 'replied'
                        ? 'Ce lead a répondu.'
                        : 'Relance déjà envoyée.'}
                </Text>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 bg-slate-50 px-6 py-4 sm:rounded-b-lg dark:bg-white/5">
            <DeleteLeadButton
              email={lead.email}
              id={lead.id}
              returnTo={returnTo}
            />
            <div className="flex items-center gap-3">
              {status === 'sent' && (
                <MarkRepliedForm id={lead.id} returnTo={returnTo} size="md" />
              )}
              {canSend && (
                <button
                  type="submit"
                  form={formId}
                  aria-disabled={pending}
                  onClick={(event) => {
                    if (pending) event.preventDefault();
                  }}
                  className={buttonVariants({
                    className:
                      'gap-1.5 aria-disabled:cursor-wait aria-disabled:opacity-70',
                  })}
                >
                  {pending ? (
                    <Spinner />
                  ) : (
                    <PaperAirplaneIcon className="size-4" aria-hidden="true" />
                  )}
                  {pending ? 'Envoi…' : 'Envoyer'}
                </button>
              )}
            </div>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
}
