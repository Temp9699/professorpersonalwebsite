import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { Locale } from '@/i18n/locales'
import { localizedQuery } from '@/i18n/query'
import type { Activity } from '@/payload-types'

/**
 * The newest activities by first-publish date (Home → "Recent Activity"; handoff note). In draft
 * mode, never-published drafts have no `publishedAt` and come first, so a new draft is easy to
 * preview. Relationships are not populated.
 *
 *   const home = await getGlobalLocalized('home-page', locale, draft)
 *   const recent = await getRecentActivities(locale, draft, home?.recentActivityCount ?? 3)
 */
export const getRecentActivities = async (
  locale: Locale,
  draft: boolean,
  limit: number,
): Promise<Activity[]> => {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'activities',
    ...localizedQuery(locale, draft),
    sort: '-publishedAt',
    limit,
    depth: 0,
  })
  return docs
}

/**
 * One activity for its detail page, with `images` and `meta.image` populated (`depth: 1`).
 * `null` → call `notFound()`. Drafts are only returned in draft mode.
 */
export const getActivityBySlug = async (
  slug: string,
  locale: Locale,
  draft: boolean,
): Promise<Activity | null> => {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'activities',
    ...localizedQuery(locale, draft),
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
  })
  return docs[0] ?? null
}
