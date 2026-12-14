# Spec

## Overview
- Owner: **Assoc. Prof. Dr. Kannapa Pongponrat Chieochan** (รศ. ดร.กาญจน์นภา พงศ์พนรัตน์ เชี่ยวชาญ) —
  Associate Professor in Sociology; Director, Service Innovation Program (International Program),
  College of Innovation, Thammasat University (วิทยาลัยนวัตกรรม มหาวิทยาลัยธรรมศาสตร์)
- Languages: Thai (default) + English (Figma has both)
- Figma file: https://www.figma.com/design/oiyfDC3f6bRzg5bX1EeZRi/Professor-personal-webiste?node-id=0-1
  - **Free (Starter) Figma plan** → agents never call Figma. They use the PNG export in `figmadesign/` and the
    per-frame crops in `design/frames/` (ADR-013 as amended by ADR-015).
- Production domain: [DOMAIN] — to be bought in the professor's name (T-024)
- University rules: none — personal site, not hosted or endorsed by the university (ADR-011)
- Hosting: Vercel, paid for by the professor (ADR-011)

## Pages & Figma frames
> Source: `figmadesign/Page-1.png` (PNG export of the whole Figma page, supplied 2026-12-14), cropped per frame
> into `design/frames/` by `node scripts/figma/crop-export.cjs`. The Figma has **Thai desktop + Thai mobile**
> frames for every page and **English** frames for Home only; English pages mirror the Thai layout with
> English copy (handoff note). No 768 frames — tablet uses the mobile layout with wider content.

| Page | Route | Desktop frame | Mobile frame | Notes |
|---|---|---|---|---|
| Home | `/` | `desktop-th-home`, `desktop-en-home` | `mobile-th-home`, `mobile-en-home` | Hero, Selected Work, Recent Activity |
| Mobile menu | — | — | `mobile-th-menu-open`, `mobile-en-menu-open` | Left drawer |
| About Me | `/about` | `desktop-th-about` | `mobile-th-about` | Biography, Contact |
| Education | `/education` | `desktop-th-education` | `mobile-th-education` | Degrees, Professional Development |
| Academic Experience | `/experience` | `desktop-th-experience` | `mobile-th-experience` | Thammasat University, Visiting Research |
| Research & Projects | `/research` | `desktop-th-research` | `mobile-th-research` | Research Interests, Selected Projects |
| Consultancy & Public Lectures | `/consultancy` | `desktop-th-consultancy` | `mobile-th-consultancy` | Lectures & Workshops (activities), Consultancy |
| Academic Publications | `/publications` | `desktop-th-publications` | `mobile-th-publications` | Journal Articles, Books & Chapters |
| Publication detail | `/publications/[id]` | — | — | Individual publication page; content coming soon |
| **Creative Projects** | `/creative-projects` | — (not in Figma; professor feedback) | — | Overview of Literature + Curating, built from the same components |
| Literature | `/creative-projects/literature` | `desktop-th-literature` | `mobile-th-literature` | Original Writing, Translations |
| Literature detail | `/creative-projects/literature/[id]` | — | — | Individual Literature entry page; content coming soon |
| Curating | `/creative-projects/curating` | — (not in Figma) | — | Same layout; sample curating entries |
| Curating detail | `/creative-projects/curating/[id]` | — | — | Individual Curating entry page; content coming soon |
| Awards & Honors | `/awards` | `desktop-th-awards` | `mobile-th-awards` | Research, Awarded Literature |
| Gallery | `/gallery` | `desktop-th-gallery` | `mobile-th-gallery` | Empty state in Figma ("No photos have been published yet.") |
| HopefullyHope Project | `/hopefullyhope` | `desktop-th-hopefullyhope` | `mobile-th-hopefullyhope` | "Project details are forthcoming." |
| Activity detail | `/activities/[slug]` | `desktop-th-activity-*` (3) | `mobile-th-activity-*` (3) | Date, title, subtitle, body, "← Back to Home" |
| 404 | — | — (not in Figma) | — | Same shell, short message + link home |
| Payload CMS handoff note | — | `note-payload-cms-handoff` | — | Requirements from the designer — see content-model.md |

## Functional requirements
- Professor can create/edit/delete all content types in EN and TH via /admin
- Live preview for every content type, in the selected language
- Drafts and version history; nothing is public until published
- Each language version of an item is published **independently**; visitors switch versions with the language toggle
- Fallback to the other language when a translation is missing — the item is still shown in its source language (badge only on activity detail pages — ADR-016)
- **Creative Projects** replaces "Literature" in the menu. Its overview links to the **Literature** and
  **Curating** sub-pages with "View all" buttons; those sub-pages stay off the side navigation.
- Everything works locally (`npm run dev`) with seeded real content from the CV; deployment comes later (developer, 2026-12-14)

## Non-goals
- Comments, user accounts for visitors, e-commerce

## Professor answers (from content-model.md open questions)
| # | Question | Answer | Date |
|---|---|---|---|
| 1 | Default language | **Thai** (`th`). Admin authoring starts in Thai. `/` falls back to `/th` when no cookie/Accept-Language match | 2026-12-14 |
| 2 | Thai date format | **Gregorian** (ค.ศ.) in both languages — `th-TH-u-ca-gregory` | 2026-12-14 |
| 3 | Publish per language? | **Yes, separately** — one document holds both language versions; each version is published on its own; the language toggle switches between them | 2026-12-14 |
| 4 | Thai-only posts on EN blog | **Show anyway**, both directions. (There is no blog in the Figma; applies to activities and all CV items) | 2026-12-14 |
| 5 | Publication detail pages | **Yes** → every publication has an individual page; list arrows open that page. DOI/URL remain available on the publication record for later use. | 2026-12-14 |
| 6 | Extra collections | **Follow Figma** → no teaching/lab collections. Figma adds Gallery and HopefullyHope Project | 2026-12-14 |
| 7 | Contact form / search | **Follow Figma** → neither is in the Figma; About shows email contacts. Search + form builder removed | 2026-12-14 |
| 8 | Bulk import | Delegated to the developer → **no BibTeX/ORCID integration**. The seed script loads the real CV content (ADR-014, ADR-017) | 2026-12-14 |
| 9 | Final feedback | Rename **Literature → Creative Projects** with sub-pages **Literature** and **Curating** | 2026-12-14 |

## Professor facts the build needs
- Author name variants (used to highlight the professor in author lists and for the CV import):
  `Pongponrat, K.` · `Kannapa Pongponrat` · `Chieochan, P. Kannapa` · `กาญจน์นภา พงศ์พนรัตน์`
- CV sections that need a home on the site (checked against the content model in T-003):
  Education · Academic experience / appointments · Research interests · Consultancy works & public lectures ·
  Academic publications · Literary works (books, translation) · Awards
- The CV itself (contains private contact details) is **not** committed — the repo is public.
