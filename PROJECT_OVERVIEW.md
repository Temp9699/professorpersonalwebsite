# Project Overview and Handoff

## Admin redesign · 2026-12-23

Work is on codex/admin-redesign pending the owner’s final inspection. The latest feedback supersedes earlier plans for entry detail editors and two-way fallback. Use [the current ownership map](docs/admin-ownership.md), [editor guide](docs/admin-guide.md), [test evidence](docs/admin-verification.md) and [release procedure](docs/admin-release.md). For an existing installation, apply the schema safely and prepare missing pages before testing non-Home editors. Do not replace migrations or cut over without approval.

The admin displays inherited website values in editable fields. This includes Home identity and portrait, page headings and menu labels, sharing and footer settings, and English text on Thai pages. Inherited values stay linked to their source until the editor makes a change. The form change needs no schema migration.

The follow-up removes the affiliation line from the shared header, links Home's Selected Work to the exact published entry rows, and moves All Entries to the first dashboard card. Gallery uses Body for new photos, retaining the previous photo array and rendering for existing records. Appearance groups each role's color, font and numeric desktop pixel size. A protected sample page previews the draft in the real site styles. Font choices are additive schema fields for the five existing text roles. Pixel controls preserve existing stored scales and responsive behavior.

Payload now uses WebsitePages, Home and Appearance alongside the existing CV collections. Authenticated previews scope drafts to an editor. Entry links and downloads are separate. See ADR-027 for legacy routes, contact ownership and the language policy. 115 integration and 27 Chromium tests passed locally. The locale layout now uses request-time rendering to prevent stale output after rapid publish and restore. Include CMS query costs in staging performance checks. Thai review, professor acceptance, production migration choice, durable storage and email are open. Earlier session notes below describe the previous design.

> **MANDATORY UPDATE AFTER EVERY SESSION**
>
> Anyone or any AI agent working on this project **must update this file after every work session** before
> finishing. Add or revise facts about changed files, commands, verification, backlog status, decisions,
> risks, and remaining work. Do not rely on chat history as the source of truth.
>
> This file is the durable project handoff. It must remain accurate enough that a new person or agent can
> begin work without rereading the entire repository.

Last reviewed: 2026-12-23

## 1. Purpose of this document

This document explains:

- what the project is and who it serves;
- the product requirements and expected behavior;
- the technology stack and exact important versions;
- the repository and codebase structure;
- how to configure, run, seed, use, test, and deploy the project locally;
- how the Payload admin panel is intended to be used;
- the current verified state and known caveats;
- what has been completed, what is ongoing, and what remains;
- repository/Git/GitHub conventions;
- rules for keeping the project organized, clean, and maintainable.

Detailed requirements live in `docs/spec.md`, `docs/content-model.md`, `docs/i18n.md`, and
`docs/design-tokens.md`. Detailed task status lives in `docs/backlog.md`. Architectural decisions live in
`docs/decisions.md`. This file summarizes and connects those sources, but it does not replace them.

## 2. Project identity

The project is a bilingual Thai/English personal academic website for:

- **Assoc. Prof. Dr. Kannapa Pongponrat Chieochan**
- **รศ. ดร.กาญจน์นภา พงศ์พนรัตน์ เชี่ยวชาญ**
- Associate Professor in Sociology
- Director, Service Innovation Program (International Program)
- College of Innovation, Thammasat University

The site is personal and is not hosted or endorsed by the university.

The core product goal is for the professor to manage almost all content herself through Payload CMS:

- publications;
- CV entries;
- activities/talks/workshops;
- profile and biography;
- page titles and introductions;
- selected work on the home page;
- gallery;
- HopefullyHope project content;
- site settings;
- media and PDFs.

The professor needs live preview, drafts, version history, bilingual authoring, independent locale
publishing, and a non-technical admin experience.

## 3. Product requirements

### 3.1 Languages and routing

- Thai (`th`) is the default locale.
- English (`en`) is the second locale.
- Public URLs always include the locale:
  - `/th`
  - `/en`
  - `/th/about`
  - `/en/about`
- `/` redirects based on:
  1. the `NEXT_LOCALE` cookie;
  2. `Accept-Language`;
  3. Thai as the final default.
- The locale switcher keeps the current path and changes only the locale prefix.
- A missing translation falls back to the other locale.
- Public frontend queries explicitly pass:
  - `locale`;
  - opposite-language `fallbackLocale`;
  - `draft`;
  - access behavior appropriate to draft mode.

### 3.2 Publishing behavior

- Payload uses stable “publish specific locale” behavior.
- The main admin publish button publishes the active language only.
- “Publish both languages” is available from the button menu.
- A document is publicly visible once either language is published.
- Missing text in the other language falls back to the published language.
- Draft text from an unpublished language must not leak publicly.
- Shared/non-localized fields go live with whichever language is published.
- Unpublish hides both language versions.

### 3.3 Public site behavior

- The design is CV-style, not a blog/projects template.
- The desktop layout uses a sticky left “Contents” sidebar.
- Mobile/tablet uses a drawer-based contents menu.
- Page titles and structural labels follow the Figma design.
- List items have date, title, meta, and optional external/detail arrow.
- Empty sections and empty pages have explicit empty states.
- Activity, publication, Selected Projects, Literature, and Curating entries have individual detail routes.
- Publication list rows open `/publications/[id]`; the detail page currently shows the CMS title and
  “Content coming soon.”
- Selected Projects, Literature, and Curating entries open their own detail routes; their pages also
  currently show “Content coming soon.”
- The Literature and Curating pages have a Back button to Creative Projects.
- The Creative Projects overview keeps “View all” links to Literature and Curating; those sub-pages
  are intentionally absent from the Contents sidebar.
- The Curating seed has two sample entries.
- Creative Projects is the menu label for:
  - Literature;
  - Curating.
- The site must work in both locales.
- Thai typography uses `:lang(th)` overrides and taller line-heights.
- CMS text receives a `lang` attribute based on the script actually used.

### 3.4 Admin behavior

- The admin panel is available in English and Thai.
- Field labels and help text are bilingual.
- A localized title/authors/alt field can be valid when text exists in one language.
- The professor can save/publish a Thai-only or English-only item.
- The admin list shows a fallback title from the other language when necessary.
- “Create new” may create an autosave draft immediately; ghost drafts are hidden from list views.
- Media deletion is blocked while a file is referenced.
- Live preview includes the selected locale.
- The admin dashboard has a short bilingual welcome and links to the main content types.

### 3.5 Non-goals

The Figma and project requirements do not include:

- comments;
- visitor accounts;
- e-commerce;
- contact form;
- search;
- publication detail pages with full content (only the content-coming-soon shell is implemented);
- teaching/lab collections;
- a blog or template posts/pages system.

## 4. Technology stack

### 4.1 Runtime and framework

- Node.js 26 LTS (`.nvmrc`, `package.json` engines).
- Next.js 16.4.6 App Router.
- React / React DOM 19.2.9.
- TypeScript 5.7.3 in strict mode.
- Payload CMS 3.96.0.
- `@payloadcms/db-postgres` 3.96.0.
- `@payloadcms/next` 3.96.0.
- `@payloadcms/richtext-lexical` 3.96.0.
- `@payloadcms/live-preview-react` 3.96.0.
- `@payloadcms/plugin-seo` 3.96.0.
- `next-intl` 4.17.2.

### 4.2 Database and media

- PostgreSQL 16 locally.
- Host port: `5433`.
- Container database port: `5432`.
- Database name: `professorpersonalwebsite`.
- Local media currently uses `public/media`.
- Production storage adapters are deferred.

### 4.3 Styling and UI

- Tailwind CSS 4.1.18.
- `@tailwindcss/postcss` 4.1.18.
- `@tailwindcss/typography` 0.5.19.
- shadcn-style UI primitives.
- CSS custom properties and Tailwind `@theme`.
- `next/font/google`:
  - Tinos;
  - Noto Sans;
  - Noto Sans Thai.
- Lucide React icons.
- Lexical rich text.

### 4.4 Testing and tooling

- Vitest 4.1.12.
- Playwright 1.63.0.
- Testing Library React 16.3.0.
- ESLint 9.
- Prettier 3.
- `tsx` for TypeScript scripts.
- `sharp` 0.35.6.
- npm only; `package-lock.json` is authoritative.

## 5. Repository and codebase overview

### 5.1 Important root files

- `README.md`: short setup and seed overview.
- `CLAUDE.md`: project rules and commands for AI-assisted work.
- `AGENTS.md`: Next.js managed agent warning.
- `PROJECT_OVERVIEW.md`: this durable handoff.
- `package.json`: npm scripts and dependencies.
- `package-lock.json`: exact dependency lock.
- `next.config.ts`: Next.js, Payload, next-intl, image, and Turbopack configuration.
- `docker-compose.yml`: Node and PostgreSQL services.
- `Dockerfile`: Node 26 production image.
- `playwright.config.ts`: E2E configuration.
- `vitest.config.mts`: integration-test configuration.
- `tsconfig.json`: strict TypeScript paths and compiler options.
- `.env.example`: local environment template.
- `.gitignore`: private content, generated output, and local artifacts.
- `.gitattributes`: LF line endings and binary file rules.

### 5.2 Main source directories

```text
src/
  access/             Public/authenticated access helpers
  app/
    (frontend)/       Public Next.js routes and CSS
    (payload)/        Generated Payload admin/API routes — do not edit
    robots.ts         Robots metadata
    sitemap.ts        Sitemap generation
  collections/        Payload collections
  components/         Admin, media, locale, rich-text, and site components
  fields/             Shared field and validator helpers
  globals/            Payload globals
  hooks/              Revalidation and media-in-use hooks
  i18n/               Routing, messages, formatting, query, preview, and revalidation helpers
  migrations/         Existing template migration (pre-launch; deferred reset)
  plugins/            SEO plugin setup
  providers/          Theme/provider setup
  seed/               Real CV seed data and engine
  utilities/          Data helpers, formatting, metadata, SEO, paths, and UI helpers
  payload.config.ts   Payload configuration
  payload-types.ts    Generated types — never edit
  proxy.ts            Next.js 16 locale proxy
```

### 5.3 Public route files

Public routes live under `src/app/(frontend)/[locale]/`.

- `page.tsx`: Home.
- `about/page.tsx`: About.
- `education/page.tsx`: Education.
- `experience/page.tsx`: Academic Experience.
- `research/page.tsx`: Research & Projects.
- `consultancy/page.tsx`: Consultancy & Public Lectures.
- `publications/page.tsx`: Academic Publications.
- `publications/[id]/page.tsx`: Publication detail.
- `creative-projects/page.tsx`: Creative Projects overview.
- `creative-projects/literature/page.tsx`: Literature.
- `creative-projects/curating/page.tsx`: Curating.
- `creative-projects/[page]/[id]/page.tsx`: Literature/Curating entry detail.
- `awards/page.tsx`: Awards & Honors.
- `gallery/page.tsx`: Gallery.
- `hopefullyhope/page.tsx`: HopefullyHope.
- `activities/[slug]/page.tsx`: Activity detail.
- `research/projects/[id]/page.tsx`: Selected Projects detail.
- `not-found.tsx`: localized 404 UI.
- `[...rest]/page.tsx`: unknown localized paths → 404.

### 5.4 Collections

- `src/collections/Entries.ts`
- `src/collections/Publications.ts`
- `src/collections/Activities.ts`
- `src/collections/Sections.ts`
- `src/collections/Media.ts`
- `src/collections/Users/index.ts`

### 5.5 Globals

- `src/globals/Profile.ts`
- `src/globals/HomePage.ts`
- `src/globals/PageTexts.ts`
- `src/globals/Gallery.ts`
- `src/globals/HopefullyHope.ts`
- `src/globals/SiteSettings.ts`

### 5.6 Shared frontend helpers

Important helpers:

- `src/i18n/query.ts`: locale/fallback/draft query options.
- `src/i18n/paths.ts`: locale-prefixed paths and preview URLs.
- `src/i18n/revalidate.ts`: revalidate both locales.
- `src/i18n/format.ts`: date/year formatting.
- `src/i18n/textLang.ts`: determine the language of CMS text.
- `src/utilities/getSectionsWithItems.ts`: CV page data.
- `src/utilities/getActivities.ts`: recent activities/detail lookup.
- `src/utilities/getPublications.ts`: publication detail lookup and static IDs.
- `src/utilities/getCreativeEntries.ts`: Literature/Curating detail lookup and static IDs.
- `src/utilities/getResearchProjects.ts`: Selected Projects detail lookup and static IDs.
- `src/utilities/getGlobalLocalized.ts`: localized globals.
- `src/utilities/getSelectedWork.ts`: ordered home-page selected work.
- `src/utilities/itemFormat.ts`: date/meta/link/anchor formatters.
- `src/utilities/pageMetadata.ts`: page metadata.
- `src/utilities/seo.ts`: canonical, hreflang, Open Graph, and Twitter metadata.
- `src/utilities/pages.ts`: stable page keys and paths.

### 5.7 Tests

Integration tests live in `tests/int/`:

- access and content model;
- per-locale publishing;
- i18n routing/helpers;
- seed idempotency;
- item formatting;
- navigation;
- media-in-use guard;
- SEO;
- admin polish;
- API smoke test.

E2E tests live in `tests/e2e/`:

- locale redirect and switcher;
- basic admin dashboard/list/edit navigation.

## 6. Architecture and data flow

### 6.1 Public request flow

1. `src/proxy.ts` receives a public request.
2. next-intl determines or preserves the locale.
3. The `[locale]` route validates the locale and sets the request locale.
4. The route gets `draftMode()` state.
5. It calls typed data helpers.
6. Helpers call Payload’s Local API with:
   - locale;
   - opposite fallback locale;
   - draft state;
   - access behavior.
7. Server components render the site shell and page content.
8. The locale-aware `Link` component creates locale-prefixed internal URLs.

### 6.2 CMS save flow

1. The professor edits a collection/global in `/admin`.
2. Payload validates localized and structural fields.
3. A draft or published version is stored.
4. `afterChange` / `afterDelete` hooks revalidate affected paths in both locales.
5. Live preview uses the locale-aware preview route.
6. Public queries expose only published content unless draft mode is enabled by an authenticated preview.

### 6.3 Revalidation

- `revalidateLocalized()` revalidates the same path under `/th` and `/en`.
- Site-wide globals use layout revalidation.
- Activity changes revalidate:
  - activity detail;
  - Consultancy;
  - Home;
  - sitemap.
- Entry/publication changes revalidate their page and Home.
- Literature/Curating changes also revalidate the Creative Projects overview.
- Never-published drafts are skipped to avoid revalidation failures during autosave/create.

### 6.4 Localization

Localized fields are explicitly listed in `docs/content-model.md`.

Rules:

- do not localize structural fields such as DOI, year, URL, slug, relationships, or sort order;
- localized text uses `localized: true`;
- field labels/help text use bilingual objects;
- fallback is configured in every frontend query;
- `textLang()` determines the actual script language for `lang`;
- Thai UI text must be reviewed by a fluent Thai speaker.

## 7. Content model summary

### 7.1 Sections

Sections group items by page:

- education;
- experience;
- research;
- consultancy;
- publications;
- literature;
- curating;
- awards.

Sections have:

- localized title;
- page key;
- sort order.

### 7.2 Entries

Entries are CV rows:

- degree;
- position;
- research interest;
- project;
- consultancy;
- book;
- translation;
- award.

Fields include section, localized title/details/date text, start/end years, ongoing, external link, and
sort order.

### 7.3 Publications

Publications include:

- section;
- localized title/authors/citation;
- year;
- work language;
- indexing;
- DOI;
- URL;
- PDF;
- abstract;
- sort order.

### 7.4 Activities

Activities include:

- localized title, summary, subtitle, and rich-text body;
- shared ASCII slug;
- date;
- section;
- photos;
- SEO metadata;
- publishedAt.

### 7.5 Globals

- Profile: name, honorific, affiliation, tagline, portrait, role line, biography, contacts, footer email,
  CV.
- Home Page: ordered selected work and recent activity count.
- Page Texts: title, intro, and menu visibility for each text page.
- Gallery: ordered photos.
- HopefullyHope: rich text and photos.
- Site Settings: site title/description, sharing image, Thai calendar setting.

## 8. Local setup

### 8.1 Prerequisites

- Node.js 26.
- npm.
- Docker Desktop or compatible Docker engine.
- PostgreSQL 16 via Docker Compose.
- A local `.env` file.

Do not use pnpm or yarn for project work. The repository has npm scripts and `package-lock.json`.

### 8.2 Environment

Create `.env` from `.env.example` and supply local values:

- `DATABASE_URL`
- `PAYLOAD_SECRET`
- `NEXT_PUBLIC_SERVER_URL`
- `CRON_SECRET`
- `PREVIEW_SECRET`

Do not commit `.env`.

Do not read or print secret values into reports or documentation.

### 8.3 Start PostgreSQL

```bash
docker compose up -d postgres
```

The local database is exposed at host port `5433`.

### 8.4 Install and run

```bash
npm install
npm run dev
```

Open:

- `http://localhost:3000` — locale redirect
- `http://localhost:3000/th`
- `http://localhost:3000/en`
- `http://localhost:3000/admin`

If another dev server is already running for this directory, stop it before starting another.

### 8.5 Seed content

```bash
npm run seed
```

The seed:

- is idempotent;
- matches documents by stable keys;
- updates rather than duplicates;
- publishes content in both locales;
- reads ignored private seed input if present;
- uses placeholder portrait/emails otherwise;
- creates an admin user only when credentials are supplied.

Reset seeded collection documents:

```bash
npm run seed -- --reset
```

The reset never deletes users.

### 8.6 Build and run production locally

```bash
npm run build
npm start
```

The production build currently succeeds.

## 9. Commands

```bash
npm run dev                  # development server
npm run build                # production build
npm start                    # production server
npm run lint                 # ESLint
npx tsc --noEmit             # TypeScript check
npm run i18n:check           # message key parity
npm run test:int             # Vitest integration tests
npm run test:e2e             # Playwright E2E tests
npm run seed                 # seed real CV content
npm run seed -- --reset      # reset seeded documents then seed
npm run generate:types       # required after schema changes
npm run generate:importmap   # required after custom admin component changes
npm run payload -- migrate:create <name>
npm run payload -- migrate
```

There are legacy npm scripts that reference pnpm:

- `dev:prod`
- `ii`
- `reinstall`

Do not use those scripts until they are corrected. Use npm commands directly.

## 10. How to use the public site

### 10.1 Visitors

- Visit `/` to be redirected to Thai or English.
- Use the TH/EN pills to switch locale.
- Navigate through the Contents menu.
- Open activity detail pages from Home or Consultancy.
- Use external arrows for DOI, URL, email, or telephone links.
- On mobile/tablet, open the Contents drawer and close it with the close button, overlay, or Escape.

### 10.2 Professor/admin workflow

1. Open `/admin`.
2. Log in.
3. Switch admin UI language in account settings if needed.
4. Choose a content collection/global.
5. Create or edit content in the active language.
6. Use Live Preview to inspect the locale-prefixed public page.
7. Save draft.
8. Verify that an unpublished draft is not public.
9. Publish the active language or both languages.
10. Edit and republish as needed.
11. Delete content when appropriate.

Important admin UX:

- Publish in one language only if only one language has content.
- A missing language falls back to the published language.
- `Publish both languages` is in the publish button menu.
- Media that is still used cannot be deleted.
- A saved-but-unpublished item may appear as a draft snapshot in list status; the public site is governed
  by the published version.

## 11. GitHub repository overview

### 11.1 Current workspace status

The current workspace at `D:\professorpersonalwebsite` is a Git repository.

- `origin` is `https://github.com/Temp9699/professorpersonalwebsite.git`.
- On 2026-12-22, the local `task/admin-page-centric` branch and local `main` both pointed to `f936da6`.
- The working tree already had an uncommitted change in `src/components/AdminWelcome/index.tsx`
  that adds bilingual page cards linking to existing Payload globals and filtered collection lists.
  The About card links to Profile. The public About page also reads its title and intro from Page Texts.
- The architecture review changed only this handoff. T-021 remains open in `docs/backlog.md`.

The repository is public on GitHub under the `Temp9699` account. Production account ownership
and deployment ownership are still human decisions.

### 11.2 Repository conventions documented by the project

The project documentation expects:

- one backlog task at a time;
- branch names `task/<id>-<slug>`;
- Conventional Commits:
  - `feat:`
  - `fix:`
  - `chore:`
  - `test:`
  - `docs:`
- never force-push;
- never commit directly to `main`;
- never commit secrets;
- never commit private CV content or the private portrait;
- never edit generated Payload admin routes or generated types.

These conventions are verified against the repository's existing merge commits and branch naming.

### 11.3 GitHub and production ownership

The architecture decisions expect:

- production accounts in the professor’s name;
- Vercel hosting;
- Neon PostgreSQL;
- Vercel Blob media storage;
- Resend email;
- a production domain in the professor’s name.

These production items are deferred and require human/account decisions.

## 12. Current verified state

Verified during the architecture review on 2026-12-22 with Node.js 26.15.0 and npm 11.21.3:

- `node node_modules/typescript/bin/tsc --noEmit --incremental false` passed.
- `npm run i18n:check` passed with 31 keys in each catalog.
- `npm run lint` passed with four unused-argument warnings in the existing template migration.
- The npm commands warned about `enable-pre-post-scripts` in `.npmrc`.
- The production build, database-backed integration tests, and browser tests were outside this review.

Historical checks recorded on 2026-12-14:

- `npx tsc --noEmit`: passed.
- `npm run i18n:check`: passed; 31 keys in both catalogs.
- `npm run test:int`: 11 files, 110 tests passed.
- `npm run test:e2e`: 17 tests passed.
- `npm run build`: passed.
- `npm run lint`: 0 errors, 4 warnings in the existing template migration.

The production build generated both `/th` and `/en` routes and all public pages.

The current E2E suite is not yet the full T-022 acceptance suite.

## 13. Completed work

Completed from the backlog:

- T-000: scaffold and command verification.
- T-028: dependency security bumps and Node alignment.
- T-029: Figma PNG reference/crops.
- T-001: i18n foundation.
- T-002: template cleanup.
- T-003: CMS schema v2, live preview, revalidation.
- T-006: real CV seed.
- T-007: design tokens, fonts, shell, base components.
- T-010: Home.
- T-011: About and CV section pages.
- T-012: Creative Projects/Literature/Curating.
- T-013: Activity detail, Gallery, HopefullyHope, localized 404.
- T-031: admin polish follow-ups.
- T-020: SEO and metadata.
- 2026-12-14 follow-up: Thai-first admin priority, detail routes for publications/creative entries,
  Selected Work detail links, sample Curating entries, and animated mobile Contents drawer.

The implementation is substantially complete for localhost use.

## 14. Ongoing and remaining work

### 14.1 Todo

- **T-021: Accessibility & performance**
  - WCAG AA checks;
  - skip link and landmarks;
  - focus order and `lang`;
  - Lighthouse ≥ 90 for Home/About/Publications in Thai and English.

- **T-022: Complete E2E tests**
  - every public page in both locales;
  - mobile drawer;
  - activity detail;
  - admin create/live preview/draft/publish/edit/delete;
  - Thai-only publishing;
  - Selected Work ordering;
  - calendar switch.

- **T-030: Final verification and handover**
  - clean DB → seed → build/start → QA;
  - design review;
  - create `docs/local-setup.md` (not yet present);
  - create a bilingual `docs/admin-guide.md` (not yet present).

### 14.2 Human review

- **T-026: Real content and Thai review**
  - professor reviews seeded content;
  - fluent Thai speaker reviews AI-written Thai UI/help text.

### 14.3 Deferred

- **T-023: Production config**
  - Vercel/Neon/Blob/Resend;
  - fresh baseline migration;
  - complete `.env.example`.

- **T-024: Professor accounts and deployment**

- **T-027: Handover video/account transfer**

### 14.4 Proposed admin redesign (2026-12-22)

The professor's editing workflow should start from three areas: Entries, Website Pages, and Site
Settings. The proposal keeps Payload, the existing public routes, and the approved design defaults.
Build a bilingual editing workspace inside Payload with the corresponding public page preview open
by default. Use named page fields for text, photos, and style presets, and test a versioned document
per public page so it can be previewed and published independently. Keep genuinely shared content
linked to its source. Add an optional localized rich-text body to entries with detail pages and
versioned site-wide appearance settings.

The proposed pilot covers a publication and the About page before expanding to other content types.
Production preparation uses the existing Vercel, Neon, Blob, and Resend plan with separate staging
and production resources. Verify migrations, content and media import, draft isolation, and account
recovery before launch. The proposal is pending approval.

`docs/admin-redesign-implementation-brief.md` is the standalone implementation handoff for a new
coding session. It includes the phased work, acceptance cases, migration rules, and release rehearsal.

The page-centric HopefullyHope editor uses Body for new inline images. Its legacy standalone Photos field and
empty section are omitted from the editor; existing saved photos remain preserved and publicly rendered.

## 15. Known risks and caveats

### 15.1 Documentation/status conflicts

- `docs/progress.md` describes T-031 as “status: review,” while `docs/backlog.md` marks T-031 done.
- The current `docs/backlog.md` is the explicit task-status source of truth.

### 15.2 Generated and protected files

Never manually edit:

- `src/app/(payload)/`;
- `src/payload-types.ts`;
- `src/migrations/20261214_051313_initial.*` unless the one planned T-023 baseline reset is approved.

Payload import map and generated types must be regenerated after relevant schema/admin component changes.

### 15.3 Migration policy

- Local development uses Payload push mode.
- The existing template migration remains until the one-time T-023 baseline reset.
- Do not create migrations for normal local tasks.
- After the production baseline is established, never edit/delete committed migrations.

### 15.4 Dockerfile

The Dockerfile copies `.next/standalone`, but `next.config.ts` currently does not set
`output: 'standalone'`. The Dockerfile may need correction before container deployment.

### 15.5 Package-manager inconsistencies

The project is npm-only, but some legacy scripts and VS Code settings still mention pnpm:

- `package.json`: `dev:prod`, `ii`, and `reinstall`;
- `.vscode/settings.json`: `npm.packageManager: "pnpm"`.

Do not use the legacy pnpm scripts. Correct these inconsistencies only when they are in scope.

### 15.6 404 HTML language

The localized 404 UI renders correctly after hydration, but Next 16 server HTML for `notFound()` is
currently an error shell without `lang`. This is documented and remains a known issue.

### 15.7 Thai text

AI-written Thai admin labels/help text and UI text require fluent review. See
`docs/thai-review.md`.

### 15.8 Private content

The following are ignored and must remain private:

- `content-import/`;
- `design/frames/`;
- `figmadesign/`;
- `.env`.

Do not include private emails, credentials, portrait paths, or private JSON values in reports.

### 15.9 npm warnings

Current npm commands emit a warning about `enable-pre-post-scripts` in `.npmrc`. This is a warning,
not a current failure.

## 16. Rules for anyone working on this project

These rules apply to humans and AI agents.

### 16.1 Mandatory session update

- **Update `PROJECT_OVERVIEW.md` after every work session.**
- Update it before the session ends, even if no code changed.
- Record:
  - what changed;
  - current verification status;
  - backlog/status changes;
  - new risks or decisions;
  - remaining work;
  - any source-of-truth conflict.
- Do not assume that chat history or a previous agent’s report is durable.
- If a session cannot complete the update, clearly mark the document as stale and identify the missing
  information.

### 16.2 Read the right sources first

Before making changes:

1. read `CLAUDE.md`;
2. read `PROJECT_OVERVIEW.md`;
3. read the relevant task in `docs/backlog.md`;
4. read only the needed sections of `docs/spec.md`, `docs/content-model.md`, `docs/i18n.md`,
   `docs/design-tokens.md`, and `docs/decisions.md`;
5. inspect the current code and tests related to the task.

Do not reread the whole repository for a small task.

### 16.3 Preserve scope

- Work on one backlog task at a time.
- Do not fix unrelated pre-existing issues.
- Avoid unrelated refactoring, formatting, dependency, or documentation changes.
- If a task reveals a coupled bug, fix it only when necessary for correctness.
- If a new issue is not in scope, record it in the backlog or this document instead of silently changing it.

### 16.4 Keep the repository clean

- Keep files in their existing directories and follow existing naming patterns.
- Do not create scratch files in the repository.
- Use session artifacts or `.claude/tmp/` for throwaway scripts/screenshots.
- Remove temporary files when the task is complete.
- Do not leave dev servers or watchers running unless explicitly needed.
- Do not leave test reports or generated build output in the tracked worktree.
- Do not create duplicate documentation for a task already covered by an existing document.
- Keep line endings LF.
- Keep UTF-8 Thai text intact.
- Do not commit generated caches, build output, database files, secrets, private content, or screenshots
  containing private details.

### 16.5 Use npm only

- Use npm scripts and `npm install`.
- Use `npx` for direct tools.
- Do not use pnpm or yarn.
- Do not add a pnpm/yarn lockfile.
- Do not add dependencies without explicit approval.
- Record approved dependency changes in `docs/decisions.md`.

### 16.6 Follow localization rules

- Add UI text to both `src/i18n/messages/en.json` and `th.json`.
- Keep message keys identical.
- Run `npm run i18n:check`.
- Use locale-aware `Link`.
- Never hard-code `/en` or `/th` in components.
- Pass locale, fallback locale, and draft to every frontend Payload query.
- Use `textLang()` for CMS text `lang`.
- Keep localized fields exactly as documented.
- Flag AI-written Thai text for fluent review.

### 16.7 Follow Payload rules

- Public-facing collections/globals use drafts/autosave/versioning where specified.
- Access rules must remain restrictive.
- Every field needs a plain-language bilingual description when the schema requires it.
- Every collection sets use-as-title, default columns, and admin group.
- Live preview URLs include the locale.
- Revalidation covers both locales.
- After schema changes:
  - run `npm run generate:types`;
  - run `npm run generate:importmap` after custom admin components;
  - update `docs/content-model.md` and `docs/decisions.md` when appropriate.
- Never rename/remove fields or change `localized` without explicit human review.
- Never edit `src/payload-types.ts`.
- Never edit `src/app/(payload)/`.
- Do not create migrations for normal local tasks.

### 16.8 Follow design rules

- Use design tokens, not hard-coded colors, font sizes, line heights, or spacing.
- Use `:lang(th)` overrides for Thai typography.
- Preserve mobile-first behavior.
- Verify relevant breakpoints: 375, 768, 1024, 1440.
- Check both locales.
- Keep keyboard focus visible.
- Preserve semantic landmarks and accessible names.
- Use existing components and helpers before creating new ones.

### 16.9 Validate changes

For every change:

- run the smallest relevant test/check;
- run `npx tsc --noEmit`;
- run `npm run lint`;
- run `npm run i18n:check` when UI strings or i18n changed;
- run relevant integration tests;
- run `npm run build` for cross-cutting or route changes;
- run Playwright for public/admin behavior changes.

Do not claim a task is complete unless the applicable checks pass.

If a check fails:

- distinguish pre-existing warnings from regressions;
- do not hide or erase failures;
- fix the task-related failure;
- record unresolved pre-existing issues.

### 16.10 Documentation and decision discipline

- Update `docs/backlog.md` when task status changes.
- Update `docs/progress.md` with meaningful milestones.
- Append architectural decisions to `docs/decisions.md`.
- Update `docs/content-model.md` for schema changes.
- Update `docs/i18n.md` for i18n helper/routing changes.
- Update `docs/thai-review.md` for AI-written Thai text.
- Update `PROJECT_OVERVIEW.md` after every session.

Do not rewrite historical decisions; append corrections or addenda.

### 16.11 Git/GitHub discipline

If Git is available:

- verify the current branch before editing;
- use `task/<id>-<slug>` for backlog tasks;
- keep commits small and conventional;
- inspect `git diff` before finishing;
- never force-push;
- never commit to `main` directly;
- never amend commits unless explicitly requested;
- never reset or checkout destructively without explicit approval;
- do not commit `.env`, private content, secrets, generated caches, or build output.

If no Git repository is present:

- say so clearly;
- do not invent branch/commit/remote facts;
- preserve the working tree and report that Git status cannot be verified.

### 16.12 Security and privacy

- Never commit credentials or secrets.
- Never include secret values in chat, reports, or documentation.
- Never inspect private JSON values into a report.
- Never upload project code or private data to third-party systems.
- Never weaken access control.
- Never bypass drafts or published-only behavior.
- Never expose draft content through a public query.

### 16.13 Handoff quality

Before finishing:

- summarize what changed;
- list verification commands and results;
- list any unresolved warnings/failures;
- identify Thai text needing review;
- identify new risks or decisions;
- state what remains;
- update `PROJECT_OVERVIEW.md`;
- update relevant backlog/progress/decision docs.

## 17. First steps for a new person or agent

1. Read `PROJECT_OVERVIEW.md`.
2. Read `CLAUDE.md`.
3. Read `docs/backlog.md` and select one ready task.
4. Read the relevant requirements and architecture docs.
5. Check whether the workspace is a Git repository and verify the current branch.
6. Inspect the related code and tests.
7. Confirm local prerequisites and environment variables.
8. Start PostgreSQL and the dev server if needed.
9. Make only task-scoped changes.
10. Run the applicable checks.
11. Update all relevant documentation, including this file.

## 18. Session maintenance checklist

Use this checklist at the end of every session:

- [ ] `PROJECT_OVERVIEW.md` updated with the session’s changes.
- [ ] `docs/backlog.md` updated if task status changed.
- [ ] `docs/progress.md` updated for a meaningful milestone.
- [ ] `docs/decisions.md` appended if a decision was made.
- [ ] `docs/content-model.md` updated for schema changes.
- [ ] `docs/i18n.md` updated for routing/helper changes.
- [ ] `docs/thai-review.md` updated for AI-written Thai text.
- [ ] Relevant tests/checks run and results recorded.
- [ ] New warnings, failures, risks, and caveats recorded.
- [ ] Temporary files removed.
- [ ] No secrets/private data added to tracked files.
- [ ] Git status/branch reviewed if Git is available.
- [ ] Remaining work stated clearly.

## 19. Source-of-truth map

Use these files for specific information:

- `docs/spec.md`: product requirements, routes, professor answers.
- `docs/content-model.md`: Payload schema and rendering rules.
- `docs/i18n.md`: locale behavior and helper usage.
- `docs/design-tokens.md`: design tokens and breakpoints.
- `docs/backlog.md`: current task/status source.
- `docs/progress.md`: historical milestone narrative.
- `docs/decisions.md`: architecture decisions.
- `docs/thai-review.md`: AI-written Thai text requiring review.
- `package.json`: npm scripts and dependency declarations.
- `package-lock.json`: exact dependency versions.
- `src/payload.config.ts`: active Payload configuration.
- `src/payload-types.ts`: generated type reference only.
- `src/seed/content.ts`: real CV seed content.
- `tests/int/`: integration behavior and schema checks.
- `tests/e2e/`: browser behavior checks.

If documents conflict:

1. prefer executable code and fresh command output for implementation facts;
2. prefer `docs/backlog.md` for task status;
3. prefer `docs/content-model.md` and `docs/i18n.md` for schema/i18n behavior;
4. record the conflict explicitly in this file and/or `docs/progress.md`;
5. do not silently overwrite historical decisions.
