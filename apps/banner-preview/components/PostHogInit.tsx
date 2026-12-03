import { useEffect } from 'react';

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();

export function PostHogInit() {
  useEffect(() => {
    if (token && host) {
      void import('posthog-js').then(({ default: posthog }) => {
        posthog.init(token, {
          api_host: host,
          capture_exceptions: true,
          defaults: '2026-08-30',
          debug: process.env.NODE_ENV === 'development',
        });
      });
      return;
    }

    if (process.env.NODE_ENV === 'development') {
      console.error(
        token
          ? 'NEXT_PUBLIC_POSTHOG_HOST variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_HOST is configured'
          : 'NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN is configured',
      );
    }
  }, []);

  return null;
}
