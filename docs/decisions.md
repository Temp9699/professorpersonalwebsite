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

**ADR-015 · Content model v2 follows the Figma** — The PNG export of the approved Figma
(supplied 2026-12-14) shows a CV-style site (sidebar "Contents", 11 sections, activity detail
pages, a "Payload CMS handoff" note) and no blog, projects or achievements pages; the v1 model
from the setup guide did not match (professor answers 5–7: follow Figma) → rewrite
`docs/content-model.md`: collections `sections`, `entries`, `publications`, `activities`,
`media`, `users`; globals `profile`, `home-page`, `page-texts`, `gallery`, `hopefullyhope`,
`site-settings`. Template Posts/Pages/Categories/Search/Forms/Redirects are removed. No
publication detail pages (none in Figma) → no Google Scholar `citation_*` tags. "Literature"
becomes **Creative Projects** with sub-pages **Literature** and **Curating** (professor's
final feedback); Creative Projects overview and Curating are not in the Figma and reuse the
same components. Design reference = `design/frames/` crops of the export (amends ADR-013:
the REST snapshot / T-029 token is no longer needed).

**ADR-016 · Calendar switch and fallback badges** — The Figma shows Buddhist-Era years in the
Thai view, but the professor answered Gregorian → store Gregorian years; display follows a
`site-settings.thaiCalendar` switch (default Gregorian) so she can change it herself. The
handoff note says works stay in their source language in the Thai view → no language badges
on list items; the "available in Thai/English only" note appears only on activity detail pages
whose body is fallback content (narrows ADR-012). Navigation, page titles and section headings
default to English in both locales (handoff note) but stay editable localized fields; UI
labels like "Contents" and "Back to Home" are English in `th.json` too, per the design.

**ADR-017 · Seed real CV content; private details stay out of git** — The professor wants a
working site to review locally, and her academic record (publications, degrees, positions,
awards, talks) is already public → T-006 seeds the real content from the CV (Thai and English
where the CV or Figma provides it) through an idempotent script. Contact emails and the
portrait photo are NOT committed (public repo): the seed reads them from the gitignored
`content-import/private.json` if present (developer fills it locally), otherwise uses
placeholders the professor replaces in the admin. Supersedes the "data file out of git" part
of ADR-014.

**ADR-018 · Scaffold verified (T-000)** — Versions: Next.js 16.4.6 (Turbopack), Payload 3.96.0
(+ all `@payloadcms/*` 3.96.0), React / React DOM 19.2.9, Node v26.15.0 locally, Postgres 16
(Docker, host port 5433). `tsc --noEmit`, `generate:types`, `test:int` (1 test), `build` and
`dev` (`/` and `/admin` return 200) all work. Lint had 3 errors only in helper scripts
(`.claude/tmp/*.cjs`, `scripts/figma/crop-export.cjs`: `require()` imports) → these are now
ignored in `eslint.config.mjs`; `tsconfig.tsbuildinfo` added to `.gitignore`. Remaining lint
output is warnings only (unused vars in template files/migration/e2e stubs).
**Request interceptor: Next.js 16 renamed `middleware.ts` to `proxy.ts`** (named export
`proxy`, Node.js runtime only, no edge; `middleware.ts` is deprecated but still works for the
edge runtime). The repo has neither file yet → T-001 must create `src/proxy.ts` (not
`src/middleware.ts`) for the next-intl locale redirect. `npm run dev` refuses to start a
second dev server for the same directory, so stop an existing one before starting another.

**ADR-019 · Per-locale publishing with "publish specific locale" (T-001)** — Professor answer 3 needs each
language published separately (ADR-012). Payload 3.96 offers two mechanisms, both tested against the
installed code: (a) experimental `localizeStatus` (status per language) and (b) the stable
`publishSpecificLocale` publish option. With (a), the standard `_status = published` read access is
evaluated per language, so a Thai-only document disappears from `/en` (breaks fallback); widening access to
"published in any language" exposes the unpublished language's draft text, because the live row keeps the
text saved when the document was created. With (b), publishing Thai copies only the Thai draft into the live
document: `/en` shows the Thai text through `fallbackLocale`, the English draft never leaks, and publishing one
language does not publish the other language's pending draft (`tests/int/perLocalePublishing.int.spec.ts`)
→ use (b): `localization.defaultLocalePublishOption: 'active'` so the main admin button is "Publish in
<current language>" ("Publish all locales" in its menu); do NOT enable `experimental.localizeStatus` →
the document status is shared (no per-language "published" badge, no "unpublish English only"; unpublish
hides both); shared fields go live with whichever language is published. Revisit when `localizeStatus` is
stable (Payload v4) — Payload ships a `localizeStatus` data migration, so switching later is possible.

**ADR-020 · next-intl routing and i18n helpers (T-001)** — Developer approved `next-intl` (installed
4.17.2, pinned; its own dependencies come with it) and deleting the template's public routes (`posts`,
`search`, `[slug]`, home) instead of porting them; all other template code stays for T-002 → all public
routes live under `src/app/(frontend)/[locale]/` with `localePrefix: 'always'`; `src/proxy.ts` runs the
next-intl middleware (cookie `NEXT_LOCALE` → `Accept-Language` → `th`); its matcher skips whole segments
`admin|api|next|_next|_vercel|media` and any path with a dot. Helpers in `src/i18n/` (usage table in
`docs/i18n.md`): `resolveLocale`, `localizedQuery` (sets `overrideAccess: draft`, because the Local API
bypasses access control by default and would return never-published drafts), `Link`/navigation,
`formatDate`/`formatYear` (Bangkok time zone; calendar only affects Thai), `localizePath`,
`generatePreviewPath({ locale, path })` (replaces the template helper; Pages/Posts updated to compile),
`revalidateLocalized(path, type)` (paths, not tags: data comes from the Local API, not `fetch`). Admin UI
languages come from `payload/i18n/{th,en}` (no extra package); Thai is the admin fallback language.
`LivePreviewListener` is mounted in the locale layout whenever draft mode is on → pages never wire live
preview themselves; `generateStaticParams` in the layout pre-renders both locales.
Known issue: a 404 from `notFound()` returns status 404 and the localized not-found UI renders in the
browser, but Next 16.4 serves the server HTML as its error shell (`<html id="__next_error__">`, no `lang`).
The same happens with the template's layout structure, so it is not caused by the locale layout → T-013
(localized 404) must investigate (e.g. `global-not-found.tsx`).

**ADR-021 · Integration tests use their own Postgres schema; dev DB reset for localization (T-001)** —
The per-locale test needs a localized, drafts-enabled collection that does not exist until T-003, and
must not disturb the dev tables → `tests/int/fixtures/perLocaleConfig.ts` builds a Payload config with the
REAL `localization`/`i18n` objects and a fixture collection in schema `i18n_test` (created by dev push; the
test deletes its documents). Enabling localization adds version columns that make Drizzle ask an
interactive "create or rename column?" question → the local DB was reset (`DROP SCHEMA public CASCADE`,
ADR-009; no data worth keeping). A `next dev` started before this change may be stuck on that prompt and
must be restarted.

**ADR-022 · Template cleanup (T-002)** — The v2 content model (ADR-015) needs none of the template's
Posts/Pages/Categories, layout blocks, heros, Header/Footer globals, search, form builder, redirects or
nested docs → all removed, with their frontend components, utilities, seed endpoint + demo images and
sitemap routes; the unused packages (`@payloadcms/plugin-form-builder`, `-nested-docs`, `-redirects`,
`-search`, `@radix-ui/react-checkbox|label|select`, `prism-react-renderer`, `react-hook-form`,
`@types/escape-html`) were uninstalled (lockfile: deletions only). Kept: Media, Users, the SEO plugin
(only for the "generate" buttons; SEO fields are added by hand to activities), `LivePreviewListener`,
`RichText` (no blocks), `Media` component, `cn`, `ui/button` (base for T-007), the theme provider (T-007
decides on dark mode) and the admin bar, which now shows only the admin link, user and "Exit preview
mode" (no per-document edit link: pages are built from many documents). Rich text links are external
URLs only (`LinkFeature({ enabledCollections: [] })`): an internal document has no locale-free URL. The
template IE redirect (`redirects.ts`) is gone; `next-sitemap` was removed in T-020 (Next `app/sitemap.ts` + `app/robots.ts` instead). The
template migration stays until T-023 (ADR-009).

**ADR-023 · Schema v2 implementation choices (T-003)** — Implementing content-model v2 raised details the
model left open → (1) collections/globals without drafts (`sections`, `media`, `site-settings`) are read by
`anyone`, because `authenticatedOrPublished` filters on `_status`, which they do not have; (2) revalidation
skips never-published drafts — Payload's admin creates the first draft of an autosave collection *while
rendering* the create page, where `revalidatePath` throws (verified: blank create page on the agent server);
drafts saved over a published document still revalidate (cheap, path-based); (3) the `lang` attribute of CMS
text is detected from the script (`textLang`: Thai characters → `th`) instead of tracking which fields used
the fallback: one query instead of two, and it is also right when the professor types an English heading into
the Thai field, which the handoff note asks for; the activity "available in … only" note uses the same check;
(4) activity slugs come from the English title, Thai edits never change them, Thai-only drafts get
`activity-YYYY-MM-DD`; (5) the activity `section` default uses an async `defaultValue` (Payload awaits it,
`payload/dist/fields/getDefaultValue.js`, but types it as sync → one cast); (6) data helpers in
`src/utilities/get*.ts` are the only way pages read content (usage: `docs/i18n.md`); (7) integration tests use
the real config in Postgres schema `cms_test` (env `PAYLOAD_DB_SCHEMA`, set only by `vitest.config.mts`),
dropped by `tests/int/globalSetup.ts` before each run so Drizzle never prompts, files run one at a time;
(8) the admin dashboard shows a short bilingual welcome (`src/components/AdminWelcome`) linking to the main
content types → consequences: the seed (T-006) must pass `locale` on every write (default `th`; required
localized fields empty in Thai fail) and `context: { disableRevalidate: true }`.

**ADR-024 · Seed implementation (T-006)** — `npm run seed` runs `scripts/seed.ts` with `tsx` (not `payload run`, which
swallows `--reset` and exits before async work finishes); logic in `src/seed/` (`content.ts` data, `index.ts` engine) and
is also called by `tests/int/seed.int.spec.ts`. Documents are matched by stable keys (section: page + English title;
entry: section + title in its source language; publication: title; activity: slug) and published in both locales.
Works with one title language (publications, Thai-only titles) fill only that locale and fall back (ADR-016). One
exception forced by the schema: a required localized `title` also blocks writing other-language text (e.g. `details`)
in a locale where the title is empty, so entries/activities with a single-language title and other-language details also
store the same title in the other locale (same text the fallback would show). Consequence for the admin: publishing an
English-only entry from the Thai tab needs a Thai title — copy the English one (as the field help text already says).
The portrait is reused through the Profile's current portrait (an on-disk name clash would otherwise create a copy per
run). Extra CV items were added to the fixed section list rather than inventing new sections: advisory roles and committee
work live under Consultancy → "Consultancy", older research projects under Research → "Selected Projects".


**ADR-025 · Title in one language, media-in-use guard, ghost drafts (T-031)** — (1) `required: true` on a localized
field also blocks saving in a locale where it is empty, so an English-only item could not be published from the Thai
tab. `title` of entries/publications/activities/sections and publication `authors` now use `validateInAnyLocale`: it
passes when the incoming value, or the other language already stored (`findByID` with `locale: 'all'`, `draft: true`), has
text. `localized` is unchanged; the NOT NULL constraint was dropped by Payload's push without a prompt. Admin lists use a
custom `AdminTitleCell` because Payload's list view hard-codes `fallbackLocale: false` (it would show `<No Title>`).
The ADR-024 seed workaround (storing the same title in both locales) can now be dropped, but seed data was not touched in
this task. Other required localized fields (Profile `name`, Media `alt`) still need both languages — decide separately.
(2) Media `beforeDelete` (`src/hooks/mediaInUse.ts`) blocks deleting a file referenced by any upload field (explicit
list `MEDIA_REFERENCE_SOURCES`; add new upload fields there). Published and draft versions are checked; rich text has no
upload feature. The seed reset passes `context.skipMediaInUseCheck`. (3) "Create new" with autosave creates a draft
immediately and Payload has no option to prevent it; lists hide never-published documents without a title in either
language via `baseListFilter` (`hideUntitledDrafts`) instead of deleting data. (4) The sidebar is ordered by a thin
`AdminNav` that re-sorts Payload's own groups (Payload lists collection groups before global-only groups). (5) Payload's
Thai "locale" wording and the publish buttons are overridden through `i18n.translations`.

**ADR-025 addendum (T-031 fix round)** — (a) The media-in-use check counts the published pass only for documents whose
`_status` is `published` (a never-published document's main row is stale, its draft lives in the versions table); the
latest draft is always checked. (b) Media `alt` also needs text in one language only (`validateInAnyLocale`). Profile
`name` stays required in both. (c) `context.skipMediaInUseCheck` is set only by server code (seed): Payload builds the
REST request with `context: {}` and ignores a `context` query parameter (verified: a REST delete with the parameter is still
blocked). (d) Sections have no drafts, so they have no `baseListFilter`. (e) Known Payload behaviour, not changed:
publishing one language writes a "snapshot" version with `_status: draft` and `publishedLocale`, so the admin list shows
"Draft (has a published version)" / "Changed" for an item published per language (also in the other language's list),
while the document's API `_status` and the public site are published.

**ADR-026 · Individual detail pages for publications and creative entries** — The professor requested
individual pages for every Academic Publication, Literature entry and Curating entry. Use stable numeric IDs in
paths (`/publications/[id]`, `/creative-projects/literature/[id]`,
`/creative-projects/curating/[id]`), validate the entry's section page before rendering, and generate static
params for published records. These pages currently show the title and "Content coming soon"; their
`generateMetadata` still uses the CMS title/details. Selected Work points to these detail paths for publications,
Selected Projects, Literature and Curating; entries on pages without detail routes keep their list anchors.

**ADR-027 · List entries, fixed page editors and one-way fallback** — The revised feedback replaces ADR-026. Entries use an optional external title link and a separate download. Preserve old slugs, IDs and detail fields for compatibility, and redirect bookmarks to published list rows. Contacts are an Entries shortcut to About’s ordered rows, sharing its publication and version history. Retain Home as a global and add one document per other page. Transfer published and pending locale values transactionally, keeping source history intact. Appearance publishes across languages. Thai pages permit English, while English pages disable Thai fallback. See [admin ownership](admin-ownership.md) and [release gates](admin-release.md).

**ADR-028 · Appearance sample and numeric size controls** — Use a protected sample page for the Appearance preview and group the five text roles by color, font and size. Store the existing responsive scale to preserve editor values and public typography on both languages and different viewport widths. Display the corresponding desktop reference size in pixels. Fonts use the existing bundled families and safe fallbacks. Home Selected Work links to list anchors while the entry's external link remains on its destination page. The shared affiliation and legacy Gallery photo array remain stored so hiding their controls preserves existing content.
