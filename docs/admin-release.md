# Admin redesign release runbook

## Local setup

Use the Node major in .nvmrc and npm ci. Copy .env.example into a private local environment. Set DATABASE_URL to a **disposable PostgreSQL database**, NEXT_PUBLIC_SERVER_URL to the actual origin, and generate independent PAYLOAD_SECRET, PREVIEW_SECRET and CRON_SECRET values. Point PAYLOAD_MEDIA_DIR to an absolute private test folder outside public. Use matching database and media snapshots. Never point tests at an editor’s database. Integration setup drops cms_test and browser tests write users and content.

1. For a clean local start use Payload development schema push on an empty disposable database. For a rehearsal restore a pre-redesign dump into a fresh database first. A dump containing CREATE SCHEMA public should be restored into a target where that schema is absent, or with that one create statement excluded from the pg_restore list. Use --exit-on-error. Check owners and permissions.
2. Only on an intended fixture database, run the ordinary seed before transferring pages. Never run reset for this procedure. A blank installation also works without seed, but the browser suite needs the bilingual fixtures, sections, selected work and portrait.
3. Run npm run transfer:pages with the new schema available. Alternatively sign in to /admin and choose **Prepare page editors from existing content** under Website Pages. This creates missing pages from legacy globals. It does not seed CV entries. Check 12 page keys plus the separate Home editor. Rerun the command and expect zero creations. Rebuild or restart after an offline transfer.
4. Compare both locales in live and draft reads with fallback disabled. Check About contact IDs, biography order, Gallery photos, project images, Home relationships and entry IDs. The transfer verifies mapped fields inside a transaction, rolls back on mismatch and skips previously created pages. Existing legacy version history stays with its source. Investigate unexpected missing or partially transferred pages from a backup before resuming edits.
5. Start with npm run dev or use the [production verification sequence](admin-verification.md). Create the first admin through Payload on a protected empty installation. Keep /admin private during setup.

## Approval and ownership

The professor retains ownership of the domain and registrar, GitHub, Vercel, Neon, Blob and Resend. Record her billing, recovery, renewal and alert contacts privately. The developer uses invitations. Before buying anything, verify current pricing, project eligibility, collaborator seats, domain renewal cost, database backup retention, media capacity and traffic limits with each provider. Obtain approval for spending, invitations, production changes and cutover. Keep main unchanged until inspection is approved.

## Staging gate

- Use a protected staging deployment with its own database, store, URL, secrets and email recipients. Scope preview deployments to isolated resources. Configure DATABASE_URL explicitly for Payload. Keep PAYLOAD_DB_SCHEMA and E2E_REUSE out of deployed environments. Set NEXT_PUBLIC_SERVER_URL to the canonical HTTPS origin before building.
- ADR-009 and T-023 still apply. The old template migration is unsuitable for a fresh release of this schema. With approval for a prelaunch replacement, generate a baseline from the final schema and rehearse it on empty PostgreSQL. For an existing site, diff against the actual deployed schema and prepare reviewed additive Payload migrations including version and locale tables. Test up and rollback against a copy. Disable development push in production.
- Configure the Payload Blob adapter and private delivery before deployment. Use separate store tokens such as BLOB_READ_WRITE_TOKEN per environment. Copy approved originals and derivatives, preserving filenames and Media IDs. Verify published and draft URLs with separate sessions, image optimization, legacy links, PDF downloads and client uploads above the server request limit. Check that direct store and static file URLs cannot bypass visibility. Avoid committing uploads.
- Configure the email adapter with a scoped RESEND_API_KEY and verified sender. Send a reset to the authorized test mailbox, use it once, and verify login and token expiry. The local console adapter is for development only. Never paste reset links into tickets.
- Run the verification checklist on staging, including an editor acceptance session. Record the commit, migration names, counts, restore timings and owner approval privately.

## Controlled release and rollback

Freeze writes. Save the previous deployment and environment configuration. Take a PostgreSQL custom-format dump and matching immutable media snapshot with a file manifest. Verify restoration to isolated targets before changing production. Apply the approved migrations once, run transfer:pages, compare both languages, then build against the migrated data and deploy. Never run seed, test setup or database push as a production build step.

Check DNS, HTTPS, canonical URLs, /th, /en, old bookmarks, /admin, preview, publish, upload, anonymous file denial and password recovery. Enable usage alerts and resume editing after acceptance. If verification fails, keep writes frozen, preserve post-cutover changes separately, restore the paired database and files to new targets, switch back to the prior deployment and environment, refresh caches and repeat smoke checks. Reconcile intervening edits with the owner before reopening. A code rollback alone leaves schema and file changes in place.
