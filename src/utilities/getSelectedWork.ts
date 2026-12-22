import configPromise from '@payload-config'
import { previewScope } from './previewSession'
import { getPayload } from 'payload'

import type { Locale } from '@/i18n/locales'
import { localizedQuery } from '@/i18n/query'
import type { Activity, Entry, HomePage, Publication } from '@/payload-types'
import { itemAnchorKey } from '@/utilities/itemFormat'
import {
  activityPath,
  creativeProjectEntryPath,
  pagePath,
  publicationPath,
  researchProjectPath,
  researchProjectSectionSortOrder,
  type SectionPageKey,
} from '@/utilities/pages'

type Common = {
  /** Where the arrow goes, without locale → pass to the locale-aware `Link`. */
  href: string
  /** Page the item lives on (activities: `consultancy`); for the "Publication · …" meta line. */
  page: SectionPageKey
  /** The professor's override for the grey meta line; `null` → build it from the item. */
  label: string | null
}

export type SelectedWorkItem = Common &
  (
    | { kind: 'publication'; doc: Publication }
    | { kind: 'entry'; doc: Entry }
    | { kind: 'activity'; doc: Activity }
  )

type Row = NonNullable<HomePage['selectedWork']>[number]

const resolve = (row: Row): SelectedWorkItem | null => {
  if (!row.item) return null
  const { relationTo, value } = row.item
  // Unpublished or deleted items stay unpopulated (an ID) → skip them.
  if (typeof value !== 'object' || value === null || value.deletedAt) return null
  const label = row.label || null

  switch (relationTo) {
    case 'activities': {
      const doc = value as Activity
      return { kind: 'activity', doc, label, page: 'consultancy', href: activityPath(doc.slug) }
    }
    case 'publications': {
      const doc = value as Publication
      return {
        kind: 'publication',
        doc,
        label,
        page: 'publications',
        href: publicationPath(doc.id),
      }
    }
    case 'entries': {
      const doc = value as Entry
      if (typeof doc.section !== 'object') return null
      const page = doc.section.page
      const href =
        page === 'research' && doc.section.sortOrder === researchProjectSectionSortOrder
          ? researchProjectPath(doc.id)
          : page === 'literature' || page === 'curating'
            ? creativeProjectEntryPath(page, doc.id)
            : `${pagePath(page)}#item-${itemAnchorKey('entry', doc.id)}`
      return { kind: 'entry', doc, label, page, href }
    }
  }
}

/**
 * Home → "Selected Work": the ordered items of the Home Page global, resolved to their page and
 * link target (activities, publications and supported entries → detail pages; unsupported entries
 * keep their list anchor). Items that are not visible (unpublished, deleted) are skipped.
 *
 *   const work = await getSelectedWork(locale, draft)
 *   work.map((item) => <Link href={item.href}>{item.doc.title}</Link>)
 */
export const getSelectedWork = async (
  locale: Locale,
  draft: boolean,
): Promise<SelectedWorkItem[]> => {
  const payload = await getPayload({ config: configPromise })
  // depth 2: item → entry → its section (for the page key).
  const home = await payload.findGlobal({
    slug: 'home-page',
    ...localizedQuery(
      locale,
      draft && (!(await previewScope(draft)) || (await previewScope(draft)) === 'home-page'),
    ),
    depth: 2,
  })
  return (home?.selectedWork ?? []).map(resolve).filter((item) => item !== null)
}
