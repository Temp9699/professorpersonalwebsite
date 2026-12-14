import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { Locale } from '@/i18n/locales'
import { localizedQuery } from '@/i18n/query'
import type { Publication } from '@/payload-types'

/** One published/draft publication for its detail page. */
export const getPublicationById = async (
  id: number,
  locale: Locale,
  draft: boolean,
): Promise<Publication | null> => {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'publications',
    ...localizedQuery(locale, draft),
    where: { id: { equals: id } },
    limit: 1,
    depth: 0,
  })
  return docs[0] ?? null
}

/** Published publication IDs for static detail paths. */
export const getPublishedPublicationIds = async (): Promise<number[]> => {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'publications',
    draft: false,
    overrideAccess: false,
    limit: 1000,
    pagination: false,
    depth: 0,
  })
  return docs.map((publication) => publication.id)
}
