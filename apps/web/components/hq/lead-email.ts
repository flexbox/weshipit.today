/**
 * Client-side rules of the email field in the lead capture form
 * (LeadMagnetForm). The server checks the same field again with
 * subscribeSchema (utils/hq/schemas.ts).
 */

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const EMAIL_MAX_LENGTH = 254;

/** react-hook-form rules for register('email'). */
export const LEAD_EMAIL_RULES = {
  maxLength: { message: 'This email is too long.', value: EMAIL_MAX_LENGTH },
  pattern: {
    message: 'Enter a valid email, like you@example.com.',
    value: EMAIL_PATTERN,
  },
  required: 'Enter your email to unlock the content.',
  setValueAs: (value: string) => value.trim(),
};

/**
 * What react-hook-form does with LEAD_EMAIL_RULES: the value after
 * setValueAs must be non-empty, fit maxLength and match the pattern.
 */
export function isAcceptedLeadEmail(raw: string): boolean {
  const value = LEAD_EMAIL_RULES.setValueAs(raw);
  return (
    value.length > 0 &&
    value.length <= LEAD_EMAIL_RULES.maxLength.value &&
    LEAD_EMAIL_RULES.pattern.value.test(value)
  );
}
