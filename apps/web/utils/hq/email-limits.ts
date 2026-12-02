/**
 * Bounds on the "Merci !" once edited in HQ. Own module so the lead sheet
 * (client) can read them without bundling the email copy.
 */
export const FOLLOWUP_MAX_LENGTH = { subject: 200, text: 5000 } as const;
