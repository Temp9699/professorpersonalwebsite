# CLAUDE.md

@AGENTS.md

## Project
Bilingual (**Thai / English**, Thai is the default) personal academic website for
**Assoc. Prof. Dr. Kannapa Pongponrat Chieochan** (รศ. ดร.กาญจน์นภา พงศ์พนรัตน์ เชี่ยวชาญ),
Associate Professor in Sociology, College of Innovation, Thammasat University.
The site is personal — not hosted or endorsed by the university. Hosting: Vercel (ADR-011).

**Core goal:** the professor manages ALL content (publications, blog posts, projects,
achievements, profile) in both languages through the Payload admin panel, with live
preview, and never needs a developer after handover.

- The approved **Figma design is the source of truth**, with frames for BOTH languages. Links: `docs/spec.md`.
- **Design reference (ADR-013/015):** the Figma is on the free plan, so agents NEVER call Figma. Use the per-frame PNGs in
  `design/frames/` (index: `docs/spec.md` → "Pages & Figma frames"), the full export `figmadesign/Page-1.png`, and the
  measured tokens in `docs/design-tokens.md`. Frame names: `{desktop|mobile}-{th|en}-{page}.png`.
- **Browser checks:** if the Playwright MCP tools are not available, use `@playwright/test` (installed) — e.g. a script under
  `tests/e2e/` or `.claude/tmp/` that opens http://localhost:3000 and saves screenshots to `.claude/tmp/screenshots/`.
- The **admin panel is a product for a non-technical user**, available in English and Thai.

## Stack
- Payload CMS 3 embedded in Next.js (App Router), from the official `website` template
- TypeScript (strict), React Server Components by default
- PostgreSQL via `@payloadcms/db-postgres`
- Tailwind CSS + shadcn/ui (from template), Lexical rich text
- Payload localization (`en`, `th`) + next-intl for routing and UI strings (see `docs/i18n.md`)
- Package manager: **npm** only (`package-lock.json`, `.npmrc` sets `legacy-peer-deps`). Never use pnpm or yarn. See ADR-008.
- Node **26 LTS** (`.nvmrc`, ADR-010). Exact versions: `package.json`
- Local database: Postgres 16 via `docker compose up -d postgres` (host port 5433)

## Commands (verified/updated in task T-000)
```bash
npm run dev                              # http://localhost:3000 → redirects to /en or /th; admin at /admin
npm run build
npm run lint
npx tsc --noEmit
npm run generate:types                   # REQUIRED after any collection/global/field change
npm run generate:importmap               # REQUIRED after adding custom admin components
npm run payload -- migrate:create <name>
npm run payload -- migrate
npm run test:e2e                         # Playwright, tests/e2e (script name confirmed)
npm run test:int                         # Vitest, tests/int (script name confirmed)
npm run i18n:check                       # en/th message key parity (added in T-001)
npm run seed                             # load the real CV content (idempotent; T-006)
npm run seed -- --reset                  # delete seeded collections' documents first (never users), then seed
```

## Docs — read before working (only the sections your task needs)
- `docs/spec.md` — requirements, routes, Figma frame links (EN + TH) per page
- `docs/content-model.md` — collections, globals, fields, localization, access, revalidation
- `docs/i18n.md` — locale rules, routing, fallback, Thai typography, SEO
- `docs/design-tokens.md` — colors, typography (per locale), spacing, breakpoints
- `docs/backlog.md` — the ONLY source of what to work on
- `docs/decisions.md` — architecture decisions; append when you make one
- `docs/setup/` — historical setup notes; do not read unless asked

## Repo map (verify after T-001)
```
src/app/(frontend)/[locale]/   public site routes (all pages under [locale])
src/app/(frontend)/next/       preview/exit-preview routes from template
src/app/(payload)/             admin + API — generated, DO NOT EDIT
src/proxy.ts                   locale redirect (Next.js 16 renamed middleware → proxy; ADR-018)
src/i18n/                      routing config, request config, helpers
src/i18n/messages/en.json      UI strings (English)
src/i18n/messages/th.json      UI strings (Thai) — identical keys
src/collections/  src/globals/  src/blocks/  src/components/
src/access/  src/hooks/  src/fields/  src/utilities/
src/payload.config.ts
src/payload-types.ts           GENERATED — never edit
```

## Rules

### Localization (details: docs/i18n.md)
- **No hard-coded user-visible text** in components. UI strings come from `src/i18n/messages/*.json`; content comes from Payload.
- `en.json` and `th.json` always have identical keys. Thai written by AI is listed under "Thai text to review" in reports.
- Default locale is `th`. Each language version is published separately; single-language items still show in the other locale with a badge (ADR-012).
- Every frontend Payload query passes `locale`, the opposite-language `fallbackLocale`, and `draft` explicitly.
- Internal links use the locale-aware `Link` from `src/i18n` — never hard-coded `/en` or `/th` paths.
- `localized: true` exactly as listed in `docs/content-model.md`. Structural data (DOI, year, URLs, slugs, relationships) is NOT localized.
- Field `label` and `admin.description` use `{ en: '...', th: '...' }`.
- Revalidation always covers BOTH locales (use `revalidateLocalized`).
- Every UI change is checked in BOTH locales.

### Payload / backend
- Every public-facing collection/global has **drafts + autosave**:
  `versions: { drafts: { autosave: { interval: 100 } }, maxPerDoc: 50 }`
- Access: `read` = `authenticatedOrPublished`; writes = `authenticated`. Never loosen.
- Every field has a plain-language bilingual `admin.description` for a non-technical professor.
- Every collection sets `admin.useAsTitle`, `admin.defaultColumns`, `admin.group`.
- Live preview URLs include the locale prefix.
- `afterChange` + `afterDelete` revalidation hooks as listed in content-model.md.
- All uploads require `alt` (localized).
- After schema changes run `npm run generate:types`.
- Before the first production deploy, do NOT create migrations per task — local dev uses Payload push mode (ADR-009).
- **Renaming/removing fields or changing `localized` on an existing field can lose data.** STOP and flag for human review.
- No new plugins/dependencies without approval; log approved ones in `docs/decisions.md`.

### Frontend / design
- **Design tokens only.** No hard-coded colors, font sizes, line-heights or spacing.
- Thai typography via `:lang(th)` token overrides — never per-component hacks.
- Mobile-first. Breakpoints: **375 / 768 / 1440**.
- Server Components by default; `'use client'` only when needed.
- Use the template's `Media` component for images.
- Every list has an empty state and handles long content (long Thai/English titles, 20+ authors).
- Accessibility: semantic HTML, correct `lang` attributes, WCAG AA contrast, visible focus, keyboard navigable.
- Figma MCP code output is reference only; adapt to tokens and existing components.

## Model routing (cost control)
- Backlog `model: opus` → **architect** subagent. Otherwise → **implementer** (Sonnet).
- Reviewers run on Sonnet. Do not switch subagents to Opus without asking.
- Implementer fails the same task after 2 fix rounds → escalate once to **architect**.
- Keep context lean: read only the files a task needs; never paste whole files into reports.

## Workflow
1. One backlog task at a time. Read the task + acceptance criteria first.
2. Branch per task: `task/<id>-<slug>`. Never force-push. Never commit to `main` directly.
3. Small Conventional Commits (`feat:`, `fix:`, `chore:`, `test:`, `docs:`).
4. If the spec is unclear, **stop and ask**.
5. When done, update the task status in `docs/backlog.md`.

## Definition of Done
- [ ] Acceptance criteria all met
- [ ] `npx tsc --noEmit`, `npm run lint`, `npm run i18n:check` pass
- [ ] Relevant tests added/updated and passing
- [ ] Works in BOTH `/en` and `/th`
- [ ] UI tasks: design-reviewer reports no Blocker/Major issues
- [ ] CMS tasks: create (EN + TH) → live preview → publish → edit → delete works
- [ ] Backlog updated; decisions logged

## Never
- Commit `.env` or secrets, or read `.env` contents into reports
- Edit `src/app/(payload)/` or `payload-types.ts`
- Edit or delete committed migrations (single planned exception: the pre-launch baseline reset in T-023, ADR-009)
- Drop data, disable access control, or bypass drafts
- Install packages without approval
- Ship AI-written Thai UI text without flagging it for review
