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

### T-001 · i18n foundation
- status: todo · depends: T-000 + professor answers 1–3 · model: opus · ui: none
- acceptance:
  - [ ] Payload localization (en, th) + admin i18n (en, th)
  - [ ] Routes under `[locale]`; `/` redirects; matcher excludes admin/api/next/_next/media/files
  - [ ] next-intl messages + `npm run i18n:check` script
  - [ ] Helpers: revalidateLocalized, formatDate, locale-aware Link, query helper with fallbackLocale
  - [ ] Language switcher keeps current path; `<html lang>` correct
  - [ ] Live preview opens the correct locale
  - [ ] (verify) items in i18n.md resolved; "Helper usage" section filled in

### T-002 · Template cleanup
- status: todo · depends: T-001 + professor answers 4–8 · model: sonnet · ui: none
- acceptance:
  - [ ] Unused features removed per spec.md answers (e.g. search, form builder)
  - [ ] `/posts` → `/blog`; template demo content/seed removed or replaced
  - [ ] Build still passes

## Phase 1 — Content model & admin

### T-003 · Collections and globals schema
- status: todo · depends: T-002 · model: opus · ui: none
- acceptance:
  - [ ] All collections/globals match content-model.md, incl. `localized` flags
  - [ ] categories → topics; Posts adapted
  - [ ] Drafts/autosave/versions, access control, bilingual labels/descriptions
  - [ ] Types generated; migration strategy decided and logged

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
- status: todo · depends: T-001 · model: sonnet · ui: component · figma: [styles/variables]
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
  - [ ] Media storage adapter (R2 / Vercel Blob), email adapter (Resend/SMTP)
  - [ ] Migrations created and tested on a fresh DB
  - [ ] Env vars documented in `.env.example`

### T-024 · Accounts and deploy (professor's accounts)
- status: todo · depends: T-023 · owner: human
- acceptance: hosting, DB, storage, email, domain under professor's name; backups on; restore tested

### T-025 · Publication import (if requested)
- status: todo · depends: T-003 · model: sonnet · ui: none
- acceptance: one-time BibTeX/ORCID import script; imported items reviewed

### T-026 · Real content + Thai review
- status: todo · depends: T-024 · owner: human
- acceptance: real content entered; all Thai UI/help text reviewed by a fluent speaker

### T-027 · Handover guide + video
- status: todo · depends: T-026 · model: haiku (draft) · owner: human (final)
- acceptance: bilingual guide (add/edit/preview/publish/delete, password reset), ~10-min video, accounts + repo transferred, maintenance agreement recorded
