# Progress log

Newest first. One entry per task or milestone: what changed, how it was verified, what is left.
The backlog (`docs/backlog.md`) holds status; this file holds the story.

## 2026-12-23 — Hide legacy HopefullyHope photos control
- Removed the empty Photos section from the Website Pages editor; new images belong in the rich-text Body.
  The hidden legacy field, its saved data, and public rendering remain intact. Branch: `codex/admin-redesign`.
- Verified with TypeScript, lint, and `git diff --check`.

## 2026-12-14 — T-003 Schema v2 + live preview + revalidation (branch `task/T-003-schema`)
- Collections `sections`, `entries`, `publications`, `activities`, `media`, `users`; globals `profile`, `home-page`,
  `page-texts`, `gallery`, `hopefullyhope`, `site-settings` per content-model v2, with bilingual labels and help
  text on every field, validation (DOI, years, end ≥ start, URLs, section of the right page), drafts + autosave,
  per-locale publishing, locale-prefixed live preview and revalidation of both locales (ADR-023).
- Data helpers for pages: `getSectionsWithItems`, `getRecentActivities`, `getActivityBySlug`,
  `getGlobalLocalized`, `getSelectedWork`, plus `textLang` (usage: `docs/i18n.md`). Admin dashboard welcome.
- Verified: tsc, lint (0 errors), i18n:check, test:int (65, incl. `tests/int/content.int.spec.ts` on the real
  config in schema `cms_test`), build; agent server: every collection/global opens (EN + TH admin), create
  pages redirect to the new draft. Local DB reset (ADR-009). Thai help text needs a fluent reviewer.
- Found and fixed: revalidating never-published drafts broke the admin create page of autosave collections.

## 2026-12-14 — T-002 Template cleanup (branch `task/T-002-cleanup`)
- Removed template Posts, Pages, Categories, blocks, heros, Header/Footer, search, form builder, redirects,
  nested docs, seed endpoint + images, sitemap routes, dead components/utilities; uninstalled the unused
  packages (ADR-022). Admin bar reduced to admin link + exit preview; rich text links external only.
- Verified: tsc, lint (0 errors), i18n:check, test:int (41), build; dev server `/admin`, `/th`, `/en` → 200.
  Local DB reset (ADR-009).

## 2026-12-14 — T-001 i18n foundation (branch `task/T-001-i18n`)
- Payload localization (`th` default, `en`, fallback) + admin UI in English/Thai; next-intl 4.17.2 routing under
  `[locale]` with `src/proxy.ts`; messages + `npm run i18n:check`; helpers in `src/i18n/` (usage: `docs/i18n.md`).
- Per-locale publishing: stable "publish specific locale" chosen over experimental `localizeStatus` (ADR-019).
- Template public routes deleted (approved); placeholder home + bare TH/EN switcher.
- Verified: tsc, lint (0 errors), i18n:check, test:int (41 tests), build, prod server (`/` → `/th` or `/en`,
  `/admin` in Thai), Playwright locale specs (3). Local DB reset for the new version columns (ADR-021).
- Left: 404 SSR shell lacks `lang` (ADR-020, T-013); dev server started before this change must be restarted.

## 2026-12-14 — T-000 + T-028 merged
- Scaffold verified: tsc, lint (0 errors), generate:types, test:int, build pass. Next 16.4.6 uses `src/proxy.ts` (ADR-018).
- sharp 0.35.6, vitest 4.1.12, engines node 26.x, Docker images node:26-alpine. npm audit: 10 remaining (upstream).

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

## 2026-12-14 — T-007 design tokens, fonts, layout shell (review)
- Tokens: `globals.css` (`@theme` colors/layout, per-locale type variables, `:lang(th)` overrides, `.type-*` classes);
  shadcn names alias the tokens, no dark mode. Fonts: Tinos, Noto Sans, Noto Sans Thai via `next/font/google`.
- Shell: `src/components/site/` (SiteShell, Sidebar, MobileNav drawer, NavList, SiteFooter, `nav.ts` config + active
  logic); LocaleSwitcher restyled as pills. Base components: PageHeader, SectionHeading, ItemList/ListItem, Button,
  BackLink, EmptyState, Portrait (all exported from `@/components/site`).
- Page-locale rule from the frames: in the English view item titles and the sidebar name are serif (Tinos), in the
  Thai view sans, even for English titles (`html[lang]` variables, not text language).
- Checked 375/768/1024/1440 in TH and EN with Playwright against the frames; drawer behaviour verified (focus trap, Esc,
  overlay, scroll lock, close on navigation). Minimal Profile + Page Texts data was created in the dev DB via the REST API.

## 2026-12-14 — T-010/T-011 fix round (review Minor items)
- Anchors are now `id="item-{kind}-{id}"` (kind = entry | publication | activity) via `itemAnchorKey`; selected-work links, docs and tests updated; the T-031 anchor item is removed.
- Home hero: portrait spans the tagline and button rows on mobile; hero name/lede sized from the frames (TH name 52px, EN 62px, lede 19px) with `--measure-hero-name` / `--measure-lede` tokens; portrait sits 40px inside the content edge on desktop.
- `NameWords` keeps each name word unbreakable (sidebar and hero). `--color-focus` (ink) replaces accent-strong for focus rings. Portrait widths are tokens (`w-portrait-home`, `w-portrait-about`). About biography uses `type-body`; About portrait raised 16px on desktop.
- Frame measurement note: the EN hero name measures ~62px in the frame (not 52); it was computed from the ink width of "Kannapa Pongponrat" (521px at 0.986 scale vs 404px at 48px).

## 2026-12-14 — T-010 Home + T-011 About and CV section pages (review)
- Home (`[locale]/page.tsx`): hero (portrait right; beside the tagline on mobile), Selected Work (label override or
  "<kind> · <detail>") and Recent Activity columns, each hidden when empty. About (`/about`): title, name, role line,
  portrait, Biography, Contact. `SectionPage` (`@/components/site`) serves education, experience, research,
  consultancy, publications, awards (T-012 can reuse it for literature/curating).
- Pure row formatters in `src/utilities/itemFormat.ts` (tests: `tests/int/itemFormat.int.spec.ts`); page metadata in
  `src/utilities/pageMetadata.ts`. `ListItem` now treats `mailto:`/`tel:` as plain links (no new tab).
- Known risk: `id="item-{id}"` uses per-table ids, so an entry and an activity on /consultancy could share an anchor.
- Screenshots: `.claude/tmp/screenshots/pages/{th,en}-{375,768,1440}-{home,about,education,...}.png`; no horizontal overflow.

## 2026-12-14 — T-012 Creative Projects + T-013 Activity detail, Gallery, HopefullyHope, 404 (review)
- `/creative-projects` (Page Texts intro + Literature and Curating previews, 3 items each, "View all" link, empty state per
  block), `/creative-projects/literature` and `/curating` reuse `SectionPage`. Sidebar parent/child highlight already came
  from `getActiveKeys` (verified in the browser); `/activities/*` highlights Consultancy.
- `/activities/[slug]`: date, title, subtitle, Lexical body (`.richtext` styles in globals.css), photos as `MediaFigure`
  (alt, caption, credit), Back to Home, "Available in {language} only" note only when the body is fallback (pure helper
  `fallbackBodySource` in `src/utilities/fallbackNote.ts`, test `tests/int/fallbackNote.int.spec.ts`; the page does one
  extra no-fallback query for the body). `generateStaticParams` (both locales), `notFound()` for unknown and draft.
  Verified with a temporary Thai-only activity (note shows in /en only; draft -> 404); it was deleted afterwards.
- Gallery (responsive 1/2/3 column figure grid), HopefullyHope (body + images), both with empty states. Localized 404 now
  uses `BackLink` and tokens inside the site shell.
- Selected Work anchor `/creative-projects/literature#item-entry-{id}` resolves; Home Recent Activity links return 200.
- Known (unchanged, ADR-020): the server HTML of a 404 is Next's error shell without `<html lang>`; the document `lang`
  is correct after hydration. Tried in dev and `next start`; fixing it needs the experimental `global-not-found` (no locale
  available there), so it is documented, not fixed.
- Screenshots: `.claude/tmp/screenshots/t012-013/{th,en}-{375,768,1440}-*.png`; no horizontal overflow.

## T-012/T-013 fix round (2026-12-14)
- Re-measured headings against desktop TH frames: h1 now 52px (was 44), h2 31px EN / 29px TH (was 26/24); mobile unchanged. Rendered "Tohoku beyond the Screen" = 555px, identical to the frame; "Research Interests" 226px vs 223px.
- Activity detail desktop: body 18px / lh 1.9 (TH 2.0) / 43rem measure, date 14px ink (`type-article-*`, `--measure-article`); mobile unchanged.
- `.richtext` now uses spacing/border tokens; BackLink is medium weight; unused import removed.
- Creative-projects "Curating" empty state already used the same EmptyState component as Gallery, so no change.
- Note: frame dates show the Buddhist year (2569) while the render follows the site-settings calendar (Gregorian by default).

## T-031 · Admin polish (2026-12-14) — status: review
- Title (and publication authors) need text in ONE language only: custom `validate` (`validateInAnyLocale`), `localized` unchanged, bilingual message; push dropped the NOT NULL silently (no prompt). Admin lists show the other-language title greyed with an `[EN]/[TH]` tag (custom `AdminTitleCell`; Payload's list view never falls back). Frontend types: titles are now optional → `?? ''`.
- Year range message rewritten (EN/TH). Admin sidebar order fixed by `AdminNav` (wraps `DefaultNav`, re-sorts groups: CV · Pages · Library · Admin).
- Media: `beforeDelete` hook blocks deleting a file used by Profile (portrait, CV), Gallery, HopefullyHope, Site Settings (sharing image), Activities (photos, SEO image), Publications (PDF); published AND draft versions are checked; names the places in the admin language. Seed `--reset` bypasses it with a context flag.
- Ghost drafts: Payload creates the autosave draft when "Create new" opens (confirmed, URL becomes `/…/ID`); lists now hide documents that were never published and have no title in either language (`baseListFilter: hideUntitledDrafts`). They are not deleted.
- Publish buttons: Payload i18n overrides ("Publish English version only" / "Publish both languages"; Thai "เผยแพร่เฉพาะฉบับ …" / "เผยแพร่ทั้งสองภาษา", also fixes "สถานที่/ตำแหน่งที่ตั้ง") + a help paragraph on the dashboard.
- Duplicate required messages: NOT reproducible on :3100 (publications, entries, activities incl. array rows, gallery; EN+TH admin) — one bubble per field; the toast lists field names only. No change made.
- `dateText` years +543 in the Thai view with the Buddhist calendar (`convertYearsInText`, 1900–2100 only); unit tests added.
- Tests: `tests/int/adminPolish.int.spec.ts`, `mediaInUse.int.spec.ts`, extended `itemFormat.int.spec.ts`.

### T-031 fix round
- Media delete no longer blocked by a photo removed from a never-published draft (published pass requires `_status: published`); int test added; checked in EN and TH admin. Media `alt` is now one-language-enough. `skipMediaInUseCheck` cannot be set over REST (verified). Sections list loads (its `baseListFilter` removed: no drafts). QA test media id 10 deleted; only the portrait remains.
- Admin-guide note: after "Publish [language] version only" the list may still say "Draft (has a published version)"/"ร่าง (มีรุ่นที่เผยแพร่แล้ว)"; this is Payload's per-language version snapshot, the page is live (see ADR-025 addendum).
