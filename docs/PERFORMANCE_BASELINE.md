# Phase E.6 performance baseline

14 December 2026. Baseline is the immutable hosted Phase E.5 deploy for commit 62682df. Lighthouse 13.8.0 uses Edge 159 with a fresh headless profile, its default simulated mobile preset and its desktop preset. Runs are laboratory samples. Headless full-browser timing is an additional unthrottled laboratory sample, not field Core Web Vitals. No real-user dataset or valid origin-level field measurements were available.

| Hosted home | Lighthouse performance | Accessibility | SEO | FCP | LCP | CLS | TBT |
|---|---:|---:|---:|---:|---:|---:|---:|
| E.5 mobile | 38 | 100 | 63 | 5.5 s | 5.6 s | .001 | 1,320 ms |
| E.5 desktop | 94 | 100 | 63 | 0.9 s | 1.2 s | .011 | 90 ms |
| E.6 mobile | 50 | 100 | 66 | 4.9 s | 5.0 s | .001 | 720 ms |
| E.6 desktop | 95 | 100 | 66 | 0.9 s | 1.1 s | .011 | 50 ms |

A separate cold headless Edge observation on hosted E.6 measured FCP/LCP of 3.164/3.264 s on desktop and 2.756/2.780 s on mobile, with CLS .011 and .048 respectively. E.5 observations were 3.024/3.124 s and 3.292/3.324 s respectively. These are individual samples without network or CPU throttling. The preview used a different deploy URL and runs were at different times, so the values do not establish causality. The E.6 home made five fewer same-origin resource requests in each viewport in these samples. Subsequent catalogue, search and demo checks recorded zero same-origin API calls.

The SEO score on preview includes Netlify's intentional noindex response. Mobile lab performance remains a release concern. Lighthouse runs vary, and its accessibility score covers only the loaded state. [Scoring methodology](https://developer.chrome.com/docs/lighthouse/performance/performance-scoring)

## Entry composition

A Vite sourcemap analysis attributes generated source columns as a rough measure of contribution. Source columns are not network bytes. The locally built E.6 staging entry was approximately 1,202 kB minified (353 kB gzip), similar to the 1,202 kB E.5 entry. The biggest contributors are bundled data (~622k generated columns), React DOM (~210k), Motion packages (~139k combined) and first-party components (~103k). No Google GenAI runtime code was mapped into the browser entry.

Manuscript reader, herb encyclopedia, ailment directory, glossary, community, sources and staging demos are already in async chunks. The next low-risk split candidates are the methodology modal (~19k mapped columns), specialist glossary and ailment data, and preparation route UI. A larger split would load corpus partitions on demand while keeping core browsing and deterministic search available, with a bounded first-search wait and retry. Evaluate whether fewer motion entry points or CSS equivalents reduce bundle work without regressing focus or reduced-motion behavior. These changes require separate measurement and were deferred during feature freeze.

## Network

The baseline issued six same-origin catalogue reads per cold boot and a POST per submitted search, all 404 on static hosting. The E.6 static configuration skips these requests. Express builds retain their API reads and POST search. The Europe PMC integration remains explicit opt-in. Production bundles do not contain public staging previews or internal tools.
