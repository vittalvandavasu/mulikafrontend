# Operations Console

Open #ops in the Vite development app. Overview summarizes local products, inventory, orders and review notes. Catalog can create items, edit the first variant, add variants, select attributed illustrative assets, control visibility and approve the specific sample ginger mapping. Inventory supports stock edits at the fixed sample Hyderabad hub and reads optional batch metadata. Orders shows local draft lines and allows cancellation. Content review records independent pending or restricted decisions with a timestamp. It does not alter canonical evidence or promote consumer eligibility.

This prototype runs without user authentication and is excluded from production. Its local audit is for demonstration only. A real audit needs authenticated actors, immutable history and scoped server access.

| Role | Proposed scope |
| --- | --- |
| Consumer | Own basket, checkout sessions and orders |
| Content editor | Editorial drafts and citations |
| Clinical or safety reviewer | Identity, safety and eligibility decisions |
| Catalog manager | Approved catalog, variants and mappings |
| Inventory operator | Assigned locations and batches |
| Practitioner | Own credentials and authorized formulations |
| Fulfillment operator | Assigned orders and minimum delivery information |
| Customer support | Scoped order exceptions and refund requests |
| Administrator | Role grants, revocation and audit access |

The server must enforce assignment and field-level access. Commerce and fulfillment staff have no clinical-note access.
