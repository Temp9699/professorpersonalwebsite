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
