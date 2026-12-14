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
