# Mulika Phase E.5 review

## Findings and decisions

The independent audit findings, implementation files, acceptance checks and deferrals are mapped in [the remediation register](AUDIT_REMEDIATION_REGISTER.md). The source tier and collation state describe what the archive attests. Contemporary safety and preparation eligibility have separate review gates. Unknown answers retain search, glossary and archive paths. Source scans and transcriptions remain reachable for scholarly use.

The standalone Express server and bundled Netlify search use the same retrieval and evidence rules. Direct matching uses indexed identities, historical topics and preparation types. Questions outside that vocabulary may abstain even when a reader could infer a connection. Research retrieval remains an opt-in, separate Europe PMC lookup. Study-type labels require publication metadata, and population is stated as unknown when absent.

Preparations are browsable as free historical records. Reviewed clinical content, purchase eligibility and practitioner services depend on the approvals in [the editorial workflow](CONTENT_REVIEW_WORKFLOW.md) and the services in [the backend contracts](BACKEND_INTEGRATION_CONTRACTS.md). Historical safety labels confer no contemporary clearance. Community write requests currently return 403, and public builds exclude the internal console code. Public staging retains labeled commerce and appointment simulations.

## Build and asset measurements

Vite reports decimal kB for entry chunks. The baseline is the pre-remediation feature branch build. Asset comparisons use on-disk bytes. Original botanical files remain available for archival use.

| Measurement | Before | After |
|---|---:|---:|
| Production entry JS | 1,296.36 kB | 1,201.26 kB |
| Production entry JS, gzip | 374.05 kB | 353.09 kB |
| Phase E.5 staging entry JS | — | 1,202.21 kB (353.42 kB gzip) |
| Homepage image | 2,350,202 B | 45,560 B (640w) or 126,660 B (1280w) |
| Ginger specimen | 2,268,781 B | 116,072 B |
| Musta specimen | 1,705,535 B | 102,350 B |
| Ten specimen files combined | 5,875,266 B | 1,132,642 B |

The entry chunk still exceeds Vite’s 500 kB advisory threshold. The initial payload includes the corpus for static fallback. These are artifact sizes. No field Core Web Vitals or repeatable cross-device performance results were collected.

## Validation

- TypeScript, all ten test scripts and both builds passed. Browser regressions cover search and follow-ups, record and reader deep links, saving, route continuity, dialogs, and responsive widths. The standalone Express check confirms search parity and four rejected anonymous write routes. Artifact scans confirm the staging/production boundary.
- The independent audit screenshots provide the before views. The delivery includes matching viewport captures from the updated experience.
- Accessibility checks use the rendered desktop and mobile application. Scope includes focus visibility, dialog focus and Escape, accessible search status, named controls, home heading count, reduced-motion preference and horizontal overflow. A screen-reader session and comprehensive contrast or WCAG 2.2 audit remain outstanding.

## Launch gates

- Assign real editorial and clinical reviewers for a small ingredient pilot. Record identity, audience, safety rationale, citations, approvals and review dates before enabling consumer preparation.
- Provision identity and role enforcement plus durable moderated storage before reopening community contributions or remotely exposing administration.
- Verify actual practitioners, credentials, consent, record handling and bookable availability before offering real consultation.
- Obtain real suppliers and mappings, eligibility decisions and inventory, serviceability, prices and operational integrations before enabling transactions.
