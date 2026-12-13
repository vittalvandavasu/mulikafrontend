# Netlify stakeholder preview

The feature branch uses netlify.toml. Netlify publishes dist. The production context runs build:frontend. Deploy Previews and branch deploys run build:staging. Hash routes and the bundled search corpus work on static hosting. Published research uses the existing Europe PMC integration.

Public staging includes the consumer demo only. Keep VITE_MULIKA_PROTECTED_STAGING unset by default. This build flag includes internal JavaScript modules and does not enforce access control.

To include both consoles, enable Netlify team login for previews or use a separate protected staging project. Verify a signed-out request to HTML and a direct JavaScript asset is denied before enabling VITE_MULIKA_PROTECTED_STAGING=true. Scope that variable to the protected preview context or project, then redeploy. Never set it globally or use frontend route checks as a substitute for host protection. Confirm signed-out requests remain blocked after deployment.

If no preview appears, open the Netlify project, go to Project configuration > Developer settings > Continuous deployment > Branches and deploy contexts, enable Deploy Previews, then trigger a deploy from the pull request. Verify main remains the production branch. Do not publish a preview as production.
