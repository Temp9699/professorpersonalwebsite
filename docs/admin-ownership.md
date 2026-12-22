# Admin ownership and preview map

All site paths have both /th and /en prefixes. Page keys are stable. The dashboard and sidebar link to Entries (type and section lists), Website Pages (direct edit links) and Site Settings (shared controls). Media and account tools sit below. The document editor pairs the form and save controls with the public site in Payload's preview frame. On small screens use the preview toggle.

| Public path and preview | Visible content → editor | Also affects |
|---|---|---|
| / | Profile name, honorific, portrait, tagline. Home Page ordered selectedWork and recentActivityCount. Activities by publishedAt | Profile identity, affiliation and footer affect the whole layout |
| /about | About heading, introduction, roleLine, biography and contacts. Shared Profile name and portrait | Home and page share images use Profile |
| /education | Degrees, professional development → entries.section | Selected Work |
| /experience | Positions and visits → entries.section | Selected Work |
| /research | Interests and projects → entries.section | Selected Work and /research/projects/[id] for section order 20 |
| /consultancy | Lectures → activities.section. Consulting → entries.section | /activities/[slug], recent activity and Selected Work |
| /publications | Articles, books and chapters → publications.section | /publications/[id] and Selected Work |
| /creative-projects | Literature and Curating page titles and previews | Containing menu item |
| /creative-projects/literature | Writing and translations → entries.section | Overview, Selected Work and /creative-projects/literature/[id] |
| /creative-projects/curating | Exhibitions → entries.section | Overview, Selected Work and /creative-projects/curating/[id] |
| /awards | Honors → entries.section | Selected Work |
| /gallery | Gallery photos in array order → Media captions and credits | Shared Media |
| /hopefullyhope | Project body and images | Shared Media |
| All detail URLs above | Entry title and localized body, activity subtitle/date/images/meta | Lists, Home, sitemap and metadata |
| All layouts | Site Settings SEO and Thai calendar, Appearance typography and colors, Profile, menu | Both languages and all pages |

Each non-Home fixed page owns heading, introduction, heading style and where applicable menu label and visibility. Section headings and ordering are separate shared records. Home's menu label stays in the translation catalog. Literature and Curating stay off the menu. Empty headings retain the English defaults. List preview targets item-{kind}-{id}. Media alt text, caption and credit are shared by all uses.

Before transfer the page title, introduction and menu visibility come from Page Texts. About-specific fields come from Profile, Gallery and HopefullyHope from their respective globals. These sources and their versions remain in place. Sections, Media and general Site Settings originally save immediately. The other content editors use versioned drafts.
