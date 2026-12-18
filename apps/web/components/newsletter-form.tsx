'use client';

import { EmailSignupForm, type EmailSignupCopy } from './email-signup-form';

/** NEWSLETTER_PAGE_SOURCE in utils/hq/emails.ts, inlined to keep the HQ email copy out of the page bundle. */
const SOURCE = 'newsletter-page';

const COPY: EmailSignupCopy = {
  badRequest: 'Please check your email address and try again.',
  emailLabel: 'Email',
  hint: 'Free. One email a month. Unsubscribe in one click.',
  invalidEmail: 'Enter a valid email, like you@example.com.',
  networkError: 'Network error. Check your connection and try again.',
  placeholder: 'you@example.com',
  required: 'Enter your email to subscribe.',
  serverError:
    'Something went wrong. Try again, or email david@weshipit.today and I’ll add you.',
  submit: 'Send me the next issue',
  submitting: 'Subscribing…',
  success: 'You’re in. Check your inbox: the welcome email is on its way.',
  tooLong: 'This email is too long.',
};

/**
 * Signup form of /newsletter: HQ sends the welcome email and adds the
 * address to the Shipmail Newsletter audience.
 */
export function NewsletterForm({ id }: { id: string }) {
  return <EmailSignupForm id={id} source={SOURCE} locale="en" copy={COPY} />;
}
