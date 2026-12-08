# Conversion Factory: SEO quick teardown

Pulled 2026-12-08. Mode: Quick (SEO only). Sources: public sitemap.xml, robots.txt, HTML of two vertical pages. No SEO tool connected, so no traffic or keyword shares. No affiliation with the target.

## Page families (Observed, sitemap.xml, 121 URLs)

| Family        | URLs | How it's made                                                                                                                                                                             |
| ------------- | ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/services/*` | 48   | One template. 3 core services + ~40 "[service] agency" pages (saas-seo-agency, saas-nextjs-agency…) + ~6 verticals (fintech, devtools, ai-startup, tech, enterprise-saas, private-equity) |
| `/blog/*`     | 27   | Written one by one                                                                                                                                                                        |
| `/offers/*`   | 15   | One page per productized offer (vip-day, aeo-sprint, website-rebuild, fractional-cmo…)                                                                                                    |
| `/compare/*`  | 10   | "X vs Y" (webflow-vs-framer…), tools they build with                                                                                                                                      |
| `/migrate/*`  | 6    | "X to Y" (wordpress-to-webflow…)                                                                                                                                                          |
| `/tools/*`    | 5    | Free tools: website grader, AI visibility checker, CR calculator, A/B test calculator                                                                                                     |

## Vertical page anatomy (Observed: fintech + devtools pages)

Shared template, only 4 blocks change per vertical:

1. **Title** `[Vertical] Marketing Agency | Brand` + meta naming the vertical's core problem (varies)
2. **H1** "The [vertical] marketing agency that [vertical-specific outcome]" (varies)
3. **"Can you relate?"**: 6 vertical pains, e.g. fintech "Compliance limits what you can say" (varies)
4. Deliverables block titled for the vertical (varies)
5. Case-study strip: same 18 case studies on every page (shared)
6. **5-step process** renamed per vertical: fintech "Buyer and compliance research → Trust-first positioning…" (varies)
7. Testimonials, offers, product audit CTA (shared)
8. **"More from Industries"**: 3 links to sibling verticals (hub-and-spoke internal linking)
9. FAQ, 8 Q&A, same on every page (shared)
10. JSON-LD: Service, FAQPage, BreadcrumbList, Organization

Inferred: the verticals are cheap to produce (≈30 % unique copy each) and rank on "[vertical] marketing agency" long tail, where competition is lower than "marketing agency".

## Application to weshipit.today

See the reply in the session of 2026-12-08: hub `/app-mobile-crm` + spokes per vertical, each with ≥50 % unique content.
