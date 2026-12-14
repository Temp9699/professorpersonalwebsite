import type { Where } from 'payload'

/** Admin sidebar groups (content-model.md → Conventions). */
export const adminGroups = {
  cv: { en: 'CV Content', th: 'เนื้อหาประวัติผลงาน' },
  pages: { en: 'Pages', th: 'หน้าเว็บ' },
  library: { en: 'Library', th: 'คลังไฟล์' },
  admin: { en: 'Admin', th: 'ผู้ดูแลระบบ' },
}

/** Versions for every collection that renders public content (CLAUDE.md). */
export const draftVersions = {
  drafts: { autosave: { interval: 100 } },
  maxPerDoc: 50,
} as const

/** Same for globals (Payload calls the limit `max` there). */
export const globalDraftVersions = {
  drafts: { autosave: { interval: 100 } },
  max: 50,
} as const

/**
 * Hides "ghost" drafts from the admin lists (T-031, ADR-025). Autosave creates a draft the moment
 * "Create new" opens; if the professor leaves without typing, that empty draft would clutter the
 * list. A document is listed when it was published, or has a title in at least one language.
 * (Payload cannot skip the first autosave, and we never delete data automatically.)
 */
export const hideUntitledDrafts = (): Where => ({
  or: [
    { _status: { equals: 'published' } },
    { 'title.th': { exists: true } },
    { 'title.en': { exists: true } },
  ],
})
