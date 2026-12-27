'use client';

import { SparklesIcon } from '@heroicons/react/20/solid';
import { buttonVariants } from '@weshipit/ui/button/button';
import { Input, Label, Textarea } from '@weshipit/ui/field/field';
import { useState } from 'react';
import type { DraftIdea } from '../../../utils/hq/businesses/draft-ideas';
import { DRAFT_MAX } from '../../../utils/hq/businesses/model';
import { ActButton, ActForm, usePendingIntent } from './buttons';

export interface FirstMessageFormProps {
  businessId: string;
  returnTo: string;
  channel: 'email' | 'linkedin';
  /** Messages to start from; empty while the business has no live posting. */
  ideas: DraftIdea[];
  /** Reason to write now, for a « Pourquoi maintenant » left empty. */
  suggestedSignal: string | null;
}

/** Waits with the other buttons of its form while the draft is being saved. */
function IdeaButton({ onClick }: { onClick: () => void }) {
  const pending = usePendingIntent();
  return (
    <button
      type="button"
      aria-disabled={pending !== null}
      onClick={() => {
        if (pending === null) onClick();
      }}
      className={buttonVariants({
        className: 'gap-1.5 aria-disabled:cursor-wait aria-disabled:opacity-70',
        variant: 'outline',
      })}
    >
      <SparklesIcon className="size-4 shrink-0" aria-hidden="true" />
      Générer une idée
    </button>
  );
}

/**
 * The first message written by hand, when the Monday task wrote none.
 * « Générer une idée » fills the subject and the message with one of HQ's
 * ideas, then the next one at each click. Nothing is saved before
 * « Enregistrer le brouillon ».
 */
export function FirstMessageForm({
  businessId,
  channel,
  ideas,
  returnTo,
  suggestedSignal,
}: FirstMessageFormProps) {
  const [signal, setSignal] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  /** Index of the idea in the fields, null before the first click. */
  const [shown, setShown] = useState<number | null>(null);
  const current = shown === null ? null : ideas[shown];

  function generate() {
    // Text typed by hand, or an idea reworked since, is not thrown away.
    const untouched = current
      ? body === current.body && subject === (current.subject ?? '')
      : !body.trim() && !subject.trim();
    if (
      !untouched &&
      !window.confirm('Remplacer l’objet et le message par une autre idée ?')
    ) {
      return;
    }
    const next = shown === null ? 0 : (shown + 1) % ideas.length;
    setSubject(ideas[next].subject ?? '');
    setBody(ideas[next].body);
    if (!signal.trim() && suggestedSignal) setSignal(suggestedSignal);
    setShown(next);
  }

  return (
    <ActForm
      returnTo={returnTo}
      businessId={businessId}
      className="max-w-2xl space-y-4"
    >
      <div>
        <Label htmlFor="action-signal">Pourquoi maintenant</Label>
        <Input
          id="action-signal"
          name="signal"
          required
          maxLength={DRAFT_MAX.signal}
          placeholder="Offre React Native en ligne depuis 12 jours"
          value={signal}
          onChange={(event) => setSignal(event.target.value)}
          className="mt-2"
        />
      </div>
      {channel === 'email' && (
        <div>
          <Label htmlFor="action-subject">Objet</Label>
          <Input
            id="action-subject"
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
        <Label htmlFor="action-body">
          Message ({channel === 'email' ? 'email' : 'LinkedIn'})
        </Label>
        <Textarea
          id="action-body"
          name="body"
          required
          rows={14}
          maxLength={DRAFT_MAX.body}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          className="mt-2 resize-y"
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <ActButton intent="set_action" variant="primary">
          Enregistrer le brouillon
        </ActButton>
        {ideas.length > 0 && <IdeaButton onClick={generate} />}
        <span
          role="status"
          className="text-sm text-slate-500 dark:text-slate-400"
        >
          {current && shown !== null
            ? `Idée ${shown + 1} sur ${ideas.length} : ${current.label}`
            : ''}
        </span>
      </div>
    </ActForm>
  );
}
