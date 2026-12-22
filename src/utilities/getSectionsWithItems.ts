import configPromise from '@payload-config'
import { previewScope } from './previewSession'
import { getPayload } from 'payload'

import type { Locale } from '@/i18n/locales'
import { localizedQuery, visitorText } from '@/i18n/query'
import type { Activity, Entry, Publication, Section } from '@/payload-types'
import type { SectionPageKey } from '@/utilities/pages'

/** One list row. `kind` tells the page how to build the date line, meta line and download. */
export type SectionItem =
  | { kind: 'entry'; doc: Entry }
  | { kind: 'publication'; doc: Publication }
  | { kind: 'activity'; doc: Activity }

export type SectionWithItems = { section: Section; items: SectionItem[] }

/**
 * Everything a CV page shows: its sections in `sortOrder`, each with its items (content-model.md
 * → Rendering rules). Sections without visible items are left out, so `[]` means "show the empty
 * state". Items: activities newest `date` first, then publications by `-year, sortOrder`, then
 * entries by `-startYear, sortOrder`. Depth one populates the attachment.
 *
 *   const sections = await getSectionsWithItems('education', locale, draft)
 */
export const getSectionsWithItems = async (
  page: SectionPageKey,
  locale: Locale,
  draft: boolean,
): Promise<SectionWithItems[]> => {
  const payload = await getPayload({ config: configPromise })
  const scope = await previewScope(draft)
  const query = { ...localizedQuery(locale, draft && !scope), depth: 1, pagination: false } as const

  const { docs: sections } = await payload.find({
    collection: 'sections',
    ...query,
    where: { page: { equals: page } },
    sort: ['sortOrder', 'createdAt'],
  })
  if (!sections.length) return []

  const where = { section: { in: sections.map((section) => section.id) } }
  const [activities, publications, entries] = await Promise.all([
    page === 'consultancy'
      ? payload.find({ collection: 'activities', ...query, where, sort: '-date' })
      : null,
    page === 'publications'
      ? payload.find({ collection: 'publications', ...query, where, sort: ['-year', 'sortOrder'] })
      : null,
    page !== 'publications'
      ? payload.find({ collection: 'entries', ...query, where, sort: ['-startYear', 'sortOrder'] })
      : null,
  ])

  const items: SectionItem[] = [
    ...(activities?.docs ?? []).map((doc) => ({ kind: 'activity' as const, doc })),
    ...(publications?.docs ?? []).map((doc) => ({ kind: 'publication' as const, doc })),
    ...(entries?.docs ?? []).map((doc) => ({ kind: 'entry' as const, doc })),
  ]

  const match = scope?.match(/^(entries|publications|activities)-(\d+)$/)
  if (match) {
    const id = Number(match[2])
    const collection = match[1] as 'entries' | 'publications' | 'activities'
    const kind =
      collection === 'entries'
        ? 'entry'
        : collection === 'publications'
          ? 'publication'
          : 'activity'
    const doc = await payload.findByID({
      collection,
      id,
      ...localizedQuery(locale, true),
      depth: 1,
      disableErrors: true,
    })
    const index = items.findIndex((item) => item.kind === kind && item.doc.id === id)
    if (index >= 0) items.splice(index, 1)
    if (doc) items.splice(Math.max(0, index), 0, { kind, doc } as SectionItem)
  }
  const sectionId = (item: SectionItem) =>
    typeof item.doc.section === 'object' ? item.doc.section?.id : item.doc.section

  const rows = visitorText(items, locale)
  if (match || activities) {
    // Match the order of the public query after changing the year or order in a draft.
    rows.sort((a, b) => {
      if (a.kind === 'activity' && b.kind === 'activity') {
        const year = (doc: Activity) => doc.startYear ?? Number(doc.date?.slice(0, 4) || 0)
        return (
          year(b.doc) - year(a.doc) ||
          (a.doc.sortOrder ?? Infinity) - (b.doc.sortOrder ?? Infinity) ||
          (b.doc.date || '').localeCompare(a.doc.date || '')
        )
      }
      if (a.kind === 'activity') return -1
      if (b.kind === 'activity') return 1
      const yearA = a.kind === 'entry' ? a.doc.startYear : a.doc.year
      const yearB = b.kind === 'entry' ? b.doc.startYear : b.doc.year
      return (
        (yearB ?? Infinity) - (yearA ?? Infinity) ||
        (a.doc.sortOrder ?? Infinity) - (b.doc.sortOrder ?? Infinity)
      )
    })
  }
  return visitorText(sections, locale)
    .map((section) => ({
      section,
      items: rows.filter(
        (item) =>
          sectionId(item) === section.id &&
          (locale === 'th' ||
            item.doc.title?.trim() ||
            scope ===
              (item.kind === 'entry'
                ? 'entries'
                : item.kind === 'publication'
                  ? 'publications'
                  : 'activities') +
                '-' +
                item.doc.id),
      ),
    }))
    .filter(({ items }) => items.length > 0)
}
