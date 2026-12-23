# Backlog

## Admin redesign follow-up · ADR-027

- ADR-028 implements the latest Home, Gallery, dashboard and Appearance feedback. The protected sample page and font selections are ready for owner inspection. Rehearse the additive Appearance fields in the approved deployment migration.

- Implemented locally on codex/admin-redesign. See [verification](admin-verification.md) for coverage and remaining inspection.
- Pending owner review of publication, contact, About and Appearance workflows. T-026 includes the bilingual guide and new admin labels.
- T-023 remains gated on migration history and owner approval. Before launch rehearse database and file rollback, connect protected storage and recovery email, and check the [release gates](admin-release.md).
- Retire earlier plans for standalone entry pages. Keep old links working through redirects.

Status: `todo` | `in-progress` | `blocked` | `done` | `deferred`
model: `opus` → architect · `sonnet` → implementer · `haiku` → cheap chores
ui: `none` | `component` | `page-complete` (page-complete triggers design review)
owner: `agent` (default) | `human`

> **v2 (2026-12-14)** — rewritten after the Figma export arrived (ADR-015). Goal of this round: a fully working
> site on **localhost** with real CV content, rigorously tested. Deployment (T-023/T-024) is deferred by the
> developer. The main session orchestrates (it is the developer's representative — merges after QA pass).
> Progress log: `docs/progress.md`.

---

## Phase 0 — Foundation

### T-000 · Verify scaffold and commands
- status: done (2026-12-14) · depends: — · model: sonnet · ui: none
- acceptance:
  - [ ] `npm run dev`, `build`, `lint`, `npx tsc --noEmit`, `generate:types`, `test:int` work (record failures that are template bugs)
  - [ ] CLAUDE.md "Commands" verified; Next.js/Payload versions recorded in decisions.md
  - [ ] Note whether the request interceptor is `middleware.ts` or `proxy.ts` in Next 16.4 (read `node_modules/next/dist/docs/`)
  - [ ] Runs on Node 26; local Postgres via `docker compose up -d postgres` documented

### T-028 · Dependency security bumps + Node alignment
- status: done (2026-12-14) — audit: 10 left (Payload/Lexical/drizzle upstream + @tailwindcss/typography) · depends: T-000 · model: sonnet · ui: none
- note: package.json change approved by the developer (2026-12-14)
- acceptance:
  - [ ] `sharp` → 0.35.6, `vitest` → 4.1.12 (+ matching `@vitest/*`), lockfile updated with npm
  - [ ] `engines.node` → `26.x`; Dockerfile and docker-compose images → Node 26 (ADR-010)
  - [ ] `npm audit` re-run; remaining issues listed (expected: upstream Payload/Lexical/drizzle chains only)
  - [ ] Build, typecheck, lint and tests still pass

### T-029 · Figma reference
- status: done (2026-12-14) — PNG export supplied by the developer; frames cropped into `design/frames/` (ADR-015). Token snapshot no longer needed.

## Phase 1 — CMS backend

### T-001 · i18n foundation
- status: done · depends: T-000 · model: opus · ui: none
- acceptance:
  - [x] Payload localization (`th` default, `en`) + admin i18n (en, th)
  - [x] Routes under `src/app/(frontend)/[locale]/`; `/` redirects (cookie → Accept-Language → `th`); matcher excludes admin/api/next/_next/media/files
  - [x] next-intl messages (`en.json`, `th.json`) + `npm run i18n:check` script (key parity)
  - [x] Helpers: `revalidateLocalized`, `formatDate`/`formatYear` (Gregorian default, Buddhist-Era option — ADR-016), locale-aware `Link`, query helper that always passes `locale` + opposite `fallbackLocale` + `draft`
  - [x] Language switcher keeps the current path; `<html lang>` correct
  - [x] **Per-locale publishing** verified in Payload 3.96 (ADR-012) — working config or documented options
  - [x] Live preview URL includes the locale
  - [x] Unit tests for helpers; (verify) items in i18n.md resolved; "Helper usage" section filled in

### T-002 · Template cleanup
- status: done · depends: T-001 · model: sonnet · ui: none
- acceptance:
  - [x] Removed: Posts, Pages (layout builder), Categories, search plugin + page, form builder, redirects, nested docs, heros, blocks, template seed endpoint, sitemap routes for removed collections, template demo images
  - [x] Kept: Media, Users, SEO plugin (for activities), live preview plumbing, admin bar if still useful
  - [x] Build, typecheck, lint pass; no dead imports; admin loads

### T-003 · Schema v2 + live preview + revalidation
- status: done · depends: T-002 · model: opus · ui: none
- acceptance:
  - [x] All collections/globals exactly as `docs/content-model.md` v2, incl. `localized` flags, validation (DOI, years), bilingual labels + plain-language descriptions, admin groups, useAsTitle, defaultColumns
  - [x] Drafts + autosave + versions where specified; access: read = authenticatedOrPublished (globals: published), writes = authenticated
  - [x] Live preview for every collection/global with locale-prefixed URLs (table in content-model.md)
  - [x] `afterChange` + `afterDelete` revalidation for both locales (table in content-model.md)
  - [x] Typed data-access helpers in `src/utilities/` (e.g. `getSectionsWithItems(pageKey, locale, draft)`, `getRecentActivities`, `getGlobal`)
  - [x] Types generated; no migrations created (ADR-009); integration tests for access rules + per-locale publish

### T-006 · Seed real CV content
- status: done (merged 2026-12-14) · depends: T-003 · model: sonnet · ui: none
- acceptance:
  - [x] `npm run seed` (idempotent; safe to re-run; `--reset` option) creates an admin user from env or prints instructions
  - [x] Real content from the CV / Figma: profile, page texts, all sections, entries, 15+ publications, activities (3 in Figma + more from the CV), awards, literature, home selected work (3 items in Figma order)
  - [x] Thai + English values where the CV/Figma provides them; English-only works stay English (fallback); AI-written Thai listed for review
  - [x] Private details (emails, portrait) only from gitignored `content-import/private.json` (ADR-017); placeholders otherwise
  - [x] Documented in CLAUDE.md commands

## Phase 2 — Design system & shell

### T-007 · Design tokens, fonts, layout shell
- status: done · depends: T-001 · model: sonnet · ui: page-complete
- acceptance:
  - [ ] Tokens from `docs/design-tokens.md` as CSS variables + Tailwind v4 `@theme`; fonts via next/font (Tinos, Noto Sans, Noto Sans Thai); `:lang(th)` overrides
  - [ ] Shell: sticky sidebar (≥1024) with name + "Contents" + nav (Creative Projects with sub-items) and active state; top bar with affiliation + TH/EN pills; footer; mobile "☰ Contents" drawer (focus trap, Esc, overlay, body scroll lock)
  - [ ] Base components: PageHeader (title + intro), SectionHeading, ItemList/ListItem (date · title · meta · arrow), Button, BackLink, EmptyState, Portrait
  - [ ] Keyboard accessible; visible focus; both locales; matches frames at 375 / 768 / 1440

## Phase 3 — Pages (each: ui: page-complete, model: sonnet)

### T-010 · Home page — depends: T-007, T-006
- status: done (merged 2026-12-14)
- acceptance: hero (honorific, name, tagline, About Me button, portrait), Selected Work (ordered, label override, anchors/detail links), Recent Activity (N newest by publishedAt); matches `desktop-th-home`, `desktop-en-home`, mobile frames

### T-011 · About + CV section pages — depends: T-007, T-006
- status: done (merged 2026-12-14)
- acceptance: About (name, role line, portrait, Biography, Contact); one generic SectionPage used by Education, Academic Experience, Research & Projects, Consultancy & Public Lectures, Academic Publications, Awards & Honors; anchors `#item-{kind}-{id}` (kind = entry|publication|activity); external links open in a new tab with rel; empty states

### T-012 · Creative Projects, Literature, Curating — depends: T-011
- status: done (merged 2026-12-14)
- acceptance: `/creative-projects` overview (intro + Literature and Curating previews with "View all" links), `/creative-projects/literature` (matches `desktop-th-literature`), `/creative-projects/curating` (same layout, empty state); Creative Projects is the only sidebar item, with no Literature/Curating sub-items

### T-013 · Activity detail, Gallery, HopefullyHope, 404 — depends: T-011
- status: done (merged 2026-12-14)
- acceptance: `/activities/[slug]` (date, title, subtitle, rich text body, images, Back to Consultancy & Public Lectures, fallback note — ADR-016, `generateStaticParams` for both locales, 404 for unknown/draft); Gallery grid with captions/credits + lightbox-free accessible layout + empty state; HopefullyHope rich text + empty state; localized 404

### T-031 · Admin polish (QA follow-ups) — depends: T-013
- status: done (merged 2026-12-14) · model: sonnet · ui: none
- acceptance: an item can be saved/published in one language without typing a title in the other (title required in at least one locale — custom validate, no `localized` change); friendly bilingual message for an invalid year range; admin nav groups ordered as in content-model.md; media in use cannot be deleted silently (warn or block); opening "Create new" and leaving does not leave empty drafts visible as clutter; clearer labels/descriptions for "Publish in ไทย" vs "Publish all locales"; no duplicate required-field messages; `dateText` years follow the Thai-calendar setting in the Thai view

## Phase 4 — Quality

### T-020 · SEO & metadata
- status: done (merged 2026-12-14) · depends: T-010–T-013 · model: sonnet · ui: none
- acceptance: per-page metadata from CMS, `alternates.languages` (th, en, x-default → `/`), canonical, OG per locale (th_TH/en_US), sitemap (both locales), robots
- progress: `src/utilities/seo.ts` (alternates, OG/Twitter builder, image pick) used by Home, text pages, activity detail; `app/sitemap.ts` + `app/robots.ts` replace `next-sitemap` (removed with its config, postbuild script and template OG image); sitemap refreshed by the activity hooks (`revalidatePath("/sitemap.xml")`).

### T-021 · Accessibility & performance pass
- status: todo · depends: T-020 · model: sonnet · ui: none
- acceptance: WCAG AA (contrast, landmarks, skip link, focus order, lang attributes), Lighthouse ≥ 90 on Home/About/Publications (TH + EN, production build)

### T-022 · E2E tests — public site + admin flows
- status: todo · depends: T-013 · model: sonnet · ui: none
- acceptance: Playwright specs for: locale redirect + switcher, every page renders in TH/EN, mobile drawer, activity detail; admin create (TH + EN) → live preview → draft hidden → publish → edit → delete; Thai-only publish; Selected Work ordering; calendar switch

### T-030 · Final verification & handover notes
- status: todo · depends: T-020–T-022 · model: sonnet · ui: none
- acceptance: clean DB → `npm run seed` → `npm run build && npm start` → full QA + design review pass; `docs/local-setup.md` (how to run and check locally); bilingual professor admin guide draft (`docs/admin-guide.md`, Thai flagged for review)

## Phase 5 — Production & handover (deferred by the developer, 2026-12-14)

### T-023 · Production config — status: deferred
- Vercel setup per ADR-011 (Blob storage, Resend email, Neon), baseline migration reset per ADR-009, `.env.example` complete

### T-024 · Accounts and deploy (professor's accounts) — status: deferred · owner: human

### T-026 · Real content review + Thai review — status: todo · owner: human
- acceptance: professor reviews seeded content; fluent Thai review of all AI-written Thai UI/help text

### T-027 · Handover video + account transfer — status: deferred · owner: human
