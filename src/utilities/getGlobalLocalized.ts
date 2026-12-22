import configPromise from '@payload-config'
import { getPayload, type DataFromGlobalSlug, type GlobalSlug } from 'payload'
import { previewScope } from './previewSession'
import { cache } from 'react'

import type { Locale } from '@/i18n/locales'
import { localizedQuery, visitorText } from '@/i18n/query'

/**
 * A global in the page language with fallback (uploads populated, `depth: 1`). Returns `null`
 * when it has never been published (public visitors) or never been saved — render the empty
 * state. Cached per request, so the layout and the page can both call it.
 *
 *   const profile = await getGlobalLocalized('profile', locale, draft)
 *   const settings = await getGlobalLocalized('site-settings', locale, draft)
 *   formatYear(2026, locale, settings?.thaiCalendar)
 */
export const getGlobalLocalized = cache(
  async <S extends GlobalSlug>(
    slug: S,
    locale: Locale,
    draft: boolean,
  ): Promise<DataFromGlobalSlug<S> | null> => {
    const payload = await getPayload({ config: configPromise })
    const scope = await previewScope(draft)
    if (scope && scope !== slug && !scope.startsWith(slug + '-')) draft = false
    const doc = await payload.findGlobal({ slug, ...localizedQuery(locale, draft), depth: 1 })
    // Payload returns `{}` (no `updatedAt`) when nothing visible exists yet.
    return doc && 'updatedAt' in doc && doc.updatedAt
      ? visitorText(doc as DataFromGlobalSlug<S>, locale)
      : null
  },
)
