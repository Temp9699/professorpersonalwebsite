import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { Locale } from '@/i18n/locales'
import { localizedQuery } from '@/i18n/query'
import type { Entry } from '@/payload-types'
import { researchProjectSectionSortOrder } from '@/utilities/pages'

const isResearchProject = (entry: Entry): boolean =>
  typeof entry.section === 'object' &&
  entry.section.page === 'research' &&
  entry.section.sortOrder === researchProjectSectionSortOrder

/** One published/draft project entry, only when it belongs to the Selected Projects section. */
export const getResearchProjectById = async (
  id: number,
  locale: Locale,
  draft: boolean,
): Promise<Entry | null> => {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'entries',
    ...localizedQuery(locale, draft),
    where: { id: { equals: id } },
    limit: 1,
    depth: 1,
  })
  const entry = docs[0]
  return entry && isResearchProject(entry) ? entry : null
}

/** IDs for static project detail paths. */
export const getPublishedResearchProjectIds = async (): Promise<number[]> => {
  const payload = await getPayload({ config: configPromise })
  const { docs: sections } = await payload.find({
    collection: 'sections',
    draft: false,
    overrideAccess: false,
    where: {
      and: [
        { page: { equals: 'research' } },
        { sortOrder: { equals: researchProjectSectionSortOrder } },
      ],
    },
    limit: 100,
    pagination: false,
    depth: 0,
  })
  if (sections.length === 0) return []

  const { docs } = await payload.find({
    collection: 'entries',
    draft: false,
    overrideAccess: false,
    where: { section: { in: sections.map((section) => section.id) } },
    limit: 1000,
    pagination: false,
    depth: 0,
  })
  return docs.map((entry) => entry.id)
}
