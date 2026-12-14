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
