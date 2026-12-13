# Recipe commerce integration

Recipe ID and manuscript entry ID currently share the canonical record ID. Ingredient ID derives from that ID and the documented ingredient ordinal. These derived IDs are stable for immutable source lists. A content migration must preserve or reconcile IDs when lists change. Product and SKU are separate keys. Modern sources retain Europe PMC publication IDs.

The sandbox maps one exact recorded ginger ingredient to two demo SKUs. Commercial pack size is independent of documented quantity. Each selection is explicit. Other ingredients stay unmapped, and restricted records cannot create recipe-linked basket lines. Demo basket review has no transaction action.

Prepared formulations define ready-made, fresh standard and practitioner-authorized categories. The sandbox shows an unavailable authorization-required example. Manufacturer, batch, storage, preparation date, expiry and fulfillment remain absent until provided. The production gateway is unchanged.
