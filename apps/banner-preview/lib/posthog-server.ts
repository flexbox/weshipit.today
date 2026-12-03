import { PostHog } from 'posthog-node';

let posthogClient: PostHog | null = null;
let hasWarnedMissingConfiguration = false;

export function getPostHogClient(): PostHog | null {
  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();

  if (!token || !host) {
    if (
      !hasWarnedMissingConfiguration &&
      process.env.NODE_ENV !== 'production'
    ) {
      hasWarnedMissingConfiguration = true;
      console.warn(
        token
          ? 'NEXT_PUBLIC_POSTHOG_HOST variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_HOST is configured'
          : 'NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN is configured',
      );
    }
    return null;
  }

  if (!posthogClient) {
    posthogClient = new PostHog(token, {
      host,
      enableExceptionAutocapture: process.env.NEXT_RUNTIME === 'nodejs',
    });
  }

  return posthogClient;
}
