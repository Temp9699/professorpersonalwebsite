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
