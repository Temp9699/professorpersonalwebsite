# Content Model

The latest appearance follow-up adds five optional font selectors to the versioned Appearance global. Existing size fields retain responsive scales, which the admin displays as desktop pixel values. The former shared affiliation and Gallery photos remain stored for legacy data preservation. Home Selected Work now links to the exact row on the appropriate page.

## Admin redesign · current model

[Ownership and preview map](admin-ownership.md) and ADR-027 supersede earlier routing, editor and localization notes below. Home stays a global. Each other fixed page has one website-pages document with an immutable key, localized heading and introduction, style settings and page-specific fields. Site-wide appearance is versioned. Others and Media save directly. Legacy globals retain their versions. Use the [transfer procedure](admin-release.md) before editing.

Entries, publications and activities keep their IDs, section relations and optional attachment actions. Web links and downloads work independently. Sort by newest year then smaller order value, with the activity date breaking remaining activity ties. Home’s recent activity uses first publication time. Contacts retain their About row IDs and array order. Former detail paths resolve to list anchors. English has no Thai fallback.

> Status: **v2 — derived from the approved Figma export** (`figmadesign/Page-1.png`, frames in `design/frames/`),
> the "Payload CMS handoff" note inside the Figma file (`design/frames/note-payload-cms-handoff.png`), the
> professor's answers (`docs/spec.md`) and her final feedback (Literature → **Creative Projects** with
> sub-pages **Literature** and **Curating**). Replaces the v1 draft (blog / projects / achievements), which
> did not match the design — see ADR-015.
> **L** = `localized: true`. Everything else is shared between languages.

## Design facts that drive the model
- The site is a **CV-style academic site**: a sticky left "Contents" sidebar (drawer on mobile), one page per CV
  area, and every list item has the same shape: *date line → title → meta line → optional arrow link*.
- Lists are grouped under **section headings** (e.g. Education → "Degrees", "Professional Development").
- **Activities** ("Recent Activity", "Lectures & Workshops"), **publications**, **Selected Projects**,
  **Literature**, and **Curating** entries have their own detail pages.
- Handoff note: *"Use English for navigation, page titles and section headings. In the Thai view, keep each
  work in its source language and show Thai body copy where available. In the English view, use the
  translated copy."* → titles/headings are still **localized fields**, but the Thai values default to the
  English text; works fall back to their source language.
- Handoff note: *"Store selected work as an ordered relationship. List the three most recent published posts
  by publication date. Keep the activity date in its own field."*
- Handoff note: *"Include alt text, captions and credits on images. Gallery photos and HopefullyHope project
  copy are pending."*

## Conventions
- **Slugs** (activities only): shared across locales, ASCII, generated from the English title, editable, unique.
- **Drafts + autosave + versions** on every collection/global that renders public content, except `media`,
  `sections` and `site-settings` (structural; changes apply immediately).
- **Labels and help text** are bilingual `{ en, th }`, written for a non-technical user.
- **Admin groups:** CV Content (Entries, Publications, Activities, Sections) · Pages (Profile, Home Page,
  Page Texts, Gallery, HopefullyHope, Site Settings) · Library (Media) · Admin (Users).
- **Years** are stored as Gregorian numbers. Display uses `formatYear` / `formatDate`, which honour the
  `site-settings.thaiCalendar` switch (Gregorian by default — professor answer 2; the Figma frames show
  Buddhist Era, so the switch lets her change it without a developer — ADR-016).

## Page keys (stable route keys)
| Key | Route (under `/[locale]`) | Content |
|---|---|---|
| `home` | `/` | Profile hero + Selected Work + Recent Activity |
| `about` | `/about` | Profile: role line, biography, contacts |
| `education` | `/education` | Sections of **entries** |
| `experience` | `/experience` | Sections of **entries** |
| `research` | `/research` | Sections of **entries** (Research Interests, Selected Projects) |
| `consultancy` | `/consultancy` | Sections of **activities** (Lectures & Workshops) and **entries** (Consultancy) |
| `publications` | `/publications` | Sections of **publications** (Journal Articles, Books & Chapters) |
| — | `/publications/[id]` | Publication detail (content coming soon) |
| `creative-projects` | `/creative-projects` | Overview: intro + the Literature and Curating sections (preview + links) |
| `literature` | `/creative-projects/literature` | Sections of **entries** (Original Writing, Translations) |
| — | `/creative-projects/literature/[id]` | Literature entry detail (content coming soon) |
| `curating` | `/creative-projects/curating` | Sections of **entries** (sample curating entries) |
| — | `/creative-projects/curating/[id]` | Curating entry detail (content coming soon) |
| `awards` | `/awards` | Sections of **entries** (Research, Awarded Literature) |
| `gallery` | `/gallery` | Gallery global |
| `hopefullyhope` | `/hopefullyhope` | HopefullyHope global |
| — | `/activities/[slug]` | Activity detail (sidebar highlights `consultancy`) |

Sidebar order: Home · About Me · Education · Academic Experience · Research & Projects · Consultancy & Public
Lectures · Academic Publications · **Creative Projects** · Awards & Honors ·
Gallery · HopefullyHope Project.

## Collections

### Sections (`sections`) — NEW
The headings that group items on a page ("Degrees", "Visiting Research", "Journal Articles" …).
`useAsTitle: title` · `defaultColumns: [title, page, sortOrder]` · sort `page`, `sortOrder`

| Field | Type | Req | L | Notes |
|---|---|---|---|---|
| title | text | ✅ | L | Section heading. Thai value defaults to the English heading (handoff note) |
| page | select (page keys that hold sections) | ✅ | | education · experience · research · consultancy · publications · literature · curating · awards |
| sortOrder | number | | | Lower first. Default 10 |

### Entries (`entries`) — NEW ("CV entries")
One row in a CV list: a degree, a position, a visiting post, a research interest, a project, a consultancy,
a book, a translation, an award, a curated exhibition.
`useAsTitle: title` · `defaultColumns: [title, section, startYear, _status]` · sort `-startYear`, `sortOrder`

| Field | Type | Req | L | Notes |
|---|---|---|---|---|
| section | relationship → sections | ✅ | | Admin filter shows sections grouped by page |
| title | text | ✅ | L | Thai view falls back to the English title (source language) |
| details | textarea (max 300) | | L | The grey meta line under the title |
| startYear | number | | | Gregorian, 1950 … current + 5. Empty for undated items (research interests) |
| endYear | number | | | ≥ startYear |
| ongoing | checkbox | | | Renders "Since 2019" / "ตั้งแต่ 2019" |
| dateText | text | | L | Optional override for odd dates, e.g. "2010 and 2011" |
| link | text (url) | | | Shows the → arrow |
| sortOrder | number (sidebar) | | | Tie-breaker / manual order inside a section |

### Publications (`publications`) — NEW
`useAsTitle: title` · `defaultColumns: [title, year, section, _status]` · sort `-year`, `sortOrder`

| Field | Type | Req | L | Notes |
|---|---|---|---|---|
| section | relationship → sections (page = publications) | ✅ | | Journal Articles / Books & Chapters / … |
| title | text | ✅ | L | Falls back to the other language |
| authors | text | ✅ | L | Citation-style string, e.g. "Pongponrat, K., & Ishii, K." |
| citation | text | | L | Venue + volume/pages, e.g. "Discover Sustainability, 7, 1421" |
| year | number | ✅ | | Gregorian; 1950 … current + 1 |
| language | select | ✅ | | Language of the work: Thai · English · Other |
| indexing | select | | | Q1 · Q2 · Q3 · Q4 · TCI 1 · TCI 2 · Other (admin only for now) |
| doi | text | | | Validate `^10\.\d{4,9}/\S+$`; renders the → arrow to `https://doi.org/…` |
| url | text (url) | | | Used when there is no DOI |
| pdf | upload → media | | | |
| abstract | textarea | | L | Not shown in the Figma lists; available for later |
| sortOrder | number (sidebar) | | | |

### Activities (`activities`) — NEW ("activity posts")
Talks, workshops, keynotes, panels. Listed on Home (3 most recent by `publishedAt`) and on
Consultancy → "Lectures & Workshops"; each has a detail page.
`useAsTitle: title` · `defaultColumns: [title, date, _status]` · sort `-date`

| Field | Type | Req | L | Notes |
|---|---|---|---|---|
| title | text | ✅ | L | |
| slug | slug | ✅ | | Shared, ASCII |
| date | date (day) | ✅ | | The activity date — its own field (handoff note) |
| section | relationship → sections (page = consultancy) | ✅ | | Default "Lectures & Workshops" |
| summary | text (max 160) | | L | Meta line in lists ("LEGO® SERIOUS PLAY® workshop") |
| subtitle | text (max 200) | | L | Line under the title on the detail page |
| body | richText (Lexical) | | L | Detail page copy |
| images | array → upload (media) | | | Optional photos on the detail page |
| publishedAt | date (sidebar) | | | Set automatically on first publish; Home sorts by this |
| meta | SEO fields (title, description, image) | | L | |

### Media (`media`) — TEMPLATE, ADAPT
`alt` (req, **L**), `caption` (**L**), `credit` (text). Images + PDF. Image sizes: portrait, gallery thumb,
gallery large, OG.

### Users — TEMPLATE
Admin login only. Admin UI language (EN/TH) chosen in account settings.

### Removed from the template (T-002)
Posts, Pages (layout builder), Categories, Search, Form Builder, Redirects, Nested Docs, template heros/blocks,
template seed endpoint. Nothing in the Figma needs them (professor answers 6 and 7: follow Figma).

## Globals (drafts + live preview unless noted)

### Profile (`profile`)
| Field | Type | L | Notes |
|---|---|---|---|
| name | text (req) | L | "กาญจน์นภา พงศ์พนรัตน์ เชี่ยวชาญ" / "Kannapa Pongponrat Chieochan" (sidebar, hero, footer) |
| honorific | text | L | "รองศาสตราจารย์ ดร." / "Associate Professor, Ph.D." (hero eyebrow) |
| affiliation | text | L | Top bar line: "วิทยาลัยนวัตกรรม มหาวิทยาลัยธรรมศาสตร์" / "College of Innovation · Thammasat University" |
| tagline | textarea (max 220) | L | Home hero paragraph |
| portrait | upload → media (req) | | Home + About |
| roleLine | textarea (max 200) | L | About page line under the name |
| biography | array (max 8) → heading (L), text (textarea, L) | | About → Biography |
| contacts | array → label (L), value (text), url (text) | | About → Contact (mailto:/https:) |
| footerEmail | text (email) | | Footer under the name |
| cv | upload → media (PDF) | L | Optional; not in the Figma, kept for later |

### Home Page (`home-page`)
| Field | Type | L | Notes |
|---|---|---|---|
| selectedWork | array (max 6) → item: relationship → [publications, entries, activities]; label (text, L, optional) | | **Ordered** (handoff note). `label` overrides the auto meta line ("Publication · Discover Sustainability, 2026") |
| recentActivityCount | number (1–6, default 3) | | Newest published activities by `publishedAt` |

### Page Texts (`page-texts`)
One group per page key (about, education, experience, research, consultancy, publications, creative-projects,
literature, curating, awards, gallery, hopefullyhope): `title` (L; Thai defaults to English), `intro` (L —
the line under the title), `showInMenu` (checkbox, default true). Sidebar labels use these titles.

### Gallery (`gallery`)
`photos`: array → image (upload, req). Caption/credit come from the media item. Empty → "No photos have been
published yet." (UI string).

### HopefullyHope (`hopefullyhope`)
`body` (richText, L). Add new images inside the body. The legacy `images` array is retained and rendered for
existing content, but is hidden from the page editor to avoid duplicate image workflows. Empty → "Project details
are forthcoming." (UI string).

### Site Settings (`site-settings`) — no drafts
`siteTitle` (L), `siteDescription` (L), `ogImage` (upload), `thaiCalendar` (select: gregorian · buddhist,
default gregorian).

## Rendering rules
- Section pages render each `sections` row of that page in `sortOrder`, with its items (entries,
  publications or activities that point to it). **Empty sections are hidden**; a page with no items shows
  the "Content coming soon" empty state.
- Item date line: entries → `dateText` ‖ "Since {startYear}" (ongoing) ‖ "{startYear}–{endYear}" ‖
  "{startYear}"; publications → year; activities → `formatDate(date)` ("4 Aug 2026" / "4 ส.ค. 2026").
- Arrow link: publications, Selected Projects, Literature and Curating entries → their own detail page;
  other entries → their `link` (external, new tab); activities → detail page.
- Selected Work links: activities, publications, Selected Projects, Literature and Curating entries → detail
  pages; other entries keep the list anchor.
- Fallback: every query passes `locale` + the opposite `fallbackLocale`. Fallback text gets the `lang` of its
  source language. A small "Available in Thai only" note shows **only on the activity detail page** when the
  body is fallback content (ADR-016). List items never show badges (the design keeps works in their source
  language).

## Live preview & revalidation
| Content | Live preview URL | Revalidate (both locales) |
|---|---|---|
| Entries, Sections | `/{locale}/{page of section}` | that page, `/` (selected work), `/creative-projects` if literature/curating |
| Publications | `/{locale}/publications` | `/publications`, `/` |
| Activities | `/{locale}/activities/{slug}` | detail, `/consultancy`, `/`, sitemap |
| Profile, Page Texts, Site Settings | `/{locale}` | layout (all pages) |
| Home Page | `/{locale}` | `/` |
| Gallery / HopefullyHope | `/{locale}/gallery` · `/{locale}/hopefullyhope` | that page |

## Implementation notes (T-003)
- Code: `src/collections/{Sections,Entries,Publications,Activities,Media}.ts`, `src/collections/Users`,
  `src/globals/*.ts`; page keys in `src/utilities/pages.ts`.
- Access: collections/globals with drafts → `read: authenticatedOrPublished`; without drafts (`sections`, `media`,
  `site-settings`) → `read: anyone` (they have no `_status`). All writes → `authenticated`.
- `sections.page` drives the admin filter: entries offer sections of every section page except publications;
  publications only `publications`; activities only `consultancy` (default = the first consultancy section by
  `sortOrder`, i.e. "Lectures & Workshops"). The server rejects a section of the wrong page.
- Activity slug: from the English title; editing in Thai never changes it; a new Thai-only activity gets
  `activity-YYYY-MM-DD`. `publishedAt` is set on the first publish and kept.
- DOI: a pasted `https://doi.org/…` link is stored as the bare `10.…` DOI.
- Media `caption` is plain text (L). Image sizes: `portrait` (800 w), `thumb` (480 w, admin thumbnail),
  `large` (1600 w), `og` (1200×630 crop). Uploads accept images and PDF.
- Page Texts: one admin tab per page; field names are camelCase (`creative-projects` → `creativeProjects`, see
  `pageTextsField`).
- Revalidation runs only for changes that can reach the public site (no drafts, published, or previously
  published) — ADR-023.

## Open questions
- None blocking. Decisions made on the professor's behalf are in ADR-015 – ADR-017; revisit after her review.
