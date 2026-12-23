import configPromise from '@payload-config'
import { previewScope } from './previewSession'
import { getPayload } from 'payload'

import type { Locale } from '@/i18n/locales'
import { localizedQuery, visitorText } from '@/i18n/query'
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
    ...localizedQuery(locale, draft && !(await previewScope(draft))),
    sort: '-publishedAt',
    limit,
    depth: 1,
  })
  return visitorText(docs, locale).filter((d) => d.title?.trim())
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

/**
 * `{ slug }` of every published activity, for `generateStaticParams`. Returns `[]` when the
 * database is unreachable (the page is then rendered on demand).
 */
export const getPublishedActivitySlugs = async (): Promise<string[]> => {
  try {
    const payload = await getPayload({ config: configPromise })
    const { docs } = await payload.find({
      collection: 'activities',
      draft: false,
      overrideAccess: false,
      limit: 1000,
      pagination: false,
      depth: 0,
      select: { slug: true },
    })
    return docs.map((doc) => doc.slug)
  } catch {
    return []
  }
}

/**
 * The activity body written in `locale` itself, WITHOUT fallback. Compare with the body shown on
 * the page (`fallbackBodySource`) to find out whether the visitor sees fallback text (ADR-016).
 */
export const getActivityOwnBody = async (
  id: number,
  locale: Locale,
  draft: boolean,
): Promise<Activity['body'] | null> => {
  const payload = await getPayload({ config: configPromise })
  const doc = await payload.findByID({
    collection: 'activities',
    id,
    ...localizedQuery(locale, draft),
    fallbackLocale: false,
    depth: 0,
    select: { body: true },
  })
  return doc.body ?? null
}
