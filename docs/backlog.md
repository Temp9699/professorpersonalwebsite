# Backlog

Status: `todo` | `in-progress` | `blocked` | `done`
model: `opus` → architect · `sonnet` → implementer · `haiku` → cheap chores
ui: `none` | `component` | `page-complete` (page-complete triggers design review)
owner: `agent` (default) | `human`

---

## Phase 0 — Foundation

### T-000 · Verify scaffold and commands
- status: todo · depends: — · model: sonnet · ui: none
- acceptance:
  - [ ] `npm run dev`, `build`, `lint`, `tsc --noEmit`, `generate:types` work
  - [ ] Test script names confirmed; CLAUDE.md "Commands" section corrected
  - [ ] Template Next.js/Payload versions recorded in decisions.md
  - [ ] Note whether middleware file is `middleware.ts` or `proxy.ts`
  - [ ] Runs on Node 26 (`.nvmrc`, ADR-010); local Postgres via `docker compose up -d postgres` documented

### T-001 · i18n foundation
- status: todo · depends: T-000 + professor answers 1–3 (✅ received 2026-12-14, see spec.md / ADR-012) · model: opus · ui: none
- acceptance:
  - [ ] Payload localization (en, th) + admin i18n (en, th)
  - [ ] Routes under `[locale]`; `/` redirects; matcher excludes admin/api/next/_next/media/files
  - [ ] next-intl messages + `npm run i18n:check` script
  - [ ] Helpers: revalidateLocalized, formatDate, locale-aware Link, query helper with fallbackLocale
  - [ ] Language switcher keeps current path; `<html lang>` correct
  - [ ] Default locale `th`; per-locale publishing verified in Payload 3.96 (or options reported) — ADR-012
  - [ ] Live preview opens the correct locale
  - [ ] (verify) items in i18n.md resolved; "Helper usage" section filled in

### T-002 · Template cleanup
- status: todo · depends: T-001, T-029 + professor answers 4–8 (✅ received; 5–7 = "follow Figma", resolved from the snapshot) · model: sonnet · ui: none
- acceptance:
  - [ ] Unused features removed per spec.md answers (e.g. search, form builder)
  - [ ] `/posts` → `/blog`; template demo content/seed removed or replaced
  - [ ] Build still passes

### T-028 · Dependency security bumps + Node alignment
- status: todo · depends: T-000 · model: haiku · ui: none
- note: package.json change approved in principle by the developer (2026-12-14); confirm the plan in /next-task
- acceptance:
  - [ ] `sharp` 0.35.4 → 0.35.6, `vitest` 4.0.18 → 4.1.12 (+ matching `@vitest/*`), lockfile updated with npm
  - [ ] `engines.node` → `26.x`; Dockerfile and docker-compose images → Node 26 (ADR-010)
  - [ ] `npm audit` re-run; remaining issues listed (expected: upstream Payload/Lexical/drizzle chains only)
  - [ ] Build, typecheck, lint and tests still pass

### T-029 · Figma snapshot (free plan — ADR-013)
- status: todo · depends: — · owner: human (token) + agent (run) · model: haiku · ui: none
- acceptance:
  - [ ] Human creates a Figma personal access token (read-only file content) and sets `FIGMA_TOKEN` in the shell — never committed
  - [ ] `node scripts/figma/snapshot.mjs` run once; `design/figma/index.md`, frame PNGs and token summary created
  - [ ] Frame table in `docs/spec.md` filled in; pages/features found in Figma listed for answers 5–7
  - [ ] Fallback if the API is blocked: human exports every frame as PNG (1x) into `design/figma/frames/`

## Phase 1 — Content model & admin

### T-003 · Collections and globals schema
- status: todo · depends: T-002 · model: opus · ui: none
- acceptance:
  - [ ] All collections/globals match content-model.md, incl. `localized` flags
  - [ ] categories → topics; Posts adapted
  - [ ] Drafts/autosave/versions, access control, bilingual labels/descriptions
  - [ ] CV-derived proposals in content-model.md reviewed against Figma; outcome logged
  - [ ] Types generated; no migrations created (ADR-009 — dev push mode)

### T-004 · Live preview and revalidation for all content
- status: todo · depends: T-003 · model: sonnet · ui: none
- acceptance:
  - [ ] livePreview URL with locale for every collection/global
  - [ ] afterChange + afterDelete hooks per content-model.md table, both locales
  - [ ] Drafts never visible publicly

### T-005 · Admin UX polish
- status: todo · depends: T-003 · model: sonnet · ui: none
- acceptance:
  - [ ] Groups, useAsTitle, defaultColumns, sort orders set
  - [ ] Help text clear in EN and TH (Thai list flagged for human review)
  - [ ] Validation messages clear (DOI, alt, required)

### T-006 · Bilingual seed data
- status: todo · depends: T-003 · model: haiku · ui: none
- acceptance:
  - [ ] Seed script: realistic EN/TH samples for every collection, incl. edge cases (long titles, 20+ authors, Thai-only item, empty-section scenario)
  - [ ] Idempotent; documented in CLAUDE.md commands

## Phase 2 — Design system

### T-007 · Design tokens + fonts
- status: todo · depends: T-001, T-029 · model: sonnet · ui: component · figma: `design/figma/` snapshot
- acceptance:
  - [ ] Tokens from Figma in Tailwind config + design-tokens.md filled in
  - [ ] EN + TH fonts via next/font; `:lang(th)` overrides

### T-008 · Base components
- status: todo · depends: T-007 · model: sonnet · ui: component
- acceptance:
  - [ ] Container, SectionHeading, Button, Tag, LanguageBadge, Card variants, EmptyState
  - [ ] Focus states, both locales

### T-009 · Header, mobile menu, language switcher, footer
- status: todo · depends: T-008, T-004 · model: sonnet · ui: page-complete
- acceptance:
  - [ ] Matches Figma EN/TH; data from Header/Footer/Profile globals
  - [ ] Keyboard-accessible mobile menu; switcher keeps current page

## Phase 3 — Pages (each: ui: page-complete, model: sonnet)

### T-010 · Home page — depends: T-009, T-006
### T-011 · About page — depends: T-009
### T-012 · Publications list (sorting/filters per Figma) — depends: T-009
### T-013 · Publication detail + Scholar meta tags — depends: T-012
### T-014 · Projects list — depends: T-009
### T-015 · Project detail (incl. joined publications) — depends: T-014
### T-016 · Blog list (language badges) — depends: T-009
### T-017 · Blog post detail — depends: T-016
### T-018 · Achievements page — depends: T-009
### T-019 · Generic Pages (restricted blocks) + localized 404 — depends: T-009
- status for each: todo
- shared acceptance:
  - [ ] Matches EN + TH Figma at 375/768/1440
  - [ ] Empty state + long content handled
  - [ ] Live preview works for this page's content
  - [ ] Design review: no Blocker/Major

## Phase 4 — Quality

### T-020 · SEO
- status: todo · depends: T-010–T-019 · model: sonnet · ui: none
- acceptance: metadata, hreflang alternates, canonical, OG per locale, sitemap (both locales), robots

### T-021 · Accessibility & performance pass
- status: todo · depends: T-020 · model: sonnet · ui: none
- acceptance: WCAG AA checks, Lighthouse ≥ 90 on key pages (EN + TH)

### T-022 · E2E admin flow tests
- status: todo · depends: T-004 · model: sonnet · ui: none
- acceptance: create EN/TH → preview → draft hidden → publish → edit → delete; Thai-only publish

## Phase 5 — Production & handover

### T-023 · Production config
- status: todo · depends: T-022 · model: opus · ui: none
- acceptance:
  - [ ] Vercel setup per ADR-011: Vercel Blob storage adapter, Resend email adapter, Neon Postgres (packages need approval)
  - [ ] Baseline migration reset per ADR-009: template migration removed, ONE fresh baseline generated and tested on an empty DB
  - [ ] Env vars documented in `.env.example`

### T-024 · Accounts and deploy (professor's accounts)
- status: todo · depends: T-023 · owner: human
- acceptance: Vercel (Hobby vs Pro decided with the professor), Neon, Blob, Resend, domain under professor's name; backups on; restore tested

### T-025 · Import publications, awards and education from the CV (ADR-014)
- status: todo · depends: T-003 · model: sonnet · ui: none
- acceptance:
  - [ ] Structured data file prepared from the professor's CV, kept out of git (public repo)
  - [ ] Idempotent one-time import script; professor name variants pre-tick `isProfessor`
  - [ ] Thai/English fields filled where the CV has them; gaps listed for the professor
  - [ ] Imported items reviewed by the developer

### T-026 · Real content + Thai review
- status: todo · depends: T-024 · owner: human
- acceptance: real content entered; all Thai UI/help text reviewed by a fluent speaker

### T-027 · Handover guide + video
- status: todo · depends: T-026 · model: haiku (draft) · owner: human (final)
- acceptance: bilingual guide (add/edit/preview/publish/delete, password reset), ~10-min video, accounts + repo transferred, maintenance agreement recorded
