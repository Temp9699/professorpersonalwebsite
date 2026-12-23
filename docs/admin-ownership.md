# Admin ownership and preview map

The latest editor update removes the shared affiliation line and preserves the original stored affiliation. Home's Selected Work titles lead to internal anchors, with optional downloads still available. Add new Gallery images in Body. Existing Gallery photo relationships remain stored and visible on the website, with their older control hidden. Appearance uses its own authenticated sample route and offers font, color and desktop pixel controls. Size values retain the existing responsive scale in storage. The chosen font applies across both languages with Thai-capable fallback fonts.

All site paths have both /th and /en prefixes. Page keys are stable. The dashboard and sidebar link to Entries (type and section lists), Website Pages (direct edit links) and Site Settings (shared controls). Media and account tools sit below. The document editor pairs the form and save controls with the public site in Payload's preview frame. On small screens use the preview toggle.

| Public path and preview | Visible content → editor | Also affects |
|---|---|---|
| / | Home overrides for name, academic title, portrait, introduction and section headings, with style and size controls. Ordered selectedWork and recentActivityCount. Activities by publishedAt | Home identity affects the whole layout |
| /about | About heading, introduction, roleLine, biography and contacts. Contacts is an Entries shortcut to About rows with optional web links and downloads | Shared name and portrait follow Home |
| /education | Degrees, professional development → entries.section | Selected Work |
| /experience | Positions and visits → entries.section | Selected Work |
| /research | Interests and projects → entries.section | Selected Work and /research/projects/[id] for section order 20 |
| /consultancy | Lectures → activities.section. Consulting → entries.section | /activities/[slug], recent activity and Selected Work |
| /publications | Articles, books and chapters → publications.section | /publications/[id] and Selected Work |
| /creative-projects | Literature and Curating page titles and previews | Containing menu item |
| /creative-projects/literature | Writing and translations → entries.section | Overview, Selected Work and /creative-projects/literature/[id] |
| /creative-projects/curating | Exhibitions → entries.section | Overview, Selected Work and /creative-projects/curating/[id] |
| /awards | Honors → entries.section | Selected Work |
| /gallery | Gallery body with inline images. Existing legacy photos retain their array order and rendering. | Shared Media |
| /hopefullyhope | Project body; add new images inside Body. Previously saved standalone photos remain displayed for compatibility but are no longer editable here. | Shared Media |
| Former detail URLs above | Redirect to the published list row by ID or retained slug | Old bookmarks remain usable |
| All layouts | Others for site name, search description, footer email and Thai calendar. Appearance for typography and colors. Home identity and page menu fields | Both languages and all pages |

Each non-Home fixed page owns heading, introduction, heading style and where applicable menu label and visibility. Section headings and ordering are separate shared records. Home's menu label stays in the translation catalog. Literature and Curating stay off the menu. Empty headings retain the English defaults. List preview targets item-{kind}-{id}. Media alt text, caption and credit are shared by all uses.

Before transfer the page title, introduction and menu visibility come from Page Texts. About-specific fields come from Profile, Gallery and HopefullyHope from their respective globals. These sources and their versions remain in place. Sections, Media and general Site Settings originally save immediately. The other content editors use versioned drafts.

## Current behavior and extension points

The feedback on entry rows supersedes ADR-026. CV entries, activities and publications share ListItem. A web link opens the title in a new tab. A file adds an independent download control. Existing publication DOIs remain a fallback. Empty rows of actions have plain titles. The obsolete detail fields remain stored for compatibility. Original contact URLs remain off the rendered page until explicitly entered as a new link. Contacts use the About draft and array order.

- For an entry type, prefer a new Section on an eligible page. For a new collection also wire the union and queries in getSectionsWithItems and getSelectedWork, itemFormat, role labels, EntryPreview, localizedPreview, mediaInUse, trash policy, public access and revalidation.
- For a fixed page field, update WebsitePages, pageContent and the consuming component. New keys also need pages.ts, transferPages, routing, menu and migration coverage. A rerun skips existing documents, so use a separate migration for any required backfill.
- For rich text, align the configured Lexical features with the public renderer. Cover nested upload IDs in both published access and deletion guards. Test a draft, publish, both languages and anonymous reads.
- For a style role, update utilities/appearance.ts, the samples and CSS tokens. Match the existing default rendering and test invalid input, contrast, reset and both locales. Regenerate Payload types and the import map after relevant changes.
