import { otherLocale, type Locale } from './locales'

export type LocalizedQueryOptions = {
  locale: Locale
  fallbackLocale: Locale
  draft: boolean
  overrideAccess: boolean
}

/**
 * Locale/draft options for EVERY frontend Payload Local API call. Spread it into the call:
 *
 *   const { isEnabled: draft } = await draftMode()
 *   payload.find({ collection: 'activities', ...localizedQuery(locale, draft), where })
 *
 * - `fallbackLocale` is the other language, so single-language items still render (ADR-012).
 * - `overrideAccess: draft` — public requests go through access control (published only);
 *   draft mode is only enabled by `/next/preview` for logged-in users, who may see drafts.
 *   The Local API defaults to `overrideAccess: true`, which would expose unpublished documents.
 */
export const localizedQuery = (locale: Locale, draft: boolean): LocalizedQueryOptions => ({
  locale,
  fallbackLocale: otherLocale(locale),
  draft,
  overrideAccess: draft,
})
