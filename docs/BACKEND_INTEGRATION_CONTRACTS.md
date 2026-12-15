# Backend integration contracts

| Capability | Current frontend and integration | Required backend and acceptance gate |
| --- | --- | --- |
| Discover and evidence | Express search, bundled corpus fallback and canonical source links | Preserve citation validation and abstention. Keep research and community evidence separate. |
| Research | Explicit Europe PMC query through the existing adapter | Preserve attribution, failure handling and query-only outbound requests. |
| Recipes | Filterable historical records and documented ingredients | A reviewed eligibility classification and exact source references before offering self-preparation. |
| Shop | Typed catalogue gateway returns unavailable. Development fixtures exercise basket and review. | Exact verified ingredient-to-SKU mapping, pack size, price, currency, inventory and PIN serviceability. Server must revalidate inventory and restrictions at checkout. |
| Checkout and orders | No public integration | Server totals, consent, payment result, idempotent order confirmation and provider fulfillment status. |
| Consult | Typed practitioner gateway returns unavailable. Private notes stay in page memory. | Verified registration, provider-managed slot holds, explicit consent and confirmed booking returned by the provider. |
| Formulation | No public integration | Practitioner authorization, expiry, verified preparation partner and server-enforced eligibility before quoting or fulfillment. |
| Community and profile | Existing community and saved-record features | Moderation and account authorization before adding shared personal or sensitive content. |

Sandbox state is in memory and only available in development. It uses generic sample inventory and times. No fixtures are imported by production. Free-text search history is session-only. Consumers retain access to source records when services are unavailable.

## Phase C gaps

The frontend defines separate recipe, review, product variant, ingredient mapping, inventory, serviceability, cart and prepared-formulation contracts. Before enabling transactions, providers must supply durable mapping IDs, real variants and stock, verified authorization and fulfillment, and enforce checkout restrictions server-side. No archival record has been promoted to consumer eligibility.

## Phase D provider boundaries

The current Express server handles search, entries, herbs, ailments, glossary and community. There are no repository-backed catalog, inventory, checkout, payment, order or operations endpoints. Original AI Studio capabilities are unverified. Existing Express routes can later host authorized adapters without replacing knowledge retrieval.

| Capability | Request and response | Authoritative owner and failure handling |
| --- | --- | --- |
| Catalog, pricing, inventory | Read products, INR minor-unit prices, SKU, supplier, location, stock and batch snapshot | Catalog and inventory providers. Retry transient read failures with bounded backoff. Unknown stock must disable purchases. |
| Serviceability | Six-digit PIN resolution to a zone and permitted fulfillment methods | Delivery provider. Unknown and unserviceable are separate. Never infer coverage from format. |
| Cart and checkout | SKU, integer pack quantity, observed unit price, selected address and method in. Validated total, expiry and quote ID out. | Authenticated server quote. Return conflicts for changes. Retry only after reviewing updated lines and quote. |
| Payment | Session ID, idempotency key and allowed payment method in. Provider redirect out. | Hosted processor. Verify redirects and signed callbacks. Never accept frontend success as payment confirmation. |
| Orders and fulfillment | Authorized order ID to lines and status. Mutations use expected version and idempotency key. | Checkout and fulfillment providers control transitions. Read retry is safe. Mutations replay by key. |
| Formulation eligibility | Exact formulation, authorization and approved partner IDs | Scoped practitioner and partner systems check expiry, policy and consent. Fail closed on missing information. |
| Operations | Validated catalog, inventory, exception and review changes | Role and location scoped server access, optimistic version checks and append-only audit. |

The local development provider implements catalog, PIN lookup, basket quote and demo order lookup. Payment is explicitly unavailable. It uses fixed sample addresses and fulfillment options. Production remains unavailable and excludes operations and all fixtures.

## Phase E professional services

See PROFESSIONAL_ARCHITECTURE.md for the frontend/backend capability matrix. Directory reads return public profiles and services. Credential decisions require an authorized reviewer and durable audit. Availability returns provider slot IDs; mutations must replay by idempotency key and return conflict for expired or occupied holds. Appointment cancellation/reschedule must validate recipient ownership and provider policy. Consent records must carry a version, purpose and timestamp. Recommendations and authorizations require practitioner and recipient IDs and separate clinical-store access. Follow-up, refund and communications use provider-confirmed references. Retry bounded reads for transient failures, and replay writes by the original idempotency key. Unavailable, unauthorized and conflicting state fail closed.

## Phase E.5 publishing and writes

The server and static deployment share the same deterministic search response. Generative synthesis is suspended pending a claim-level review method. Search grading is historical and conservative. It does not establish clinical truth.

Community submissions and both vote endpoints currently return 403. Future activation requires authenticated accounts, per-record authorization, durable storage, bounded request and identity limits, consent and moderation, appeal and takedown controls, and an append-only audit trail. Existing seed notes have no professional endorsement.
