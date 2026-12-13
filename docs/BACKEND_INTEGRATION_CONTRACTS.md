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
