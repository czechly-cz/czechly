# Moving Czechly to a new hostname
The current GitHub Pages site remains the production URL. No custom DNS has been configured yet. A registered .cz, .com or .net name normally requires a renewal fee; Cloudflare Pages offers a free hosted subdomain (subject to availability, plan terms and account eligibility), with GitHub integration. A deployment to a secondary hostname must not be announced as operational until auth is tested. No external service or paid plan has been added.

When the operator confirms the destination and obtains control of the hostname:
- Verify ownership and configure DNS or the Git integration for repository `czechly-cz/czechly`, branch `main`, static output `apps/web/public`, no build needed. Check HTTPS.
- Update the explicit cloud hostname allowlist in app.js, redirect URL in cloud.js, Supabase Site URL/redirect allowlist and appropriate Google OAuth web origin configuration. Keep existing production URL active throughout migration. PKCE verifier is origin-specific; switching hostname before callback completes breaks sign-in. Test registration, email recovery, OAuth callback and admin permission on the final host.
- Update privacy policy for any new host and provider, and review data-processing terms. Existing sessions and local progress do not transfer automatically across origins.
- Only after successful checks switch links and marketing to the new site. Do not set CNAME or change production DNS before confirming ownership.
