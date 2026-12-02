# Company logos are served from the repo, not the logo.dev CDN

`CompanyLogo` (React Native tools directory, UI inspiration page) used to hot-link `img.logo.dev/<domain>` with a publishable token. That was added in PR #249 (Oct 2025) to replace the logos stored in Airtable. We now download each logo once into `apps/web/public/images/logos/<domain>.png` and serve it ourselves. The site no longer depends on a third-party CDN being up, sends no visitor requests to logo.dev, and no longer needs the "Logos provided by Logo.dev" credit that their free tier asks for.

## Consequences

- A new tool or resource gets no logo until someone adds one. Without a file, `CompanyLogo` shows the first letter of the name. To add logos, run `LOGO_DEV_TOKEN=pk_xxx node tools/fetch-company-logos.mjs` (or drop a 256×256 PNG in the folder by hand), then add the domain to `libs/ui/src/lib/tool-list/local-logos.ts`.
- The file name is whatever `extractDomainName(websiteUrl)` returns, so `www.revenuecat.com.png` and `revenuecat.com.png` are different files.
- If we ever need logos for many domains we don't know in advance (user-submitted tools, for example), going back to logo.dev is the quick option: restore the `img.logo.dev` URL in `company-logo.tsx`, add the host back to `images.remotePatterns` in `apps/web/next.config.js`, and show their credit link again.
