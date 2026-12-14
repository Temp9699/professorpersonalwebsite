# Spec

## Overview
- Owner: **Assoc. Prof. Dr. Kannapa Pongponrat Chieochan** (รศ. ดร.กาญจน์นภา พงศ์พนรัตน์ เชี่ยวชาญ) —
  Associate Professor in Sociology; Director, Service Innovation Program (International Program),
  College of Innovation, Thammasat University (วิทยาลัยนวัตกรรม มหาวิทยาลัยธรรมศาสตร์)
- Languages: Thai (default) + English (Figma has both)
- Figma file: https://www.figma.com/design/oiyfDC3f6bRzg5bX1EeZRi/Professor-personal-webiste?node-id=0-1
  - **Free (Starter) Figma plan** → Figma MCP / REST allow only ~6–20 calls per month. Agents work from the
    local snapshot in `design/figma/` (see ADR-013 and task T-029), not from live Figma calls.
- Production domain: [DOMAIN] — to be bought in the professor's name (T-024)
- University rules: none — personal site, not hosted or endorsed by the university (ADR-011)
- Hosting: Vercel, paid for by the professor (ADR-011)

## Pages & Figma frames
> Fill the frame columns from `design/figma/index.md` once T-029 has produced the snapshot.

| Page | Route | EN frame (375 / 768 / 1440) | TH frame (375 / 768 / 1440) | Notes |
|---|---|---|---|---|
| Home | `/` | | | |
| About | `/about` | | | |
| Publications list | `/publications` | | | Filters? |
| Publication detail | `/publications/[slug]` | | | Only if designed (answer 5) |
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
- Each language version of an item is published **independently**; visitors switch versions with the language toggle
- Fallback to the other language when a translation is missing — the item is still shown, with a language badge

## Non-goals
- Comments, user accounts for visitors, e-commerce

## Professor answers (from content-model.md open questions)
| # | Question | Answer | Date |
|---|---|---|---|
| 1 | Default language | **Thai** (`th`). Admin authoring starts in Thai. `/` falls back to `/th` when no cookie/Accept-Language match | 2026-12-14 |
| 2 | Thai date format | **Gregorian** (ค.ศ.) in both languages — `th-TH-u-ca-gregory` | 2026-12-14 |
| 3 | Publish per language? | **Yes, separately** — one document holds both language versions; each version is published on its own; the language toggle switches between them | 2026-12-14 |
| 4 | Thai-only posts on EN blog | **Show anyway** (with language badge). Same the other way round: English-only items show on the Thai site | 2026-12-14 |
| 5 | Publication detail pages | **Follow Figma** — build them if the Figma file has them. If it doesn't, raise it in T-002 (they are recommended for Google Scholar) | 2026-12-14 |
| 6 | Extra collections | **Follow Figma** — only content types that appear in the Figma design | 2026-12-14 |
| 7 | Contact form / search | **Follow Figma** — keep only what the Figma design includes; remove the rest (interpretation of "included in figma design") | 2026-12-14 |
| 8 | Bulk import | Delegated to the developer → **no BibTeX/ORCID integration**. One-time import of the ~22 publications, awards and education from the professor's CV (ADR-014, T-025) | 2026-12-14 |

## Professor facts the build needs
- Author name variants (used to highlight the professor in author lists and for the CV import):
  `Pongponrat, K.` · `Kannapa Pongponrat` · `Chieochan, P. Kannapa` · `กาญจน์นภา พงศ์พนรัตน์`
- CV sections that need a home on the site (checked against the content model in T-003):
  Education · Academic experience / appointments · Research interests · Consultancy works & public lectures ·
  Academic publications · Literary works (books, translation) · Awards
- The CV itself (contains private contact details) is **not** committed — the repo is public.
