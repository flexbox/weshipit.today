'use client';

import {
  ArrowTopRightOnSquareIcon,
  CheckIcon,
  ClipboardDocumentIcon,
} from '@heroicons/react/20/solid';
import { Button, buttonVariants } from '@weshipit/ui/button/button';
import { Input, Label, Textarea } from '@weshipit/ui/field/field';
import { useEffect, useState } from 'react';
import { DRAFT_MAX } from '../../../utils/hq/businesses/model';
import { ActButton } from './buttons';
import { Spinner } from '../spinner';

export interface DraftFormProps {
  businessId: string;
  actionId: string;
  channel: 'email' | 'linkedin';
  subject: string;
  body: string;
  /** Email address, or name of the contact for a LinkedIn message. */
  to: string;
  linkedinUrl: string | null;
  /** Legal lines HQ adds under an email; null for a LinkedIn message. */
  footer: string | null;
  /** False when Shipmail can't take drafts yet: the button is hidden. */
  shipmailReady: boolean;
  returnTo: string;
}

/**
 * The message as it will go out, editable, with the buttons of the Monday
 * session. HQ never sends: "Copier" and "Ouvrir dans Shipmail" hand the
 * text over, "Fait" records that it was sent.
 */
export function DraftForm(props: DraftFormProps) {
  const { actionId, channel, footer } = props;
  const [subject, setSubject] = useState(props.subject);
  const [body, setBody] = useState(props.body);
  const [copied, setCopied] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [pending, setPending] = useState<string | null>(null);
  const edited = subject !== props.subject || body !== props.body;
  const id = `draft-${actionId}`;

  useEffect(() => {
    if (copied === 'idle') return;
    const timer = setTimeout(() => setCopied('idle'), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    const text = footer ? `${body.trim()}\n\n--\n${footer}` : body.trim();
    try {
      await navigator.clipboard.writeText(text);
      setCopied('copied');
    } catch {
      setCopied('failed');
    }
  }

  const submitLabel = (intent: string, label: string) =>
    pending === intent ? (
      <>
        <Spinner /> {label}
      </>
    ) : (
      label
    );

  return (
    <form
      method="post"
      action="/api/hq/businesses/act"
      onSubmit={(event) => {
        const submitter = (event.nativeEvent as SubmitEvent)
          .submitter as HTMLButtonElement | null;
        // The Shipmail button opens another tab: this page doesn't reload.
        if (submitter?.value !== 'shipmail') {
          setPending(submitter?.value ?? 'save');
        }
      }}
      className="space-y-4"
    >
      <input type="hidden" name="businessId" value={props.businessId} />
      <input type="hidden" name="actionId" value={actionId} />
      <input type="hidden" name="returnTo" value={props.returnTo} />

      <p className="text-sm">
        <span className="text-slate-500 dark:text-slate-400">À </span>
        <span className="break-all text-slate-900 dark:text-white">
          {props.to}
        </span>
      </p>

      {channel === 'email' && (
        <div>
          <Label htmlFor={`${id}-subject`}>Objet</Label>
          <Input
            id={`${id}-subject`}
            name="subject"
            required
            maxLength={DRAFT_MAX.subject}
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            className="mt-2"
          />
        </div>
      )}
      <div>
        <Label htmlFor={`${id}-body`}>Message</Label>
        <Textarea
          id={`${id}-body`}
          name="body"
          required
          rows={9}
          maxLength={DRAFT_MAX.body}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          className="mt-2 resize-y"
        />
        {footer && (
          <p className="mt-2 text-sm whitespace-pre-line text-slate-500 dark:text-slate-400">
            <span className="font-medium">Ajouté sous l’email : </span>
            {footer}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={copy}
          className={buttonVariants({
            className: 'gap-1.5',
            variant: 'outline',
          })}
        >
          {copied === 'copied' ? (
            <CheckIcon className="size-4" aria-hidden="true" />
          ) : (
            <ClipboardDocumentIcon className="size-4" aria-hidden="true" />
          )}
          {copied === 'copied'
            ? 'Copié'
            : copied === 'failed'
              ? 'Copie impossible'
              : 'Copier'}
        </button>
        {channel === 'email' && props.shipmailReady && (
          <ActButton intent="shipmail" formTarget="_blank" className="gap-1.5">
            Ouvrir dans Shipmail
            <ArrowTopRightOnSquareIcon className="size-4" aria-hidden="true" />
          </ActButton>
        )}
        {channel === 'linkedin' && props.linkedinUrl && (
          <Button
            as="a"
            href={props.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            variant="outline"
            className="gap-1.5"
          >
            Ouvrir le profil LinkedIn
            <ArrowTopRightOnSquareIcon className="size-4" aria-hidden="true" />
          </Button>
        )}
        {edited && (
          <ActButton intent="save" variant="ghost" className="gap-1.5">
            {submitLabel('save', 'Enregistrer')}
          </ActButton>
        )}
        <ActButton intent="done" variant="primary" className="ml-auto gap-1.5">
          {submitLabel('done', 'Fait')}
        </ActButton>
      </div>
      <span role="status" className="sr-only">
        {copied === 'copied' ? 'Message copié' : ''}
      </span>
    </form>
  );
}
