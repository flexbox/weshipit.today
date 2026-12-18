'use client';

import { Button } from '@weshipit/ui/button/button';
import { FieldError, Input, Label } from '@weshipit/ui/field/field';
import { useForm } from 'react-hook-form';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign'] as const;

interface SignupFormValues {
  email: string;
  /** Honeypot, sent to the API as `website`. */
  hp: string;
}

/** Every string the visitor reads, so one form serves both languages. */
export interface EmailSignupCopy {
  emailLabel: string;
  placeholder: string;
  submit: string;
  submitting: string;
  success: string;
  hint: string;
  invalidEmail: string;
  tooLong: string;
  required: string;
  badRequest: string;
  serverError: string;
  networkError: string;
}

export interface EmailSignupFormProps {
  /** Prefix for the field ids, so the form can appear twice on a page. */
  id: string;
  /**
   * The form's source in HQ. It picks the email and the Shipmail audience,
   * and must have a FORM_CONSENT_LABELS entry (utils/hq/consent.ts).
   */
  source: string;
  locale: 'fr' | 'en';
  copy: EmailSignupCopy;
}

/**
 * Email-only signup form posting to /api/lm/subscribe. Signing up is the
 * opt-in (see FORM_CONSENT_LABELS), so there is no checkbox. HQ stores the
 * lead, sends the email of its source and adds it to the matching Shipmail
 * audience. Sources are passed in as plain strings to keep the HQ email copy
 * out of the page bundle.
 */
export function EmailSignupForm({
  copy,
  id,
  locale,
  source,
}: EmailSignupFormProps) {
  const {
    formState: { errors, isSubmitSuccessful, isSubmitting },
    handleSubmit,
    register,
    setError,
  } = useForm<SignupFormValues>({ defaultValues: { email: '', hp: '' } });

  async function onSubmit(values: SignupFormValues) {
    const params = new URLSearchParams(window.location.search);
    const utm = Object.fromEntries(
      UTM_KEYS.map((key) => [key, params.get(key) ?? undefined]),
    );
    try {
      const response = await fetch('/api/lm/subscribe', {
        body: JSON.stringify({
          ...utm,
          email: values.email,
          locale,
          marketing_consent: true,
          source,
          website: values.hp,
        }),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
      });
      if (!response.ok) {
        setError('root.server', {
          message: response.status === 400 ? copy.badRequest : copy.serverError,
        });
      }
    } catch {
      setError('root.server', {
        message: copy.networkError,
      });
    }
  }

  const subscribed = isSubmitSuccessful && !errors.root;
  const emailId = `${id}-email`;

  if (subscribed) {
    return (
      <p
        role="status"
        className="rounded-xl bg-emerald-50 p-4 text-base text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-300"
      >
        {copy.success}
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="w-full">
      <Label htmlFor={emailId} className="sr-only">
        {copy.emailLabel}
      </Label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          id={emailId}
          type="email"
          autoComplete="email"
          placeholder={copy.placeholder}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? `${emailId}-error` : undefined}
          size="lg"
          className="sm:flex-1"
          {...register('email', {
            maxLength: { message: copy.tooLong, value: 254 },
            pattern: { message: copy.invalidEmail, value: EMAIL_PATTERN },
            required: copy.required,
            setValueAs: (value: string) => value.trim(),
          })}
        />
        <Button
          as="button"
          variant="primary"
          size="xl"
          className="justify-center"
          disabled={isSubmitting}
        >
          {isSubmitting ? copy.submitting : copy.submit}
        </Button>
      </div>
      {errors.email && (
        <FieldError id={`${emailId}-error`}>{errors.email.message}</FieldError>
      )}
      {/*
        Honeypot: off-screen for people, tempting for bots. The ignore
        attributes keep password managers from autofilling it.
      */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label htmlFor={`${id}-hp`}>Leave this field empty</label>
        <input
          id={`${id}-hp`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          data-1p-ignore
          data-lpignore="true"
          data-bwignore
          data-form-type="other"
          {...register('hp')}
        />
      </div>
      <p
        role="status"
        aria-live="polite"
        className={
          errors.root?.server
            ? 'mt-3 text-sm text-red-600 dark:text-red-400'
            : 'mt-3 text-sm text-neutral-500 dark:text-neutral-400'
        }
      >
        {errors.root?.server?.message ?? copy.hint}
      </p>
    </form>
  );
}
