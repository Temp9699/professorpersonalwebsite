# Implementation brief for the professor’s website admin

## 1. Assignment

Implement the admin redesign in the existing `professorpersonalwebsite` checkout. Work as the developer responsible for the implementation, migration rehearsal, and verification. Use this brief as the project requirements and the live repository as the source of truth for the current implementation. Inspect the checkout, then build and verify the work in the phases below. If the repo is unavailable in the new chat, obtain access to the workspace before attempting edits.

The site is a Thai and English academic portfolio for Assoc. Prof. Dr. Kannapa Pongponrat Chieochan. The professor and developer are satisfied with the visitor experience. Keep the approved public layouts, default typography and colors, content, and existing links. The public changes requested here are editable page fields and appearance, plus richer content on existing or explicitly enabled detail pages.

The professor should be able to add a degree, update the About page, and publish an illustrated research write-up without knowing what a Payload collection, global, relationship, or slug is. Keep the daily workflow in one Payload admin with three primary destinations: **Entries**, **Website Pages**, and **Site Settings**. Put account controls and the Media Library in secondary navigation or in-context pickers.

## 2. Start with the live checkout

1. Check `git status --short --branch`, the current diff, and recent commits. The planning checkout had an in-progress `src/components/AdminWelcome/index.tsx` change on `task/admin-page-centric`. Check whether it is still present, reuse it where it helps, and preserve unrelated work. Follow the active branch conventions if you need to create a branch.
2. Read `AGENTS.md`, the relevant guides under `node_modules/next/dist/docs/`, `CLAUDE.md`, `PROJECT_OVERVIEW.md`, `docs/spec.md`, `docs/content-model.md`, `docs/i18n.md`, `docs/backlog.md`, and the relevant ADRs in `docs/decisions.md`. Verify framework behavior against the installed Next.js and Payload versions before writing code. Some older docs describe earlier template or worktree states.
3. Inventory the current public routes, editable fields, collection and global versions, and preview destinations. Create a mapping of public page → visible section → owner field or relationship → preview route → published paths affected. Include shared fields and direct entry points. This map is the basis of the page editor and migration.
4. Review `package.json`, Vitest setup, and Playwright config, then capture the baseline on a disposable local database. Record existing failures before changing behavior. Capture representative screenshots or compare against the approved local design exports if available. Use fixture media for any images you share.

### Repository orientation

| Concern | Starting point |
|---|---|
| Runtime | Next.js 16.4.6 App Router, React 19, strict TypeScript, Payload 3.96, PostgreSQL adapter, Node.js 26 and npm as of planning. Recheck `package.json` and the lockfile. |
| Public routes and shared UI | `src/app/(frontend)/[locale]/`, `src/components/site/`, and `src/app/(frontend)/globals.css`. The public site uses server components and the Payload Local API. |
| Admin and CMS configuration | `src/payload.config.ts`, `src/components/AdminWelcome/`, `src/components/AdminNav/`, and `src/utilities/admin.ts`. Payload’s Next route group is `src/app/(payload)/`. |
| Structured entries | `src/collections/Entries.ts`, `Publications.ts`, `Activities.ts`, `Sections.ts`, and `Media.ts`. A section’s page key and item relationships determine what most CV pages render. Publications and activities have their own fields and validation. |
| Page and shared content | `src/globals/`: Profile, Home Page, Page Texts, Gallery, HopefullyHope, and Site Settings. About reads both Profile and Page Texts. Home combines Profile, selected work, and recent activities. Page Texts currently groups several pages in one document and previews Home. |
| Localized reads and routes | `src/proxy.ts`, `src/i18n/`, `src/utilities/pages.ts`, `getGlobalLocalized.ts`, `getSectionsWithItems.ts`, `getSelectedWork.ts`, and detail query helpers. |
| Preview and invalidation | `src/utilities/localizedPreview.ts`, `src/app/(frontend)/next/preview/route.ts`, `src/components/LivePreviewListener/`, `src/hooks/revalidate.ts`, and `src/i18n/revalidate.ts`. The current server preview refreshes on saves. |
| Rich text and uploads | `src/fields/defaultLexical.ts`, `src/components/RichText/`, `src/components/Media/`, and `src/hooks/mediaInUse.ts`. Inspect the existing limited Lexical features, public rendering, and media deletion protection before extending them. |
| Data and tests | `scripts/seed.ts`, `src/seed/`, `src/migrations/`, `tests/int/`, `tests/e2e/`, `vitest.config.mts`, and `playwright.config.ts`. Private local import data is gitignored. |

## 3. Required editor behavior

### Entries

- Show a searchable list with type, public destination, date or year, and understandable publication status. Starting a new item asks for its type or starts from a type-specific list. Use human labels such as Publication, Research Project, Book, Degree, Position, Award, and Activity, based on the existing model. Reuse the type and relationship data already in the CMS.
- Tailor fields by type. A research project or position can have a start, an optional end, and an ongoing state. A publication needs its publication year and relevant bibliographic fields. A degree may need year-level precision and institution. Keep the existing date precision and text where known. Avoid inventing exact dates from year-only records. Validate ranges and ongoing state in both the admin and write path.
- Provide practical sections such as **Listing details** and **Full page**. Show the current public destination and explain entries that appear in more than one place. A list-only entry previews its containing section with the edited row easy to locate. An entry with a dedicated page can switch between listing and detail previews.
- Make draft, publish, unpublish, and remove available with clear consequences. Prefer a recoverable trash action using functionality supported by the installed version or a small tested alternative. An item in trash disappears from public listings, detail pages, and selected work. Explain when an item is in use and confirm permanent deletion where supported. Verify recovery, linked references, and invalidation across both languages.

### Website Pages

- List each editable public page by its visitor-facing name, with a direct link into that page’s editor. Organize fields in page order using labels like **Heading**, **Introduction**, **Portrait**, **Biography**, or **Gallery photos**. Include friendly image replacement and reordering where the existing page supports ordered content. Allow a choice of named text styles where requested, with the current role as the default.
- The public page shell and template determine layout. Retain its existing editable section order and component structure. In-context links can open the Entries view for items displayed on the page. Use the public renderer for preview so that the professor sees the same layouts, Thai typography, and responsive behavior as visitors.
- Aim for one versioned owned record per fixed page so title, intro, and page-owned content can be previewed and published together. Prototype a fixed-key page collection or reuse an equivalent repo pattern. Enforce one record per fixed page and keep route keys stable. Use references or clearly labeled edit actions for genuinely shared content. Preserve one source of truth for shared items such as the portrait and profile identity. Show affected pages when editing shared content. A route-specific preview or fixed-key document is preferable to a generic tabs edit screen that previews Home.
- Map Home, About, the CV section pages, Creative Projects and its two sub-pages, Gallery, and HopefullyHope. Distinguish a page heading, the menu label or visibility, and a section heading where the public implementation uses different sources. Preserve existing visible values when you migrate them. The website still works with existing documents and with absent optional fields.

### Site Settings

- Provide a dedicated **Appearance** editor inside Site Settings. Expose text size for roles such as page heading, section heading, body, caption, and navigation. Provide site colors for background, text, links, and accents. Keep the existing typography and color values as defaults, including the existing Thai size and spacing behavior. Reuse CSS variables and validate inputs server-side with supported roles, safe size ranges, and valid color values. Offer a named style preview, readable control labels, and contrast feedback for foreground/background pairs.
- Treat appearance as shared across languages. Preview its effect on representative public pages in either language and at desktop and phone widths. Save as a draft, apply with an explicit site-wide publish action, provide **Reset to defaults** as a draft action, and support restoring a previous version. Publishing refreshes affected public pages in both locales. Keep other current site settings working.

### Full detail-page editor

- Preserve existing publication, selected research project, literature, curating, and activity routes and identifiers. Give eligible documents a localized rich-text body. Reuse the existing Activity editor and renderer where useful. Use an explicit type or capability rule for full pages. If classification currently depends on a section sort value, retain compatibility and test changes to classification before exposing that order to editors.
- Default to the entry’s title as the page heading and a genuinely empty body. Use a writing prompt in the editor. Keep the existing localized public empty-state placeholder on eligible detail pages until a body is published. A new entry type gains a public detail link when its detail feature is enabled and the entry is published.
- Include a visible toolbar for headings, paragraphs, bold, italic, lists, quotes, links, and image insertion from the Media Library. Support captions, image alternative text, and file/PDF links. Reuse native Lexical features where available. Wire converters for every enabled node and test older rich-text content, pasted text, long Thai and English content, and media references. Keep simple formatting in the body and use Site Settings for overall typographic roles. Update the in-use media check to cover new inline uploads, published bodies, and saved drafts.

### Live preview, drafts, and language

- Every editor opens with the relevant preview visible on desktop. Offer a practical **Edit / Preview** layout on narrow screens. A desktop/tablet/phone control should change the preview frame dimensions while the editor remains usable. Update the preview when the entry type, page, or editable language changes.
- Reuse the authenticated preview endpoint and the real localized route. Keep preview destinations same-origin, with safe internal paths. Support a newly created draft once it has a stable record or a dedicated authenticated preview path. Locate the correct list row and preserve preview context on autosave. Use draft-save refresh initially, with a visible saved state and preserved focus/scroll. Profile any refresh lag before implementing a form-state overlay.
- Make edit language and admin interface language clear. Show **Saving draft**, **Draft saved**, **Published**, and any failure in terms the professor understands. Keep current publish-active-locale and publish-both behavior. An English draft must stay private while Thai is being published and vice versa. An existing published translation remains available as the live version when that language has pending changes. The other public locale falls back to published content only. Shared fields and document-level unpublish should follow the current verified Payload behavior. Expose only status distinctions the backend can establish.
- Public Local API reads must enforce published access and the language fallback rules. Reuse the localized query helpers and authenticated draft flow. Draft-only data, settings, and private upload URLs require appropriate protection. Exercise anonymous reads through the website and API. Update cache invalidation for previous and current destinations, Selected Work, shared layouts, and affected metadata or sitemap entries.

## 4. Build in phases

| Phase | Work and exit evidence |
|---|---|
| **0. Baseline and mapping** | Read the repo, inventory content ownership and URLs, identify existing draft and media behavior, run baseline checks on an isolated database, and sketch the three-section navigation plus edit/preview layout. Record what currently fails. |
| **1. Working pilot** | Add the three admin entry points. Implement one complete Publication workflow and the About editor. Verify open-by-default preview, bilingual editing, save/publish, a body with an image/link, and a portrait change. Reuse Payload’s document controls and hooks where feasible. Capture evidence and invite professor feedback when available. Keep independent work moving if feedback arrives later. |
| **2. Entries and detail pages** | Extend the working pattern to the remaining entry types and eligible detail pages. Test date rules, published fallbacks, list targets, trash/restore, selection links, old IDs/URLs, and media protection. |
| **3. Website Pages and appearance** | Extend the page editor across the current routes, migrate page-owned fields with compatibility reads where needed, and implement appearance, preview, and rollback. Compare the default public output against the baseline. |
| **4. Release rehearsal and handover** | Exercise the new schema and content transfer on an empty database and a disposable copy of existing data. Run the full quality protocol. Write setup and bilingual editing instructions, including rollback and password recovery. Prepare deployment artifacts or a runbook according to the release scope below. |

Use the pilot to prove the preview and publishing model before extracting a generic editor shell. The professor’s usability session should cover adding and publishing a publication, editing About, and previewing a font-size change. Record human sign-off separately from automated verification. Resolve routine reversible implementation choices in the code and document them. Confirm material product changes, irreversible data changes, and release actions that require authorization.

## 5. Code, migration, and workspace rules

- Keep one Next.js app and the existing Payload and PostgreSQL stack. Customize Payload’s supported dashboard, navigation, document views, fields, and actions. Keep built-in validation, access control, versions, and publishing where they fit the workflow. Use the real data paths for joins and localized reads. Add a narrowly scoped custom endpoint or document view only when the stock capability cannot express the agreed flow.
- Keep route components focused on orchestration and rendering. Put reusable policy, queries, validation, and path ownership in the existing homes. Prefer small components and typed config, clear names, and localized text. Reuse existing labels, the media picker, CMS field helpers, and design tokens. Keep code and dependency changes limited to the redesign. Use npm and align additions with pinned Payload packages. Follow repo instructions for installing new dependencies.
- Treat generated Payload admin files, import map, and `src/payload-types.ts` as generated output. Use `npm run generate:types` after schema changes and `npm run generate:importmap` when admin registrations change. Inspect generated diffs. Follow the repo guidance on Next-managed files. Protect unpublished content and keep secrets, private import data, contact details, and private media out of the repository and public artifacts.
- Preserve record IDs, stable route keys, slugs, relationship references, and current URLs. Keep the page/document ownership mapping explicit. Design content transfers to be rerunnable without duplication and to preserve both published locales, pending drafts, media, and references. If older version history cannot map cleanly to the new per-page model, preserve it through a read-only source or a documented backup and confirm the handling before any removal. Verify mapped rows and relationships against the originals. Use an additive cutover and postpone removing compatibility fields until the new data has been verified.
- Follow ADR-009 and T-023 for the legacy template migration. During local feature work, test against disposable PostgreSQL databases and keep the pre-launch baseline decision within authorized release scope. If the project is still pre-launch and baseline replacement is approved, generate and test a fresh baseline on empty PostgreSQL. If a live database already exists, prepare additive migrations from its actual schema. Preserve existing migrations and data in that case. Rehearse rollback on a copy before any production schema change. A code rollback alone cannot reverse a database or Blob change.
- Update `PROJECT_OVERVIEW.md` after each work session. Update the content model, localization guide, Thai review list, and backlog or decision log where facts changed. Use the repo’s naming and commit conventions. Preserve the user’s uncommitted changes. Make small commits or a draft PR when requested by the user.

## 6. Testing protocol

### Isolate the test environment

Run the dev server, integration tests, migrations, builds, seed, and Playwright against local or dedicated disposable resources. Confirm the database target privately before each write-heavy command. The Vitest global setup drops and recreates `cms_test`, and Playwright admin setup can write user records. The test database must be separate from production and the professor’s editing database. Fixture data must include both languages, a one-language-only item, a pending second-language translation, a referenced image or PDF, and meaningful pre-redesign records. Use ordinary `npm run seed` only where seed data is intended. `npm run seed -- --reset` deletes seeded documents and requires explicit authorization for the target.

### Run the repository checks

Use the actual scripts from the checkout. Typical order after configuration and schema edits:

```text
npm run generate:types                  # when schema changed
npm run generate:importmap              # when admin registrations changed
node node_modules/typescript/bin/tsc --noEmit --incremental false
npm run lint
npm run i18n:check
npm run test:int
npm run test:e2e
npm run build
npm start                              # smoke-test the built app against a safe database
git diff --check
```

Confirm which server the E2E suite actually hits. The default Playwright config may reuse a server on port 3000. Use the intended checkout and isolated data. Check lint exit code, build output, database safety, browser console errors, and failing network requests. Retest route entry points from a fresh browser session after publishing. Add targeted integration and Playwright coverage for the new workflows and leave unrelated tests intact.

### Required acceptance cases

| Case | Evidence required |
|---|---|
| **Navigation and labels** | `/admin` has exactly the three primary work areas. A professor can reach a named type or page directly. Test Thai and English UI and narrow layout, keyboard focus, and button labels. |
| **Structured entry** | Create a degree or project with appropriate dates, reject an end date before the start date, edit it, and verify the row on the correct page. Verify publication-specific fields have not changed behavior. |
| **Body editing** | Open a fresh eligible detail page, verify the empty default, add headings, a link, and an image with alt text and caption. Reopen the draft. Publish it and verify the existing detail URL and rendered body. Verify older activities and links still render. |
| **Preview behavior** | Preview is visible on editor open. Verify the right URL for About, CV lists, detail pages, and Site Settings. Switch locale and device, autosave, and refresh. Verify no preview data crosses accidentally between documents, locales, or anonymous visitors. |
| **Publishing isolation** | Publish Thai while an English draft exists. Public English shows its last published version or published Thai fallback as appropriate. Confirm the English draft stays private. Publish English, edit Thai, test the reverse, then exercise unpublish. Check list, detail, selected work, and anonymous API behavior where applicable. |
| **Page editing and shared fields** | Update About heading, intro, named text style, and portrait. Verify save/preview/publish scope. Check public navigation labels and visibility against baseline, and confirm only expected pages reflect a shared edit. |
| **Appearance** | Change font size and palette in a draft. Verify both locales in preview, existing public styles before publish, updated styles after publish, and reset or restore. Test contrast feedback and invalid values, and check phone widths for clipping or overflow. |
| **Remove and restore** | Trash an entry, confirm public list/detail/selected work behavior, restore it, and check draft or published state as designed. Test a media deletion blocked by a published body and a saved draft. |
| **Migration and regression** | Run transfer twice on a disposable copy. Verify counts, identities, locale data, fallbacks, media, ordering, and links. On an empty database verify clean startup and a production build. Check key public pages in both locales and responsive sizes against the captured baseline with default styles. |

Also do a short manual check of long Thai strings, alt text, responsive preview and keyboard use, error messages, refreshed published pages, and a failed save or upload. Review the new Thai copy with the project’s Thai reviewer when available. Keep sanitized screenshots or precise reproduction notes. Report runnable commands, actual results, and which checks need a human or a service account.

## 7. Deployment preparation and launch ownership

The redesign can be completed and rehearsed locally with deployment work still deferred. Follow the project’s existing ADR-011 plan when launch work is authorized. Prepare a runbook so a developer with the professor’s invitation can execute the release without changing the ownership model.

1. **Ownership.** The professor owns the registrar and domain, GitHub repository, Vercel project, and Resend account. Use the professor’s Vercel account for the Neon Marketplace integration and Blob stores. She uses `/admin` for daily editing and can invite the developer to the infrastructure accounts. Record billing, recovery, and renewal ownership. Verify current pricing, plan eligibility, collaboration limits, and domain renewal when selecting plans. A custom domain is optional for staging. Vercel Hobby is subject to its personal/non-commercial terms, and a multi-developer workflow may require Pro. Check Neon recovery retention and Blob usage as part of the plan.
2. **Isolate staging and production.** Import the repository into Vercel, use the Node major pinned by the project, and configure separate databases and media stores, app URLs, and Payload/preview secrets per environment. Use protected staging and test email behavior safely. Configure cloud variables explicitly, including the connection string expected by `DATABASE_URL`, the site URL, `PAYLOAD_SECRET`, `PREVIEW_SECRET`, and the storage and email credentials when adapters are enabled. Put example names and local setup steps in `.env.example` or the runbook using placeholders.
3. **Durable uploads and account recovery.** Replace local media storage in staging/production with the supported Payload Blob adapter. Move approved files with their references and verify image optimization, PDF links, draft asset access, and uploads larger than the platform’s server request allowance using the appropriate client-upload path. Add the Resend email adapter or approved equivalent. Verify the sending domain and a real password reset to the authorized test recipient.
4. **Rehearse release.** Verify a migration on a clean staging database and content transfer on a disposable copy. Confirm backups of PostgreSQL and media and rehearse restore. Apply production migrations as a controlled release step, then deploy the build. Use an isolated staging target for preview builds and migrations. Avoid automatic seed/reset against production. Connect the chosen domain and confirm login, HTTPS, canonical URLs, `/th`, `/en`, preview, uploads, publish, and password reset. Configure billing and usage alerts. Actual provisioning, account operations, spending, production data changes, and cutover require the appropriate owner access and authorization.

For current provider behavior, use official documentation at implementation time. [Vercel pricing](https://vercel.com/pricing) · [Vercel environments](https://vercel.com/docs/deployments/environments) · [Neon integration](https://neon.com/docs/guides/vercel-managed-integration) · [Payload storage](https://payloadcms.com/docs/upload/storage-adapters) · [Payload migrations](https://payloadcms.com/docs/database/migrations) · [Payload email](https://payloadcms.com/docs/email/overview)

## 8. Handover and completion evidence

- Deliver the implemented three-section admin, the working editors, and default previews. Include the final page ownership map and concise notes for future developers on extending an entry type, a rich-text feature, a page field, or a style role.
- Deliver the reproducible migration/transfer approach, regression tests, and results for the acceptance cases. Record the old routes and key data verified. Identify any outstanding runtime, service-account, or human review requirements.
- Deliver a short bilingual editor guide covering sign-in, add/edit/publish, one-language publishing, preview, images and alt text, trash and restore, appearance reset, and password recovery. Flag newly written Thai copy for fluent review. Include a staging-to-production runbook with ownership, backup, and rollback details.
- Summarize the actual diff, verification output, assumptions, and residual issues. Update the project handoff. Keep work in progress until the implementation and checks within your available scope are complete.

## 9. Suggested model and agent setup

Use **GPT-6.3 Astra** if available in the Codex picker, or the strongest coding model offered there, with **High** reasoning effort for the main implementation. Use **Extra High** if needed for a difficult migration or an unresolved locale-publishing or preview design. The editor, schema, preview, and publishing behavior share contracts, so one lead agent should own the writes and integration. Start with a publication and About as one end-to-end slice, and continue phase by phase in the same checkout.

If the user explicitly enables delegation, use one read-only reviewer after the pilot for accessibility, publish/preview edge cases, and migration or data-loss risks. Once the lead has stabilized the forms and field contracts, a separate agent can work on an agreed test or documentation file set. Keep schema and preview ownership with the lead and avoid overlapping edits. For a separate review, provide the exact branch or diff, this brief, and a list of acceptance cases to verify. Follow any active repository agent-role and model instructions where applicable.
