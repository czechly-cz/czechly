# Czechly EDU — architecture and delivery plan

## Confirmed product decisions
- Identity: one shared account system with the main Czechly website. Supabase Auth remains the identity provider; no parallel EDU passwords/accounts.
- Product: paid digital publishing/library, not language courses.
- Commerce: sell individual books and discounted bundles. Support online card payments and bank transfers.
- Entitlement: a successful purchase grants permanent access to the purchased publication(s) in the user's online library. No expiry and no PDF-download product promise.
- Guest access: public catalogue and previews only. Full books and audio require a valid access grant.
- Administration: staff can create and manage publications, editions/assets, products/bundles, prices, orders, manual grants/revocations, and audit history.
- Roles: reuse the existing `public.czechly_roles` table (`admin` / `editor`); never trust role claims supplied by the browser.

## Deployment constraints discovered
- Vercel currently serves the static directory `apps/web/public` (see `vercel.json`). Do not assume Next.js API routes are deployed by the current production configuration.
- Public UI belongs under `apps/web/public/edu/`. Full PDFs/audio must never be committed to the public repository or static output.
- Supabase Auth is the existing identity source. The existing public storage bucket `czechly-pdf` must not be repurposed or bulk-migrated without an inventory and explicit approval.

## Security model
1. Keep all full book/audio objects in the private `czechly-edu-private` bucket.
2. Keep publication metadata, products, bundles, orders, order items, grants and audit events in dedicated `edu_*` tables with RLS enabled.
3. Public users can read only published catalogue metadata and preview assets' metadata. Authenticated readers can read their own orders and permanent grants.
4. Only admin/editor roles can manage catalogue records and upload private objects. Readers cannot insert or alter orders, payments, grants or audit events directly.
5. A trusted Supabase Edge Function (or another explicitly deployed server) must verify Supabase JWTs, calculate prices from server-side catalogue data, create orders, verify payment-provider webhook signatures, and fulfil purchases transactionally.
6. Only after verifying the payment can the trusted backend create grants. A bundle purchase expands to grants for every publication in the bundle. Grants have no expiry; revocation is explicit and audited.
7. The trusted backend checks both identity and active grant before creating a short-lived signed URL for a private object. Never expose the service-role key in the browser.
8. Card payment provider and bank-transfer reconciliation are integration tasks; do not mark an order paid based on a client redirect or client-supplied status.
9. Never expose full asset storage paths or URLs as a substitute for authorization. Storage stays private; direct Storage policies are staff-only, with readers served through the trusted signed-URL function.

## Migration draft
`supabase/migrations/20261230_edu_commerce_access.sql` is a review draft only. It creates the catalogue/commerce/grant schema, enables RLS, and creates a private Storage bucket. It does not move existing files, create users, mark orders paid, or deploy an Edge Function. Review it against the live Supabase project and test it on a staging database before applying it to production.

## Delivery sequence
- [x] Create the initial public catalogue page.
- [x] Record the updated commercial and permanent-access requirements.
- [x] Draft isolated EDU tables, RLS policies and private Storage bucket.
- [ ] Review and test the SQL against the actual Supabase schema on staging.
- [ ] Implement trusted Edge Functions for checkout, bank-transfer confirmation, card webhooks, entitlement fulfilment and signed file access.
- [ ] Implement catalogue administration, order management, bundle editing and audit UI.
- [ ] Implement the online reader (page navigation, search, bookmarks, notes, highlights, audio and responsive layouts).
- [ ] Add customer library, order history and permanent access indicators.
- [ ] Configure the selected card-payment provider and bank-transfer workflow.
- [ ] Test guest, reader, editor and administrator permissions, payment retries/refunds, bundle fulfilment and original-site regression.
- [ ] Review and approve production deployment separately.

## Open technical decisions
- Select and configure the card-payment provider and webhook endpoint.
- Define bank account/variable-symbol instructions and the manual or automated reconciliation process.
- Confirm the deployed Supabase project, existing role assignments and Storage configuration before applying the migration.
- Confirm whether the production deployment will remain static-only or add a separately deployed trusted backend (recommended: Supabase Edge Functions).
