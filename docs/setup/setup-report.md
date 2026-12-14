# Setup Report — Claude Code agent setup (2026-12-14)

> Historical record of the agent setup and what was found in the repo at that time.
> The guide that was followed is archived next to this file: `claude-agents-setup-guide.md`.
> Items marked **DECISION NEEDED** are waiting on the human. Nothing here has been decided by an agent.

## 1. What was done
- Branch `setup/claude-agents` created from `main` (`3e9431e`).
- All Part C files created verbatim from the guide (extracted by script, not retyped):
  `CLAUDE.md`, `.mcp.json`, `.claude/settings.json`, 4 agents, `/next-task` command,
  `docs/{content-model,i18n,spec,design-tokens,backlog,decisions}.md`, `.claude/tmp/.gitkeep`.
- `.gitignore`: Claude Code block appended (append only).
- No pre-existing conflicting files: `CLAUDE.md`, `.mcp.json`, `.claude/` and `docs/` did not exist,
  so nothing was moved to `docs/setup/template-original/`.
- `AGENTS.md` (Next.js managed block) left in place on purpose — `next dev` re-creates it if removed
  (see `node_modules/next/dist/server/lib/generate-agent-files.js`). It is not a Part C target.
- Not touched: `src/`, `package.json`, `package-lock.json`, `.env*`, `payload.config.ts`, migrations.
- Placeholders (`[PROF NAME]`, `[FIGMA FILE URL]`, fonts, …) left as they are, per guide rule B5.

## 2. Actual project state (snapshot)
| Item | Found | Guide assumes | Impact |
|---|---|---|---|
| Package manager | **npm** (`package-lock.json`, `.npmrc` with `legacy-peer-deps`, Docker + Playwright `webServer` run `npm`). pnpm is **not installed** | pnpm only | **RESOLVED (Q1): keep npm** — ADR-008; CLAUDE.md, agents, settings allow-list, backlog and i18n.md updated to `npm run …` / `npx tsc --noEmit` |
| Node | Local `v26.15.0`; Docker image `node:24.22.3`; `engines` allows 22 / 24 / ≥26 | Node 22 | **DECISION NEEDED (Q2)** |
| Next.js | `16.4.6` → request interceptor is `proxy.ts` (verify in T-000 via `node_modules/next/dist/docs/`). Neither `src/middleware.ts` nor `src/proxy.ts` exists yet | "middleware.ts (proxy.ts in 16 — verify)" | T-000 / T-001 |
| Payload | `3.96.0` (all `@payloadcms/*` pinned) | Payload 3 | OK |
| DB | `@payloadcms/db-postgres`; local Postgres 16 via `docker-compose.yml` on host port **5433** | Postgres | OK |
| Migrations | `src/migrations/20261214_051313_initial` already committed (pre-localization schema) | — | **DECISION NEEDED (Q9)** |
| Tailwind | **v4** (CSS-first, `@import 'tailwindcss'`); legacy `tailwind.config.mjs` loaded via `@config` | "Tailwind config" | T-007 should put tokens in CSS `@theme` (agent should verify; not a blocker) |
| Localization | Not configured yet (no `localization` / `i18n` in `payload.config.ts`) | Added in T-001 | OK — matches plan |
| Template extras | plugins: form-builder, search, redirects, nested-docs, SEO; routes `/posts`, `/search`, `/next/seed` | Cleanup in T-002 | OK |
| Live preview breakpoints | Already 375 / 768 / 1440 | 375 / 768 / 1440 | OK |
| Tests | Vitest (`test:int`, `tests/int`), Playwright (`test:e2e`, `tests/e2e`) | Names to verify | Script names confirmed: `test:int`, `test:e2e` |
| Line endings | `.editorconfig` says LF, but git `core.autocrlf=true` on this machine and no `.gitattributes` | LF | Repo stores LF; working copies may get CRLF after checkout → Q7 |
| Figma | File: https://www.figma.com/design/oiyfDC3f6bRzg5bX1EeZRi/Professor-personal-webiste?node-id=0-1 | `[FIGMA FILE URL]` in spec.md | Placeholder left for the human; per-page frame links still needed (Q4) |

## 3. npm audit (13: 1 critical, 4 high, 8 moderate) — not fixed (package.json is off-limits)
| Package | Sev | Where | Real fix | Notes |
|---|---|---|---|---|
| vitest 4.0.18 (+ @vitest/mocker) | critical/mod | dev only | `vitest@4.1.12` (non-breaking) | Only exploitable while the Vitest UI/dev server is running. Pinned exactly, so `npm audit fix` can't bump it |
| sharp 0.35.4 | high | **runtime** (image uploads) | `sharp@0.35.6` (non-breaking) | librsvg/SVG issue. Pinned exactly → manual bump needed |
| happy-dom ← @lexical/headless ← @payloadcms/richtext-lexical | high | server | none real (suggested "fix" is a *downgrade* to 3.78) | Wait for a Payload release; low practical risk (only the professor authors content) |
| drizzle-kit ← @esbuild-kit/* ← esbuild | moderate | dev / migration tooling | none | Dev-server-only esbuild issue; wait for upstream |
| postcss-selector-parser ← @tailwindcss/typography | moderate | build time | none real (downgrade) | Wait for upstream |

Copilot's note was partly right: the Payload/Lexical/drizzle chains have no safe fix, but **sharp and vitest do** —
they just need a manual version bump in `package.json` (**DECISION NEEDED (Q8)**).

## 4. Proposed amendments (NOT applied — guide rule B1 says files must stay verbatim)
1. **Package manager commands** — ✅ APPLIED after Q1 (npm). Originally: after Q1, update CLAUDE.md "Commands", `.claude/settings.json` allow-list,
   `implementer.md`, `qa-reviewer.md` and `architect.md` (`pnpm …` → `npm run …` / `npx tsc --noEmit`) — or switch the repo to pnpm.
   T-000 is already meant to correct CLAUDE.md commands; the agent files and settings need the same change.
2. **Load AGENTS.md into Claude's context** — add a line `@AGENTS.md` near the top of `CLAUDE.md`.
   Claude Code reads only `CLAUDE.md`, so the Next.js 16 "read `node_modules/next/dist/docs/` first" warning is currently invisible to agents.
3. **`.gitattributes`** with `* text=auto eol=lf` so Thai docs and code stay LF on Windows.
4. **Backlog additions**: a small chore "T-0xx · Dependency security bumps (sharp 0.35.6, vitest 4.1.12)" (`model: haiku`, `ui: none`).
5. **Figma**: fill `[FIGMA FILE URL]` in `docs/spec.md`; optionally a `haiku` chore to collect per-page EN/TH frame links via Figma MCP into the spec table.

## 5. Open questions for the human (see final chat report for the full list)
Q1 npm vs pnpm (✅ npm) · Q2 Node version · Q3 professor details · Q4 Figma seat/plan + frame links + fonts ·
Q5 professor answers 1–8 (`docs/spec.md`) · Q6 approve amendments in §4 · Q7 `.gitattributes` ·
Q8 dependency bumps · Q9 migration strategy (keep the initial migration + add incremental ones, or regenerate once before T-003 since no real data exists) ·
Q10 hosting target (affects T-023 adapters).

## 6. Update — developer answers (2026-12-14)
| Q | Answer / decision | Where recorded |
|---|---|---|
| Q1 package manager | npm | ADR-008 |
| Q2 Node | Delegated → **Node 26 LTS** (Vercel default since Oct 2026; Node 22 EOL Apr 2027) | ADR-010, `.nvmrc`, T-028 |
| Q3 professor details | From the professor's CV (not committed — public repo) | CLAUDE.md, `docs/spec.md` |
| Q4 Figma | Free Starter plan → snapshot workflow (`scripts/figma/snapshot.mjs`, ≈2 API calls) | ADR-013, T-029, implementer + design-reviewer |
| Q5 professor answers 1–8 | Thai default · Gregorian · per-locale publish · show single-language items in both locales · 5–7 follow Figma · 8 delegated → CV import | `docs/spec.md`, ADR-012, ADR-014 |
| Q6 amendments | Applied: `@AGENTS.md` in CLAUDE.md, `.gitattributes`, Figma URL in spec, backlog task T-028 | — |
| Q7/Q9 migrations | Delegated → dev push mode until launch; one baseline reset in T-023 | ADR-009 |
| Q8 dependency bumps | Planned as T-028 (package.json change happens in that task, not here) | backlog |
| Q10 hosting | Vercel + Neon + Vercel Blob + Resend | ADR-011 |

Still open: domain name; Vercel Hobby vs Pro (T-024); Figma personal access token (T-029);
public vs private GitHub repo; Thai wording review of everything AI writes.
