# Phase E.6 validation

Audit baseline: 62682df4f18829d76d93eb8005cd76940bedf72f. Run date: 14 December 2026. Scope: release candidate validation and verified defect corrections on the existing feature branch.

## Verified changes

- Static hosting configuration prevents six eager catalogue API requests and the POST search fallback request. Express retains the same endpoint and response contract, and both deployments keep bundled search available.
- Keyboard skip-to-content preserves the active route. Corrected accessible labels and observed contrast failures in the reader, comparison, and visual index.
- Added a root canonical URL and social image metadata, with the image served by the existing production site. Hash deep links and Back remain in use. Staging has Netlify's X-Robots-Tag noindex. Individual fragment routes share one HTML document and cannot supply independent server metadata. External social previews and search-engine indexing were not confirmed.

## Hosted result

The [Netlify deploy preview](https://deploy-preview-1--mulikafrontend.netlify.app/#home) served the published E.6 application from commit `a6830a1`. Desktop and mobile journeys made zero same-origin API calls. The supported manuscript link and Back worked in a targeted hosted retest. The hosted demo reached cart and booking review with the expected safety boundaries. Production remained on its prior assets and Git main stayed at `3e994b1`.

## Coverage and dispositions

- Regression suite covers supported, inferred and unknown evidence, irrelevant citations, archived preparation restrictions, provenance, commerce and consultation fixtures. Express verification covers search parity and four community write denials. Public build scans cover console exclusion and demo isolation.
- Browser checks cover catalogue, research failure, folio, keyboard navigation, saved records, consultation consent and release, basket review focus, synthetic PIN acceptance/rejection and protection boundaries. Use synthetic data only.
- [Accessibility audit](ACCESSIBILITY_AUDIT.md) and [performance baseline](PERFORMANCE_BASELINE.md) identify the method and outstanding work. A lab result or a clean automated scan cannot establish production accessibility.
- [Independent feedback register](USER_FEEDBACK_REGISTER.md) and [clinical review template](CLINICAL_REVIEW_TEMPLATE.md) are ready for independent review. The [release checklist](RELEASE_READINESS_CHECKLIST.md) identifies production backend dependencies and launch gates.

The production decision is held for independent human feedback and the outstanding release gates.
