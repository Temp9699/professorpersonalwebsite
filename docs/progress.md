# Progress log

Newest first. One entry per task or milestone: what changed, how it was verified, what is left.
The backlog (`docs/backlog.md`) holds status; this file holds the story.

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
