import type { PostHog } from 'posthog-js';

/**
 * Conversion tracking. Vercel Analytics handles traffic (pageviews,
 * referrers); PostHog records the moments a visitor converts, plus page
 * leaves and in-page section clicks so bounce rate and time on page mean
 * something on one-page funnels like the homepage.
 *
 * Cookieless on purpose: no cookie or localStorage, so no consent banner.
 * Events go through the `/wsi` rewrite in next.config.js so ad blockers
 * (common in a dev audience) don't drop them.
 */
const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;

export type ConversionEvent =
  'audit_requested' | 'book_call_clicked' | 'checkout_clicked';

/** Clicks on links to a section of the same page (`#pricing`, `#faq`). */
export type EngagementEvent = 'section_link_clicked';

export type AnalyticsEvent = ConversionEvent | EngagementEvent;

/**
 * posthog-js is about 120 kB gzipped, more than React and Next.js together.
 * It loads in its own chunk once the page is idle, so it never delays
 * hydration. Events tracked before it arrives wait on this promise.
 */
let posthogReady: Promise<PostHog> | null = null;

function whenIdle(): Promise<void> {
  return new Promise((resolve) => {
    // Safari has no requestIdleCallback.
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(() => resolve(), { timeout: 3000 });
    } else {
      window.setTimeout(resolve, 200);
    }
  });
}

async function loadPostHog(key: string): Promise<PostHog> {
  await whenIdle();
  const { default: posthog } = await import('posthog-js');

  posthog.init(key, {
    api_host: '/wsi',
    autocapture: false,
    capture_exceptions: true,
    // Without page leaves, every one-pageview visit lasts 0 s and counts as
    // a bounce, however long it was read. They also carry scroll depth.
    capture_pageleave: true,
    // Pageviews stay on so funnels can start from a landing page.
    capture_pageview: 'history_change',
    cookieless_mode: 'always',
    defaults: '2026-08-30',
    disable_session_recording: true,
    disable_surveys: true,
    ui_host: 'https://eu.posthog.com',
  });

  return posthog;
}

export function initAnalytics() {
  if (posthogReady || !POSTHOG_KEY || typeof window === 'undefined') return;
  posthogReady = loadPostHog(POSTHOG_KEY);
  // A blocked or failed chunk must not surface as an unhandled rejection.
  posthogReady.catch(() => undefined);

  document.addEventListener('click', trackLinkClick, {
    capture: true,
  });
}

export function track(
  event: AnalyticsEvent,
  properties?: Record<string, string>,
) {
  posthogReady
    ?.then((posthog) => posthog.capture(event, properties))
    .catch(() => undefined);
}

export function captureException(error: Error) {
  posthogReady
    ?.then((posthog) => posthog.captureException(error))
    .catch(() => undefined);
}

/**
 * Every conversion ends on another site (Cal, Stripe, Gumroad), and the
 * links live in many components, some in libs/ui. One delegated listener
 * catches them all instead of wiring each CTA by hand. It also records
 * in-page section links, which never trigger a pageview.
 */
function trackLinkClick(event: MouseEvent) {
  const link = (event.target as Element | null)?.closest?.('a[href]');
  if (!(link instanceof HTMLAnchorElement)) return;

  const conversion = conversionForUrl(link.href);
  if (conversion) {
    track(conversion.event, conversion.properties);
    return;
  }

  const section = sectionForUrl(link.href, window.location.href);
  if (section) track('section_link_clicked', { section });
}

/** The section id when `href` points to an anchor on the current page. */
export function sectionForUrl(href: string, pageHref: string): string | null {
  let url: URL;
  let page: URL;
  try {
    url = new URL(href, pageHref);
    page = new URL(pageHref);
  } catch {
    return null;
  }

  const section = decodeURIComponent(url.hash.slice(1));
  if (!section) return null;
  if (url.origin !== page.origin || url.pathname !== page.pathname) {
    return null;
  }
  return section;
}

export function conversionForUrl(href: string): {
  event: ConversionEvent;
  properties: Record<string, string>;
} | null {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }

  const slug = url.pathname.split('/').filter(Boolean).pop() ?? '';

  if (url.hostname === 'cal.com') {
    return { event: 'book_call_clicked', properties: { calendar: slug } };
  }
  if (url.hostname === 'buy.stripe.com') {
    return {
      event: 'checkout_clicked',
      properties: { product: `stripe_${slug}` },
    };
  }
  if (url.hostname === 'gumroad.com' || url.hostname.endsWith('.gumroad.com')) {
    return {
      event: 'checkout_clicked',
      properties: { product: `gumroad_${slug}` },
    };
  }
  return null;
}
