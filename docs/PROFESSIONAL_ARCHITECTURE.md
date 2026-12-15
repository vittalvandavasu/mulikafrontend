# Mulika Professional | One-page architecture

| Capability | Frontend-only today | Required backend before live use |
| --- | --- | --- |
| Directory and profiles | Development fixtures, text/format/fee/availability/review filters, profile disclosure. Production consultation gateway returns unavailable. | Public, sanitized directory of authorized practitioners and active services. Verified qualifications, registration and provider-owned fees. |
| Verification | Development-only Operations queue and in-memory simulated decisions. All profiles remain fictional and registration unverified. | Authenticated verifier role, document upload and access controls, registry checks, reviewer trail, expiry and re-verification. |
| Availability | In-memory service slots, add/remove controls, three-minute holds. | Provider schedules, time-zone normalization, cross-service conflict protection and atomic expiring holds. |
| Booking and follow-up | Sample consultation review, idempotent local confirmation, rescheduling, cancellation and completion. | Account-scoped appointments, idempotent writes, cancellation policy, refunds, secure notifications and consent-aware follow-up. |
| Context and consent | Fixed synthetic topics only. Consent and appointment context live in development memory. Consumer consultation continues to offer private page-local preparation notes. | Secure clinical store, scoped access, versioned consent, audit, appropriate retention and user access/deletion workflows. |
| Consultation workspace | Development-only availability and appointment panels with links to existing reference tools. | Practitioner-scoped workspace and approved communication provider. Waiting-room access and clinical records must be authorized separately. |
| Recommendations | Explicit sample operator actions attach educational, follow-up or optional catalog references to a completed appointment. | Authenticated practitioner authorship, recipient assignment, review/release audit, revocation and clinical/commerce data separation. |
| Commerce handoff | Local provider validates recommendation ownership, exact SKU, catalog eligibility, stock and price. Only SKU, quantity and price enter the cart. | Server-side ownership and permission checks, provider pricing and stock, transaction validation. Ordinary purchases remain available independently of recommendations. |
| Formulation authorization | Linked sample draft with recipient, author, formulation and expiry. Review shows the blocked partner and quote stages. | Provider-verified authorization, expiry/revocation, approved partner, approved quote and fulfillment eligibility. Archival preparations never grant ordering rights. |

The existing Express knowledge routes and production commerce gateway remain unchanged. No live professional endpoints are exposed.
