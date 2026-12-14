# Progress log

Newest first. One entry per task or milestone: what changed, how it was verified, what is left.
The backlog (`docs/backlog.md`) holds status; this file holds the story.

## 2026-12-14 — T-002 Template cleanup (branch `task/T-002-cleanup`)
- Removed template Posts, Pages, Categories, blocks, heros, Header/Footer, search, form builder, redirects,
  nested docs, seed endpoint + images, sitemap routes, dead components/utilities; uninstalled the unused
  packages (ADR-022). Admin bar reduced to admin link + exit preview; rich text links external only.
- Verified: tsc, lint (0 errors), i18n:check, test:int (41), build; dev server `/admin`, `/th`, `/en` → 200.
  Local DB reset (ADR-009).

## 2026-12-14 — T-001 i18n foundation (branch `task/T-001-i18n`)
- Payload localization (`th` default, `en`, fallback) + admin UI in English/Thai; next-intl 4.17.2 routing under
  `[locale]` with `src/proxy.ts`; messages + `npm run i18n:check`; helpers in `src/i18n/` (usage: `docs/i18n.md`).
- Per-locale publishing: stable "publish specific locale" chosen over experimental `localizeStatus` (ADR-019).
- Template public routes deleted (approved); placeholder home + bare TH/EN switcher.
- Verified: tsc, lint (0 errors), i18n:check, test:int (41 tests), build, prod server (`/` → `/th` or `/en`,
  `/admin` in Thai), Playwright locale specs (3). Local DB reset for the new version columns (ADR-021).
- Left: 404 SSR shell lacks `lang` (ADR-020, T-013); dev server started before this change must be restarted.

## 2026-12-14 — T-000 + T-028 merged
- Scaffold verified: tsc, lint (0 errors), generate:types, test:int, build pass. Next 16.4.6 uses `src/proxy.ts` (ADR-018).
- sharp 0.35.6, vitest 4.1.12, engines node 26.x, Docker images node:26-alpine. npm audit: 10 remaining (upstream).

## 2026-12-14 — Plan v2 from the Figma export
- Developer supplied `figmadesign/Page-1.png` (whole Figma page) and handed the project to the main session
  ("you are my representative"). Deployment deferred; target = fully working localhost build.
- Read every frame + the designer's "Payload CMS handoff" note. The design is a CV-style site, not the
  blog/projects model from the setup guide → content model v2, design tokens measured from the image,
  backlog v2, ADR-015 – ADR-017.
- Professor's final feedback applied to the plan: Literature → **Creative Projects** (sub-pages Literature, Curating).
- Private seed inputs prepared in gitignored `content-import/` (CV PDF, portrait from the CV, contact emails).
- `figmadesign/` and `design/frames/` are gitignored (they show the portrait and emails; repo is public).
  Regenerate crops with `node scripts/figma/crop-export.cjs`.
