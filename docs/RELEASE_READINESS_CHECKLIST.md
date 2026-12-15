# Release readiness checklist

## Passed in the candidate scope

- Scope freeze and isolation. Existing feature branch only. Public builds exclude internal console code. Commerce and professional staging data remain synthetic.
- TypeScript, existing regression suites, staging and Express production builds, public artifact isolation and Express/static evidence parity.
- Anonymous community writes return 403. Unreviewed preparation gates and relevant evidence/abstention behavior remain intact.
- Deployment-aware catalogue and search path. Netlify uses bundled data and Express retains the API and its fallback.
- The clinical form contains 20 blank pending slots. The independent-user feedback register is ready.

## Failed or blocked

- Overall production release approval remains blocked pending independent human feedback and full accessibility validation.
- Mobile lab performance does not meet the Lighthouse good band. No field target can be confirmed.
- Unique indexing and social previews per herb, preparation or manuscript are unavailable with current fragment routes. Root metadata is present. Route architecture stays within the freeze.

## Untested or pending

- Independent participant sessions and assistive technology across real user devices and browsers.
- Full WCAG 2.2 AA coverage, including spoken screen-reader output and remaining manual checks.
- Field Core Web Vitals, live provider/checkout/booking operation, and external social-platform rendering.
- Clinical approvals, institution-verified practitioner credentials, location-specific inventory, payment, formulation fulfillment and production operational readiness.

## Production dependencies

| Area | Required before enablement |
|---|---|
| Content and safety | Qualified review, versioned provenance and editorial approvals, separate self-preparation and commercial decisions, withdrawal capability |
| Community | Identity, role and object authorization, durable moderation, rate limits, reporting and audit |
| Marketplace | Verified suppliers, SKU/ingredient mappings, current prices, stock, PIN serviceability, transactional quotes and provider reconciliation |
| Payments and order lifecycle | Processor, verified callbacks, idempotency, order state, support/refunds and reconciliation |
| Practitioner services | Verified registration and availability, server-side slot holds, consent, booking and cancellation audit |
| Professional and operations | Server-enforced role access, privacy and retention controls, durable scoped clinical records, approval and revocation |
| Formulation | Authorized practitioner, review/expiry, accredited partner eligibility and fulfillment audit |

Existing boundaries and provider semantics are recorded in [Backend integration contracts](BACKEND_INTEGRATION_CONTRACTS.md). Keep transaction and clinical gates closed while dependencies remain outstanding.
