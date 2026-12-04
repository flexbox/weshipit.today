'use client';

import { Button } from '@weshipit/ui/button/button';
import { FieldError, Input, Label } from '@weshipit/ui/field/field';
import { useForm } from 'react-hook-form';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** NEWSLETTER_PAGE_SOURCE in utils/hq/emails.ts, inlined to keep the HQ email copy out of the page bundle. */
const SOURCE = 'newsletter-page';

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign'] as const;

interface NewsletterFormValues {
  email: string;
  /** Honeypot, sent to the API as `website`. */
  hp: string;
}

interface NewsletterFormProps {
  /** Prefix for the field ids, so the form can appear twice on a page. */
  id: string;
}

/**
 * Signup form of /newsletter. Signing up is the opt-in (see
 * FORM_CONSENT_LABELS), so there is no checkbox. HQ stores the lead, sends
 * the welcome email and adds it to the Shipmail Newsletter audience.
 */
export function NewsletterForm({ id }: NewsletterFormProps) {
  const {
    formState: { errors, isSubmitSuccessful, isSubmitting },
    handleSubmit,
    register,
    setError,
  } = useForm<NewsletterFormValues>({ defaultValues: { email: '', hp: '' } });

  async function onSubmit(values: NewsletterFormValues) {
    const params = new URLSearchParams(window.location.search);
    const utm = Object.fromEntries(
      UTM_KEYS.map((key) => [key, params.get(key) ?? undefined]),
    );
    try {
      const response = await fetch('/api/lm/subscribe', {
        body: JSON.stringify({
          ...utm,
          email: values.email,
          locale: 'en',
          marketing_consent: true,
          source: SOURCE,
          website: values.hp,
        }),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
      });
      if (!response.ok) {
        setError('root.server', {
          message:
            response.status === 400
              ? 'Please check your email address and try again.'
              : 'Something went wrong. Try again, or email david@weshipit.today and I’ll add you.',
        });
      }
    } catch {
      setError('root.server', {
        message: 'Network error. Check your connection and try again.',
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
        You’re in. Check your inbox: the welcome email is on its way.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="w-full">
      <Label htmlFor={emailId} className="sr-only">
        Email
      </Label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          id={emailId}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? `${emailId}-error` : undefined}
          size="lg"
          className="sm:flex-1"
          {...register('email', {
            maxLength: { message: 'This email is too long.', value: 254 },
            pattern: {
              message: 'Enter a valid email, like you@example.com.',
              value: EMAIL_PATTERN,
            },
            required: 'Enter your email to subscribe.',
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
          {isSubmitting ? 'Subscribing…' : 'Send me the next issue'}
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
        {errors.root?.server?.message ??
          'Free. One email a month. Unsubscribe in one click.'}
      </p>
    </form>
  );
}
