# Commerce architecture

The feature branch adds a development-only marketplace at #demo and an isolated Operations Console at #ops. Both share a versioned, browser-local repository. The module is loaded only when Vite is in development mode. It contains sample data and can be reset by removing the mulika-commerce-development-v2 storage entry for that origin. It is not a security boundary for production.

## Relationships and ownership

The existing knowledge catalogue owns herbs, ingredients, botanical identity, archival recipes and provenance. Catalog IDs join products to suppliers and optional brands. Product variants identify sellable packs by SKU. Stock joins SKU, optional batch and fulfillment location. A provider must own prices, inventory, delivery and available fulfillment methods. Ingredient mappings bind a recipe ingredient ID to approved product and SKU IDs. A displayed herb name or verified folio cannot grant commercial eligibility.

Cart lines retain the last reviewed unit price and a pack count. Checkout resolves the selected PIN to a zone and location, validates the address and fulfillment method, then rechecks the SKU identity, eligibility, stock, price and quantities. A demo quote expires after five minutes and is checked again on order draft creation. Replaying a quote ID returns the same draft. Drafting a demo order does not reserve stock. A real provider must reserve and release stock atomically and store idempotency keys durably.

Prepared products may be stocked, standard prepared or scheduled. Practitioner-authorized formulations require a matching authorization, approved partner and provider quote before fulfillment. The prototype blocks the reserved category and reserves these actions for backend implementation.

The sample PINs are 500001 for serviceable, 110001 for unserviceable, any other valid PIN for unknown, and malformed input for invalid. These states are fixtures.

## Phase D verification

Edge walkthroughs at 390 and 1440 pixels exercised catalog creation, adding a second variant, stocking a pack, the resulting consumer listing, exact ingredient mapping, invalid/unknown/serviceable/unserviceable PINs, checkout review, local draft creation, cancellation and stock removal. Product controls disabled ordering for the restricted preparation. The existing browser suite passed 112 route and viewport checks. The unit suite covers mappings, restrictions, stock and stale-price validation, idempotent demo drafts, blocked payment and order transitions. The production bundle was scanned for development marketplace and Operations Console content.
