# Netlify stakeholder preview

The feature branch uses netlify.toml. Netlify publishes dist. The production context runs build:frontend. Deploy Previews and branch deploys run build:staging. Hash routes and the bundled search corpus work on static hosting. Published research uses the existing Europe PMC integration.

Public staging includes the consumer demo only. Keep VITE_MULIKA_PROTECTED_STAGING unset by default. This build flag includes internal JavaScript modules and does not enforce access control.

Both consoles are development-only. Public preview builds cannot include them.

If no preview appears, open the Netlify project, go to Project configuration > Developer settings > Continuous deployment > Branches and deploy contexts, enable Deploy Previews, then trigger a deploy from the pull request. Verify main remains the production branch. Do not publish a preview as production.

Phase E.5: Internal console chunks are now compiled only in Vite development. The previous protected staging build flag is retired. A separate access-controlled internal deployment would require a new release decision.

Netlify sets `VITE_MULIKA_STATIC_HOST=true` for all contexts. Static builds use bundled data immediately and make no first-party API requests for the public catalogue or search. The standard Express build and development mode leave this flag unset and keep the existing endpoints and automatic fallback.
