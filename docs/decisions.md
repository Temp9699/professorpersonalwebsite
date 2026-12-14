# Decisions (ADR log)

Format: **ADR-NNN · Title** — Context → Decision → Consequences. Append only.

**ADR-001 · Payload CMS 3 + Next.js** — Professor must self-manage content with live
preview → Payload embedded in Next.js, official `website` template → one codebase; built-in
drafts, versions, live preview.

**ADR-002 · PostgreSQL** — Need a managed, backup-friendly DB → Postgres (Neon/Supabase)
→ schema changes need migrations; review all schema changes.

**ADR-003 · Agent structure** — Avoid lossy handoffs and token waste → human + main session
orchestrate; subagents: architect (opus), implementer, design-reviewer, qa-reviewer
(sonnet) → reviewers are read-only; one task at a time.

**ADR-004 · Bilingual routing** — Site is EN/TH → `/en` and `/th` prefixes always, shared
ASCII slugs, two-way fallback per query → simple language switcher; per-locale slugs not
supported.

**ADR-005 · Localization before schema** — Changing `localized` later risks data loss →
i18n foundation (T-001) precedes all collection work.

**ADR-006 · Cost control** — Pay-per-token Console credits → explicit `model:` per agent,
small tasks, `/clear` between tasks, design review only on complete pages.

**ADR-007 · Ownership** — Developer must not be needed after handover → all production
accounts in the professor's name; email adapter mandatory for password resets.

**ADR-008 · npm, not pnpm** — The repo was scaffolded with npm (`package-lock.json`,
`.npmrc` with `legacy-peer-deps`, Docker and Playwright `webServer` run npm) and pnpm is not
installed; the setup guide assumed pnpm → keep **npm** (decided by the developer, 2026-12-14).
All agent docs/settings use `npm run <script>`, `npx tsc --noEmit` and
`npm run payload -- <cmd>` → never add a pnpm/yarn lockfile; new scripts go in `package.json`
and are run with `npm run`.

**ADR-009 · Pre-launch migration policy** — An initial template migration
(`src/migrations/20261214_051313_initial`) was committed before localization, and the schema
will change a lot in T-001–T-003. There is no real data until the first production deploy
(delegated to the developer, 2026-12-14) → until then the local DB uses Payload's dev **push**
mode and tasks do **not** create migrations. In **T-023**, once, the template migration is
deleted and ONE fresh baseline migration is generated from the final schema and tested on an
empty database. After the first production deploy the rule "never edit or delete committed
migrations" applies with no exceptions → the local dev DB may need a reset when localization
is added (seed data only, nothing to keep).

**ADR-010 · Node.js 26 LTS** — Machine had Node 26, Docker image 24, guide said 22; Node 22
reaches end of life in April 2027, which is soon after handover. Node 26 has been LTS since
October 2026 and is Vercel's default runtime (delegated to the developer, 2026-12-14) → Node
**26** everywhere: `.nvmrc`, Vercel project setting. `package.json` `engines` and the Docker
image are aligned in T-028 (needs package.json change). Next upgrade before Node 26 leaves
maintenance (April 2029).

**ADR-011 · Hosting on Vercel** — The site is fully personal (no university involvement) and
the professor pays for hosting (developer, 2026-12-14) → **Vercel** for Next.js + Payload;
Postgres on **Neon** (via Vercel Marketplace, so billing stays in one account); media on
**Vercel Blob** (`@payloadcms/storage-vercel-blob`); email via **Resend**
(`@payloadcms/email-resend`) for password resets → all accounts in the professor's name
(ADR-007). Hobby (free) vs Pro plan and the adapter packages are approved at T-023/T-024.
Refines ADR-002 (Neon chosen over Supabase).

**ADR-012 · Language behaviour** — Professor answers 1–4 (2026-12-14) → default locale
**`th`** (Payload `defaultLocale`, `/` fallback redirect); Gregorian dates in both languages
(`th-TH-u-ca-gregory`); each language version of a document is **published separately** and
the language toggle switches between them; items that exist in one language only are still
listed in the other language, with a language badge and fallback content (both directions);
`x-default` hreflang → `/` → T-001 must verify Payload 3.96 per-locale publishing before
building on it.

**ADR-013 · Figma access on the free plan** — The Figma file is on the free Starter plan:
the Figma MCP server and REST API allow only about 6–20 calls per month → agents do **not**
call Figma during tasks. Instead T-029 takes ONE snapshot with the REST API (file JSON +
rendered PNG of every top-level frame, ≈2 calls) using `scripts/figma/snapshot.mjs`, stored in
`design/figma/`. Implementer and design-reviewer read that snapshot. The Figma MCP server
stays configured for occasional, explicitly approved use. Re-run the snapshot only when the
design changes.

**ADR-014 · Publication import from the CV** — The professor has about 22 publications, a
handful of awards and an education list in a Thai/English CV; there is no ORCID/BibTeX
source and few DOIs (delegated to the developer, 2026-12-14) → no BibTeX/ORCID integration;
T-025 is a one-time import script reading a structured data file prepared from the CV and
reviewed by the developer → the data file stays out of git (the repo is public and the CV has
private contact details); the professor reviews imported items in the admin.
