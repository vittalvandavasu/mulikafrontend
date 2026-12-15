# Audit remediation register

| ID | Priority and finding type | Verification and evidence | Affected files | Solution and acceptance | Status |
|---|---|---|---|---|---|
| P1-4 | High confirmed evidence defect | Citation shape and one collated hit could elevate weak matches | citationValidator, searchUnderstanding, api.ts, server.ts | All substantive query terms match record metadata, mixed collation remains inferred, both hosts use one response function | Implemented |
| P0-1 / P1-1 | Critical consumer safety and clinical dependency | Archive cards offered Make and quoted instructions without review | editorialReview, ContextActions, RecipeDetail, SearchResultsView | Archive actions only; original text remains in scholarly source views. No invented clinical approvals | UI remediated; reviewer pilot pending |
| P0-2 | Critical write access defect | Anonymous POSTs mutated in-memory state | server.ts, CommunityForum | Four routes return 403; catalogue notes read as unverified | Implemented |
| P0-3 | Critical public-artifact boundary | Caller-set build flag could include internal modules | App.tsx, verify-public-artifacts.mjs | DEV-only internal entry points; test both public modes | Implemented |
| P1-2 / P1-3 | High usability | Repeated herb titles, stock imagery, and identical CTA rows | PreparationLibrary, SearchResultsView, BotanicalHome, HerbEncyclopedia | Type and source distinguish records; visual identity has attributed specimens; no generic preparation images | Implemented |
| P1-5 | High evidence usability | Generic Journal Article labels do not identify population or design | research.ts, ResearchPanel | Recognized designs from metadata only, explicit uncertainty | Implemented |
| P1-6 / P2 | Positioning and navigation | Audit and hosted baseline show archive-only metadata, large banner and menu overlay | index.html, App.tsx, Navbar, editorial.css | Honest homepage and shorter staging banner; close menu on hash changes; clear destination names | Implemented |
| P1-7 / P1-8 | External clinical and business dependencies | No verified live provider or commercial mappings | Existing gateways | Keep unavailable states and labeled fixtures; no fictional waitlist | Deferred |
| P2 | Asset and JS size | Large originals and initial UI bundle | public/images, asset register, App.tsx | Responsive hero, smaller attributed specimen derivatives and lazy specialist views | Implemented |
| P2 | Unverified inference | Independent audit had no field performance, screen reader or competitor testing | Phase E.5 review | Report only measured builds and observed browser checks | Limited validation |
