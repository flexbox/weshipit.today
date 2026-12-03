# PostHog error tracking

> ⚠️ **Needs your attention**
>
> - In each Vercel project (`web`, `banner-preview`, `davidl-fr`, and `9frameworks`), configure the documented PostHog variables for Production before the next deploy: `POSTHOG_API_KEY`, `POSTHOG_PROJECT_ID`, and `POSTHOG_HOST`.
> - Also configure the browser variables in Vercel: `web` needs `NEXT_PUBLIC_POSTHOG_KEY` and `NEXT_PUBLIC_POSTHOG_HOST`; `banner-preview`, `davidl-fr`, and `9frameworks` need `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` and `NEXT_PUBLIC_POSTHOG_HOST`.
> - Apply the variables to Preview too if preview deployments should capture analytics or upload symbol sets. The repository cannot verify which variables are currently configured in the four Vercel projects.

## What you still need to do

1. In the Vercel dashboard, open each project (`web`, `banner-preview`, `davidl-fr`, and `9frameworks`) and add `POSTHOG_API_KEY` as a sensitive Production environment variable. Add `POSTHOG_PROJECT_ID` and `POSTHOG_HOST` there as well. Use the existing project credentials; do not commit the API key.
2. In those same Vercel project settings, add the browser variables for the deployed app: `NEXT_PUBLIC_POSTHOG_KEY` and `NEXT_PUBLIC_POSTHOG_HOST` for `web`; `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` and `NEXT_PUBLIC_POSTHOG_HOST` for the other three apps. Add them to Preview when preview deployments need analytics or source-map uploads.
3. Trigger a new production deployment after the variables are present. Vercel is the production build and runtime boundary; GitHub Actions does not deploy these artifacts and needs no PostHog secrets.

## What error tracking now does

Uncaught browser errors and unhandled promise rejections are captured by PostHog’s browser SDK exception autocapture. Router-global render failures are covered by the React error boundaries, including the App Router global boundary. Server Component, Route Handler, and Server Action failures are captured by the `@posthog/next` request-error hook, with the Node SDK exception autocapture client started during Next.js instrumentation. The web proxy is also wrapped for proxy errors.

The capture implementation is carried by:

- `apps/web/utils/analytics.ts`
- `apps/9frameworks/instrumentation-client.ts`
- `apps/banner-preview/components/PostHogInit.tsx`
- `apps/davidl-fr/src/components/PostHogInit.tsx`
- `apps/web/instrumentation.ts`
- `apps/banner-preview/instrumentation.ts`
- `apps/davidl-fr/src/instrumentation.ts`
- `apps/9frameworks/src/instrumentation.ts`
- `apps/web/proxy.ts`
- `apps/web/components/PostHogErrorBoundary.tsx`
- `apps/banner-preview/components/PostHogErrorBoundary.tsx`
- `apps/davidl-fr/src/components/PostHogErrorBoundary.tsx`
- `apps/9frameworks/src/app/global-error.tsx`
- the corresponding server clients in `apps/web/utils/posthog-server.ts`, `apps/banner-preview/lib/posthog-server.ts`, `apps/davidl-fr/src/lib/posthog-server.ts`, and `apps/9frameworks/src/lib/posthog-server.ts`

This run started without PostHog error tracking in the application and installed and initialized the required PostHog SDK integrations. It preserves default capture behavior and does not add product analytics events.

## Source-map uploads

Source-map upload is wired in these files:

- `apps/web/next.config.js`
- `apps/banner-preview/next.config.js`
- `apps/davidl-fr/next.config.js`
- `apps/9frameworks/next.config.js`
- `nx.json`
- `package.json`
- `yarn.lock`
- `.env`
- `.env.example`

The production commands are `yarn build`, `yarn build banner-preview`, `yarn build davidl-fr`, and `yarn build 9frameworks`. Each build is set up to upload source maps once `POSTHOG_API_KEY`, `POSTHOG_PROJECT_ID`, and `POSTHOG_HOST` are present in the Vercel build environment. Uploads are guarded when credentials are absent, and uploaded maps are deleted after upload.

## Verification

The verified commands were `yarn build`, `yarn build banner-preview`, `yarn build davidl-fr`, and `yarn build 9frameworks`; all passed. Each ran PostHog’s `runAfterProductionCompile` hook and uploaded valid application, client, and server symbol sets. Empty or non-injectable generated Turbopack maps were skipped non-fatally. The verification handoff did not retain the exact release names or uploaded-file counts, so they are not claimed here.

## How to verify in PostHog

Trigger an error and inspect [PostHog Error Tracking](https://eu.posthog.com/project/101176/error_tracking). Uploaded symbol sets appear in [Error Tracking configuration](https://eu.posthog.com/project/101176/error_tracking/configuration). After the next Vercel production deployment, confirm that the captured exception has a readable stack trace.

No release-linking step was wired in this run, so exceptions are not being assigned a deploy-resolved `POSTHOG_RELEASE_ID`. Local runs, tests, and pull-request builds remain unchanged.
