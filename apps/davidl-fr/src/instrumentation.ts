import { createOnRequestError } from '@posthog/next';
import type { Instrumentation } from 'next';
import { getPostHogClient } from './lib/posthog-server';

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();
const captureRequestError =
  token && host ? createOnRequestError({ apiKey: token, host }) : null;

export function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    getPostHogClient();
  }
}

export const onRequestError: Instrumentation.onRequestError = async (
  ...args
) => {
  await captureRequestError?.(...args);
};
