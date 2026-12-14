import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { Locale } from '@/i18n/locales'
import { localizedQuery } from '@/i18n/query'
import type { Entry } from '@/payload-types'
import type { CreativePageKey } from '@/utilities/pages'

const isCreativeEntry = (entry: Entry, page: CreativePageKey): boolean =>
  typeof entry.section === 'object' && entry.section.page === page

/** One published/draft Literature or Curating entry. */
export const getCreativeEntryById = async (
  id: number,
  page: CreativePageKey,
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
  return entry && isCreativeEntry(entry, page) ? entry : null
}

/** Published IDs for one Creative Projects detail route. */
export const getPublishedCreativeEntryIds = async (
  page: CreativePageKey,
): Promise<number[]> => {
  const payload = await getPayload({ config: configPromise })
  const { docs: sections } = await payload.find({
    collection: 'sections',
    draft: false,
    overrideAccess: false,
    where: { page: { equals: page } },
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
