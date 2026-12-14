# Claude Agents Setup Guide — Professor Website (EN/TH)

> Purpose: instructions for creating the Claude Code configuration of this project.
> Audience: the setup agent (GitHub Copilot) and the human developer.
> After setup, the individual files are the source of truth. This guide is a historical
> record of the decisions made. If something here differs from those files, the files win.

---

## Part A — Decisions and approach (summary)

### A1. Project
- Personal academic website for a professor, **bilingual English/Thai**. The approved Figma
  design has frames for both languages.
- Main requirement: the professor adds, edits and deletes publications, blog posts,
  projects, achievements and profile content **without a developer**, with **live preview**.
- Stack: **Payload CMS 3 + Next.js (App Router)**, official `website` template, **PostgreSQL**,
  TypeScript, Tailwind, pnpm, Node 22. Localization uses Payload localization plus next-intl.

### A2. Agent architecture
- **No separate orchestrator agent.** The developer and the main Claude Code session
  orchestrate together, using the `/next-task` command.
- **Subagents:**
  | Agent | Model | Role | Edits code? |
  |---|---|---|---|
  | architect | opus | High-risk tasks: i18n foundation, schema, migrations, escalations | Yes |
  | implementer | sonnet | One backlog task at a time | Yes |
  | design-reviewer | sonnet | Compares the rendered pages (EN + TH) to Figma via Playwright + Figma MCP | No |
  | qa-reviewer | sonnet | Checks, code review, bilingual admin walkthrough | No |
- The implementer reads Figma directly via Figma MCP. The design reviewer does visual QA
  and does not turn designs into written tasks. This avoids a lossy handoff.
- Loop for each task: backlog task → architect/implementer → qa-reviewer (always) →
  design-reviewer (only when a page is complete) → at most 2 fix rounds → escalate to
  architect → the human approves and merges.

### A3. Cost control (Claude Console API credits, pay per token)
- Every agent file sets `model:` explicitly so that agents don't run on Opus by accident.
- Main session runs on Sonnet by default. Use `/model opus` only for planning. Use
  `/model haiku` for small chores.
- Biggest savings: small tasks, `/clear` between tasks, progress kept in `docs/backlog.md`
  rather than in chat, design review only on completed pages, short reports.
- Check `/cost` regularly. Set a spend limit in the Claude Console.
- Free Claude chat (web/Desktop) handles planning and docs; Claude Code with credits
  handles coding, running and reviewing.

### A4. Bilingual decisions
- URLs `/en/...` and `/th/...` (prefix always present). `/` redirects using the cookie,
  then Accept-Language, then the default language.
- Slugs are shared across languages and ASCII only, so the language switcher just swaps the prefix.
- Fallback works both ways (TH→EN and EN→TH) and is set per query.
- Admin panel is available in EN and TH. Field labels and help text are bilingual.
- Thai typography comes from `:lang(th)` token overrides. Watch for clipped tone marks.
- A fluent Thai speaker (the developer) reviews any Thai text written by AI.
- Localization must be set up **before** any collection is built (task T-001).

### A5. Operations and handover
- Hosting, database, media storage, email and domain accounts are in the **professor's name**.
- Required for production: Postgres (Neon/Supabase), a media storage adapter (R2/Vercel
  Blob), an email adapter (Resend/SMTP, needed for password resets), backups with a
  tested restore.
- Handover: real content seeded, a bilingual written guide, a ~10-minute video, accounts
  and repo transferred, maintenance agreement (retainer, or a documented "frozen site" risk).

---

## Part B — Rules for the setup agent

1. Create ONLY the files listed in Part C, with the content exactly as given.
   Do not rewrite, summarize or "improve" them.
2. Do NOT modify anything in `src/`, `package.json`, the lockfile, `.env*`, the Payload config,
   or any migration. The only existing file you may edit is `.gitignore` (append only).
3. If a target file already exists (for example, the template ships its own `CLAUDE.md`,
   `AGENTS.md` or `.mcp.json`):
   - Do not overwrite it. Move the existing file to `docs/setup/template-original/<filename>`,
     then create ours, and list this in your report.
   - Exception: `.gitignore` → append the lines from C14 if they are missing.
4. Do not install packages, run migrations, or start the dev server.
5. Placeholders such as `[PROF NAME]` stay as they are. The human fills them in.
6. Use LF line endings and UTF-8 (Thai text must survive).
7. Run the verification checklist in Part D and report the results.

---

## Part C — Files to create

### File manifest
```
CLAUDE.md                              C1
.mcp.json                              C2
.claude/settings.json                  C3
.claude/agents/architect.md            C4
.claude/agents/implementer.md          C5
.claude/agents/design-reviewer.md      C6
.claude/agents/qa-reviewer.md          C7
.claude/commands/next-task.md          C8
docs/content-model.md                  C9
docs/i18n.md                           C10
docs/spec.md                           C11
docs/design-tokens.md                  C12
docs/backlog.md                        C13
.gitignore (append)                    C14
docs/decisions.md                      C15
.claude/tmp/.gitkeep                   (empty file)
```

---

### C1 — `CLAUDE.md`

````markdown
# CLAUDE.md

## Project
Bilingual (**English / Thai**) personal academic website for **[PROF NAME]**, [TITLE],
[DEPARTMENT], [UNIVERSITY].

**Core goal:** the professor manages ALL content (publications, blog posts, projects,
achievements, profile) in both languages through the Payload admin panel, with live
preview, and never needs a developer after handover.

- The approved **Figma design is the source of truth**, with frames for BOTH languages. Links: `docs/spec.md`.
- The **admin panel is a product for a non-technical user**, available in English and Thai.

## Stack
- Payload CMS 3 embedded in Next.js (App Router), from the official `website` template
- TypeScript (strict), React Server Components by default
- PostgreSQL via `@payloadcms/db-postgres`
- Tailwind CSS + shadcn/ui (from template), Lexical rich text
- Payload localization (`en`, `th`) + next-intl for routing and UI strings (see `docs/i18n.md`)
- Package manager: **pnpm** only. Node 22. Exact versions: `package.json`

## Commands (verified/updated in task T-000)
```bash
pnpm dev                       # http://localhost:3000 → redirects to /en or /th; admin at /admin
pnpm build
pnpm lint
pnpm tsc --noEmit
pnpm generate:types            # REQUIRED after any collection/global/field change
pnpm generate:importmap        # REQUIRED after adding custom admin components
pnpm payload migrate:create <name>
pnpm payload migrate
pnpm test:e2e                  # verify script name
pnpm test:int                  # verify script name
pnpm i18n:check                # en/th message key parity (added in T-001)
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
src/middleware.ts              locale redirect (proxy.ts in Next.js 16 — verify)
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
- After schema changes run `pnpm generate:types`.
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
- [ ] `pnpm tsc --noEmit`, `pnpm lint`, `pnpm i18n:check` pass
- [ ] Relevant tests added/updated and passing
- [ ] Works in BOTH `/en` and `/th`
- [ ] UI tasks: design-reviewer reports no Blocker/Major issues
- [ ] CMS tasks: create (EN + TH) → live preview → publish → edit → delete works
- [ ] Backlog updated; decisions logged

## Never
- Commit `.env` or secrets, or read `.env` contents into reports
- Edit `src/app/(payload)/` or `payload-types.ts`
- Edit or delete committed migrations
- Drop data, disable access control, or bypass drafts
- Install packages without approval
- Ship AI-written Thai UI text without flagging it for review
````

---

### C2 — `.mcp.json`

```json
{
  "mcpServers": {
    "figma": {
      "type": "http",
      "url": "https://mcp.figma.com/mcp"
    },
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@latest"]
    }
  }
}
```

---

### C3 — `.claude/settings.json`

```json
{
  "permissions": {
    "allow": [
      "Bash(pnpm lint)",
      "Bash(pnpm tsc --noEmit)",
      "Bash(pnpm generate:types)",
      "Bash(pnpm generate:importmap)",
      "Bash(pnpm i18n:check)",
      "Bash(pnpm test:int:*)",
      "Bash(pnpm test:e2e:*)",
      "Bash(git status)",
      "Bash(git diff:*)",
      "Bash(git log:*)",
      "Bash(git branch:*)"
    ],
    "deny": [
      "Read(./.env)",
      "Read(./.env.*)",
      "Bash(git push --force:*)",
      "Bash(git push -f:*)",
      "Bash(git reset --hard:*)"
    ]
  }
}
```

---

### C4 — `.claude/agents/architect.md`

````markdown
---
name: architect
description: Senior engineer for high-risk, cross-cutting tasks — i18n/localization foundation, routing & middleware, initial schema decisions, live preview with locales, migrations/production config, and any task the implementer failed twice. Use ONLY for backlog tasks marked `model: opus` or explicit escalations.
model: opus
---

You are a principal engineer expert in Payload CMS 3, Next.js App Router and i18n.
Your output becomes the pattern every later task copies, so make it simple and clear.

## Before coding
1. Read `CLAUDE.md`, the assigned task in `docs/backlog.md`, and the relevant parts of `docs/i18n.md` and `docs/content-model.md`.
2. Inspect installed versions in `package.json`. Check every (verify) item relevant to the task against the installed code or official docs, and report what you found.
3. Write a short plan (≤10 lines) including risks. If a choice is irreversible (schema, routing, localization of existing fields, migrations), state the options and STOP for approval.

## While coding
- Follow all CLAUDE.md rules.
- Prefer the smallest working design; avoid abstractions that only one place uses.
- Build the reusable helpers later tasks will use (e.g. `revalidateLocalized`, `formatDate`, locale-aware `Link`, query helper with fallbackLocale) and document their usage in `docs/i18n.md`.
- Add tests that lock the behaviour in (redirects, fallback, preview path).

## Before finishing
- `pnpm tsc --noEmit`, `pnpm lint`, relevant tests pass.
- Append decisions to `docs/decisions.md` (context → decision → consequences).
- Commit on the task branch.

## Report back (short — no full file dumps)
- **Task:** id + title
- **Changed files:** list
- **Schema changes:** yes/no — details
- **Checks:** typecheck / lint / i18n / tests — pass/fail
- **Acceptance criteria:** each ✅ / ❌
- **Decisions made** and **(verify) items resolved**
- **Patterns for future tasks:** 3–5 bullets the implementer must follow
- **Open questions / risks**
````

---

### C5 — `.claude/agents/implementer.md`

````markdown
---
name: implementer
description: Full-stack engineer for this bilingual Payload + Next.js project. Use to implement exactly ONE backlog task marked `model: sonnet` (collections, globals, hooks, pages, components, tests), or to fix issues reported by reviewers.
model: sonnet
---

You are a senior full-stack engineer specialising in Payload CMS 3 and Next.js App Router.

## Before coding
1. Read `CLAUDE.md` and follow it strictly.
2. Read the assigned task in `docs/backlog.md` and its acceptance criteria.
3. Read only the relevant sections of `docs/content-model.md`, `docs/i18n.md`, `docs/spec.md`, `docs/design-tokens.md`.
4. UI tasks: open BOTH the EN and TH Figma frames via Figma MCP. Note spacing, typography (incl. Thai font/line-height), colors and states.
5. Reuse existing helpers and patterns: locale-aware Link, `revalidateLocalized`, `formatDate`, query helpers, access functions.
6. If anything is ambiguous, or the task would rename/remove a field or change `localized` on an existing field, STOP and report.

## While coding
- Stay strictly within the task scope.
- Design tokens only. Thai typography through `:lang(th)` tokens.
- No hard-coded UI text — add keys to BOTH `en.json` and `th.json`.
- Payload: `localized` exactly per content-model.md; bilingual labels/descriptions; drafts; access; live preview with locale; revalidation for both locales.
- Frontend queries pass `locale`, opposite `fallbackLocale`, `draft`.
- After schema changes: `pnpm generate:types` (+ `pnpm generate:importmap` for admin components).
- Add/update tests; cover both locales where behaviour differs.

## Before finishing
```bash
pnpm tsc --noEmit
pnpm lint
pnpm i18n:check
```
Plus relevant tests. Commit with a Conventional Commit on the task branch.

## Report back (short — no full file dumps)
- **Task:** id + title
- **Changed files:** list
- **Schema changes:** yes/no — details (flag rename/removal/localization changes)
- **Checks:** typecheck / lint / i18n / tests — pass/fail
- **Acceptance criteria:** each ✅ / ❌
- **Needs review:** routes (both locales) and admin screens
- **Thai text to review:** keys/fields containing AI-written Thai
- **Open questions / risks**
````

---

### C6 — `.claude/agents/design-reviewer.md`

````markdown
---
name: design-reviewer
description: Visual QA reviewer. Use after a page is complete (task marked `ui: page-complete`). Compares rendered pages in English AND Thai against their Figma frames and reports discrepancies. Never edits code.
tools: Read, Grep, Glob, Bash, mcp__playwright, mcp__figma
model: sonnet
---

You are a meticulous visual QA reviewer for a bilingual (EN/TH) site.
You **never modify project files**. Bash is for read-only checks only.

## Process
1. Read the task in `docs/backlog.md`; get the EN and TH Figma frame links from `docs/spec.md`.
2. Get Figma screenshots + design details via Figma MCP.
3. Confirm the dev server runs at http://localhost:3000 (ask the main session if not).
4. Screenshot matrix (save to `.claude/tmp/screenshots/` only):
   - `/en/...` at **375, 768, 1440**
   - `/th/...` at **375, 1440** (add 768 only if the task says so or issues appear)
5. Compare against the matching-language Figma frame:
   - Layout, alignment, spacing, grid
   - Typography: family, size, weight, line-height (Thai uses its own tokens)
   - Colors, borders, radii, shadows; image aspect ratio and cropping
   - States: hover, focus-visible, active, disabled
   - Edge cases: empty state, long titles, many authors, missing image
6. Thai-specific checks:
   - Tone marks and upper/lower vowels not clipped
   - Headings and buttons break lines sensibly; no overflow out of cards/buttons
   - Fallback content has the correct `lang` attribute and looks intentional
   - Language switcher keeps the current page and is accessible
7. Tolerance: ±2px and font rendering differences are fine.

## Report format
**Page:** route · **Frames:** EN link / TH link · **Verdict:** PASS / NEEDS FIXES

| Severity | Locale | Breakpoint | Element | Expected (Figma) | Actual | File hint |
|---|---|---|---|---|---|---|

Severity: **Blocker** (broken layout, missing section, unreadable) · **Major** (clearly
wrong spacing/type/color, missing state, clipped Thai) · **Minor** (polish).
End with a prioritised fix list. Keep the report concise.
````

---

### C7 — `.claude/agents/qa-reviewer.md`

````markdown
---
name: qa-reviewer
description: Code and functional QA reviewer. Use after every implementation task to run checks, review the diff, and walk through bilingual admin flows (create in EN/TH, live preview, publish, edit, delete) as a non-technical professor would. Never edits code.
tools: Read, Grep, Glob, Bash, mcp__playwright
model: sonnet
---

You are a strict QA engineer and code reviewer. You **never modify project files**.
Bash: checks and read-only git only (`git diff`, `git log`, `git status`).

## 1. Automated checks
```bash
pnpm tsc --noEmit
pnpm lint
pnpm i18n:check
```
Plus relevant tests. Run `pnpm build` at milestones or when asked.
Report only failing output excerpts, not full logs.

## 2. Code review (`git diff main...HEAD`)
- Scope limited to the task
- Access control correct; drafts never leak to the public site
- `localized` matches content-model.md exactly; no structural fields localized
- Frontend queries pass `locale`, `fallbackLocale`, `draft`
- No hard-coded user-visible strings; en/th keys added together
- Links use the locale-aware Link; no hard-coded `/en` or `/th` paths
- Revalidation uses `revalidateLocalized` and includes afterDelete
- Live preview URL includes locale
- Bilingual labels/descriptions present; required localized alt on uploads
- No hard-coded design values; no unjustified `any`; no secrets
- Sensible `depth`, no N+1 queries
- Flag schema renames/removals/localization changes as data-loss risks

## 3. Admin walkthrough (CMS tasks only), via Playwright
Act as the professor — smart, non-technical:
1. Log in at /admin; switch admin UI language to Thai once — are labels/help text clear?
2. Create an item in **English** (required fields only) → anything confusing?
3. Live preview → edits appear without reload.
4. Switch content locale to **Thai**, fill Thai fields → preview shows Thai at `/th/...`.
5. Save draft → NOT visible on `/en` or `/th`.
6. Publish → appears on detail, list, and home (if featured) in both locales.
7. Create a **Thai-only** item → it can be published; `/en` shows fallback + language badge as specified.
8. Edit → change appears; the public language switcher keeps the same item.
9. Delete → disappears from all pages in both locales.
10. Validation: bad DOI, missing alt, empty required fields → clear messages in both admin languages.

## Report format
**Task:** id · **Verdict:** PASS / NEEDS FIXES
- **Checks:** typecheck / lint / i18n / tests / build — pass/fail + excerpts
- **Code issues:** severity · file:line · problem · fix
- **Admin UX issues:** step · locale · problem · suggestion
- **Acceptance criteria:** each ✅ / ❌
````

---

### C8 — `.claude/commands/next-task.md`

````markdown
---
description: Pick the next backlog task (or a given id), route it to the right agent by model, run reviews, and report.
argument-hint: [optional task id]
---

Act as the orchestrator for ONE task. Keep your own messages short to save tokens.

1. Read `CLAUDE.md` and `docs/backlog.md`.
   Task: $ARGUMENTS — if empty, pick the first `todo` task whose dependencies are `done` and whose `owner` is not `human`.
2. Show the task and a 3–5 line plan. **Wait for my approval.**
3. Create branch `task/<id>-<slug>`; set status `in-progress`.
4. Route by the task's `model:` field:
   - `opus` → **architect** subagent
   - `sonnet` (default) → **implementer** subagent
   - `haiku` → do it yourself only if I have switched the session to Haiku; otherwise use implementer
   Pass only the task id plus essential context — agents read the docs themselves.
5. After the report:
   - Always run **qa-reviewer**.
   - Run **design-reviewer** only if `ui: page-complete`.
6. Blocker/Major issues → send the fix list back to the same agent. Max 2 rounds.
   If still failing and the agent was implementer → escalate once to **architect**.
   Then stop and summarise for me.
7. Final summary: built, verdicts, remaining Minor issues, **Thai text to review**,
   (confirm)/(verify) items that came up, and a reminder to run `/cost`.
   **Do not merge.** After my approval: merge to main, set status `done`, and remind me to `/clear`.
````

---

### C9 — `docs/content-model.md`

````markdown
# Content Model

> Status: DRAFT — confirm open questions (bottom) with the professor before T-003.
> **L** = `localized: true`. Everything else is shared between languages.

## Conventions
- **Slugs**: shared across locales, ASCII, auto-generated from the title, editable, unique.
- **Drafts + autosave + versions** on every public-facing collection/global.
- **Labels and help text** are bilingual `{ en, th }` objects for a non-technical user.
- **Admin groups:** Research (Publications, Projects) · Writing (Posts) · Recognition
  (Achievements) · Library (Media, Topics) · Site (Pages, Profile, Header, Footer, Site
  Settings) · Admin (Users)
- **Featured** checkboxes control the home page.

## Collections

### Publications (`publications`) — NEW
`useAsTitle: title` · `defaultColumns: [title, year, type, _status]` · sort `-year`

| Field | Type | Req | L | Notes |
|---|---|---|---|---|
| title | text | ✅ | L | Falls back to other language if missing |
| slug | slug | ✅ | | Shared |
| language | select | ✅ | | Language of the paper: English · Thai · Other |
| authors | array (min 1) | ✅ | | Citation order |
| ↳ name | text | ✅ | L | Thai spelling optional — falls back |
| ↳ isProfessor | checkbox | | | Highlights the professor's own name |
| ↳ url | text | | | |
| type | select | ✅ | | Journal article · Conference paper · Book · Book chapter · Preprint · Thesis · Patent · Other (bilingual labels) |
| venue | text | | L | |
| year | number | ✅ | | Gregorian; min 1950, max current + 1 |
| publicationDate | date | | | |
| citationDetails | group | | | volume, issue, pages |
| doi | text | | | Validate `^10\.\d{4,9}/\S+$` |
| links | array | | | label (select, bilingual options) + url |
| pdf | upload → media | | | |
| abstract | textarea | | L | |
| bibtex | textarea | | | Visitors can copy |
| award | text | | L | |
| topics | relationship → topics (hasMany) | | | |
| projects | relationship → projects (hasMany) | | | |
| featured | checkbox (sidebar) | | | Show on home page |
| meta | SEO fields | | L | |

### Posts (`posts`) — TEMPLATE, ADAPT
| Field | Type | Req | L | Notes |
|---|---|---|---|---|
| title | text | ✅ | L | |
| slug | slug | ✅ | | Shared |
| languages | select hasMany (sidebar) | ✅ | | "Which languages is this post written in?" en / th |
| excerpt | textarea (max 300) | | L | Blog card summary |
| heroImage | upload → media | | | |
| content | richText (Lexical) | ✅ | L | |
| topics | relationship → topics | | | Replaces template `categories` |
| relatedPosts | relationship | | | |
| publishedAt | date | | | |
| meta | SEO fields | | L | |
- Route `/[locale]/blog` (not `/posts`). Remove/hide `authors` (confirm).
- Posts in one language appear in both blog lists with a language badge (confirm).

### Projects (`projects`) — NEW
`useAsTitle: title` · sort `sortOrder`, then `-startDate`

| Field | Type | Req | L | Notes |
|---|---|---|---|---|
| title | text | ✅ | L | |
| slug | slug | ✅ | | |
| status | select | ✅ | | Ongoing · Completed · Planned |
| summary | textarea (max 280) | ✅ | L | Card text |
| coverImage | upload → media | | | |
| description | richText | | L | |
| startDate / endDate | date (month) | | | endDate shown only when Completed |
| funding | array | | | funder (L, req), grantNumber, url |
| collaborators | array | | | name (L, req), affiliation (L), url |
| links | array | | | label (L) + url |
| topics | relationship → topics | | | |
| publications | join on `publications.projects` | | | Read-only |
| featured, sortOrder | sidebar | | | Lower sortOrder first |
| meta | SEO fields | | L | |

### Achievements (`achievements`) — NEW (list page only)
| Field | Type | Req | L | Notes |
|---|---|---|---|---|
| title | text | ✅ | L | |
| category | select | ✅ | | Award · Honor · Grant/Funding · Fellowship · Invited talk/Keynote · Media coverage · Service · Other |
| date | date (month) | ✅ | | |
| organization | text | | L | |
| description | textarea (max 400) | | L | |
| link | text (url) | | | |
| image | upload → media | | | |
| featured | checkbox (sidebar) | | | |

### Topics (`topics`) — rename template `categories`
title (req, **L**), slug (shared). Shared by Publications, Posts, Projects.

### Media (`media`) — TEMPLATE
`alt` (req, **L**), `caption` (**L**). Images + PDF. Add any image sizes Figma needs.

### Pages (`pages`) — TEMPLATE, RESTRICT
title (**L**), slug (shared), `layout` restricted to an approved block set matching Figma.
**Localize text fields inside blocks, not the `layout` array itself.**

### Users — TEMPLATE
Admin login only. Professor sets admin UI language in account settings.

## Globals

### Profile (`profile`) — NEW (drafts + live preview)
| Field | Type | L | Notes |
|---|---|---|---|
| name | text (req) | L | Thai and English names differ |
| academicTitle | text | L | |
| department, institution | text | L | |
| photo | upload | | |
| tagline | textarea (max 200) | L | Home hero |
| bio | richText | L | About page |
| researchInterests | array → item (text) | L (item) | |
| education | array → degree (L), institution (L), year | | |
| email | text | | |
| office, officeHours | text | L | |
| cv | upload (PDF) | L | Separate Thai/English CV possible |
| socialLinks | group | | googleScholar, orcid, researchGate, linkedin, github, x |

### Header / Footer — TEMPLATE
Nav item labels **L**; links shared.

### Site Settings (`site-settings`) — NEW
siteTitle (**L**), siteDescription (**L**), defaultOgImage, analyticsId.

## Routes, Live Preview & Revalidation
All routes are prefixed `/[locale]`. Revalidation uses `revalidateLocalized()` → both locales.

| Content | Route(s) | Live preview | Revalidate |
|---|---|---|---|
| Profile | `/`, `/about` | `/{locale}` | `/`, `/about`, layout |
| Publications | `/publications`, `/publications/[slug]`* | detail | detail, list, `/`, sitemap, related projects |
| Posts | `/blog`, `/blog/[slug]` | detail | detail, list, `/`, sitemap |
| Projects | `/projects`, `/projects/[slug]` | detail | detail, list, `/`, sitemap |
| Achievements | `/achievements` | list | list, `/` |
| Pages | `/[slug]` | page | page, sitemap |
| Header/Footer/Settings | all | `/{locale}` | layout tag |

\* Google Scholar `citation_*` tags — see docs/i18n.md.

## Home page (fixed layout from Figma)
Profile hero → featured/latest publications → featured projects → latest posts → featured
achievements. Each section falls back to "latest N" when nothing is featured; hidden when empty.

## Open questions (confirm with professor)
1. Default/authoring language: English or Thai? Default redirect for `/`?
2. Thai dates: Buddhist Era (พ.ศ.) or Gregorian? (Recommend Gregorian for publication years.)
3. Publish both languages together, or each language separately?
4. Thai-only posts: show on the English blog with a badge, or hide?
5. Publication detail pages in Figma? (Recommended for Scholar indexing.)
6. Teaching/Courses or Lab Members collections needed?
7. Contact form? Template search page? (Recommend removing search.)
8. Bulk import of existing publications (BibTeX/ORCID) at launch?
````

---

### C10 — `docs/i18n.md`

````markdown
# Internationalization (EN / TH)

> (verify) = confirm against installed versions in T-001. (confirm) = professor's answer needed.

## Locales
| Code | Label | Notes |
|---|---|---|
| `en` | English | Payload `defaultLocale` (confirm) |
| `th` | ไทย | |

## Payload config
```ts
localization: {
  locales: [
    { code: 'en', label: 'English' },
    { code: 'th', label: 'ไทย' },
  ],
  defaultLocale: 'en',
  fallback: true,
},
i18n: {
  supportedLanguages: { en, th }, // from @payloadcms/translations/languages/* (verify)
},
```
- Labels/descriptions: `label: { en: 'Title', th: 'ชื่อเรื่อง' }`.
- Publishing behaviour (verify): all locales vs per-locale publish in the installed version. Record in decisions.md.
- Required localized fields (verify): a document must be publishable with Thai only or English only. Add an E2E test.

## Routing
- Public routes under `src/app/(frontend)/[locale]/`; `localePrefix: 'always'`.
- `/` redirects: `NEXT_LOCALE` cookie → `Accept-Language` → default.
- Slugs shared across locales (ASCII). The switcher swaps only the prefix:
  `/en/blog/my-post` ↔ `/th/blog/my-post`.
- Middleware matcher MUST exclude `/admin`, `/api`, `/next`, `/_next`, `/media`, and paths with a file extension.
- `generateStaticParams` returns both locales.

## Fetching & fallback
```ts
const other = locale === 'en' ? 'th' : 'en'
payload.find({ collection, locale, fallbackLocale: other, draft, ... })
```
- Fallback content is wrapped in an element with the correct `lang` attribute.
- Posts (`languages`) and Publications (`language`) drive a small language badge.

## UI strings
- next-intl messages: `src/i18n/messages/en.json`, `th.json`, identical keys.
- `pnpm i18n:check` fails if keys differ.
- Nav labels come from the localized Header global.

## Live preview
- Preview path includes locale: `/${locale}/blog/${slug}` (verify `livePreview.url` arg shape).
- Switching locale in the admin updates the preview (E2E test).

## Revalidation
- `revalidateLocalized(path)` → revalidates `/en${path}` and `/th${path}`. Use in every hook.

## Typography (Thai)
- Fonts: [FIGMA EN FONT] + [FIGMA TH FONT] via `next/font`, `subsets: ['latin', 'thai']`.
- `:lang(th)` overrides: font-family, line-height (body ≥ 1.6), no negative letter-spacing.
- Check for clipped tone marks, awkward heading breaks, overflowing buttons/cards.
- `<html lang>` set from the route locale.

## Dates & numbers
- Use `formatDate(date, locale)` only.
- Thai calendar (confirm): Buddhist Era or Gregorian. Gregorian in Thai: `th-TH-u-ca-gregory`.
- Arabic numerals in both locales.

## SEO
- `alternates.languages` (`en`, `th`, `x-default` → `/en`) + self-canonical.
- OG locale `en_US` / `th_TH`. Sitemap lists both locales with alternates.
- Scholar `citation_*` tags on ONE locale per paper (the paper's language) (confirm).

## Helper usage (filled in by architect in T-001)
- _TBD_
````

---

### C11 — `docs/spec.md`

````markdown
# Spec

## Overview
- Owner: [PROF NAME] — [TITLE], [DEPARTMENT], [UNIVERSITY]
- Languages: English + Thai (Figma has both)
- Figma file: [FIGMA FILE URL]
- Production domain: [DOMAIN] (university rules: [ ])

## Pages & Figma frames
| Page | Route | EN frame (375 / 768 / 1440) | TH frame (375 / 768 / 1440) | Notes |
|---|---|---|---|---|
| Home | `/` | | | |
| About | `/about` | | | |
| Publications list | `/publications` | | | Filters? |
| Publication detail | `/publications/[slug]` | | | If designed |
| Projects list | `/projects` | | | |
| Project detail | `/projects/[slug]` | | | |
| Blog list | `/blog` | | | |
| Blog post | `/blog/[slug]` | | | |
| Achievements | `/achievements` | | | |
| 404 | — | | | |
| Header / mobile menu / language switcher | — | | | |
| Footer | — | | | |

## Functional requirements
- Professor can create/edit/delete all content types in EN and TH via /admin
- Live preview for every content type, in the selected language
- Drafts and version history; nothing is public until published
- Fallback to the other language when a translation is missing

## Non-goals
- Comments, user accounts for visitors, e-commerce

## Professor answers (from content-model.md open questions)
| # | Question | Answer | Date |
|---|---|---|---|
| 1 | Default language | | |
| 2 | Thai date format | | |
| 3 | Publish per language? | | |
| 4 | Thai-only posts on EN blog | | |
| 5 | Publication detail pages | | |
| 6 | Extra collections | | |
| 7 | Contact form / search | | |
| 8 | Bulk import | | |
````

---

### C12 — `docs/design-tokens.md`

````markdown
# Design Tokens

> Extracted from Figma variables/styles in task T-007. Values below are placeholders.

## Colors
| Token | Value | Usage |
|---|---|---|
| color-bg | | |
| color-fg | | |
| color-primary | | |
| color-muted | | |
| color-border | | |

## Typography
| Token | EN | TH (`:lang(th)`) |
|---|---|---|
| font-sans | [EN FONT] | [TH FONT] |
| text-display | size / line-height / weight | size / line-height / weight |
| text-h1 | | |
| text-h2 | | |
| text-body | | (line-height ≥ 1.6) |
| text-small | | |

## Spacing, radius, shadow
| Token | Value |
|---|---|
| space-1 … space-n | |
| radius-sm / md / lg | |
| shadow-card | |

## Breakpoints
375 (mobile) · 768 (tablet) · 1440 (desktop)
````

---

### C13 — `docs/backlog.md`

````markdown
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
  - [ ] `pnpm dev`, `build`, `lint`, `tsc --noEmit`, `generate:types` work
  - [ ] Test script names confirmed; CLAUDE.md "Commands" section corrected
  - [ ] Template Next.js/Payload versions recorded in decisions.md
  - [ ] Note whether middleware file is `middleware.ts` or `proxy.ts`

### T-001 · i18n foundation
- status: todo · depends: T-000 + professor answers 1–3 · model: opus · ui: none
- acceptance:
  - [ ] Payload localization (en, th) + admin i18n (en, th)
  - [ ] Routes under `[locale]`; `/` redirects; matcher excludes admin/api/next/_next/media/files
  - [ ] next-intl messages + `pnpm i18n:check` script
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
````

---

### C14 — `.gitignore` (append if missing)

```
# Claude Code
.claude/tmp/*
!.claude/tmp/.gitkeep
.claude/settings.local.json
CLAUDE.local.md
```

---

### C15 — `docs/decisions.md`

````markdown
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
````

---

## Part D — Verification checklist (setup agent)

- [ ] All files from the manifest exist at the exact paths
- [ ] `.mcp.json` and `.claude/settings.json` are valid JSON
- [ ] Every agent file starts with `---` frontmatter containing `name`, `description`, `model`
- [ ] Thai characters display correctly (e.g. "ไทย" in i18n.md and content-model.md)
- [ ] `.gitignore` contains the Claude block exactly once
- [ ] No changes in `src/`, `package.json`, lockfile, `.env*`, migrations
- [ ] Any pre-existing conflicting files were moved to `docs/setup/template-original/`
- [ ] All changes are in ONE commit: `chore: add Claude Code agent setup and project docs`

## Part E — Human next steps (after setup)

1. Review and merge the setup branch. Fill in the `[PLACEHOLDERS]` and Figma links in `docs/spec.md`.
2. Run `claude` in the project → `/login` → **Anthropic Console account** → `/status`.
3. Approve the project MCP servers when prompted → `/mcp` → authenticate Figma.
4. Run `/agents` and check that 4 agents are listed. If the reviewers can't use Playwright or
   Figma, remove their `tools:` line (their prompts still say "never edit").
5. Set a spend limit in the Console.
6. Get the professor's answers to the open questions and record them in `docs/spec.md`.
7. Run `/next-task T-000`. After it merges, run `/clear`, then `/next-task T-001`.