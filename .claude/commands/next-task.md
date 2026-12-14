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
