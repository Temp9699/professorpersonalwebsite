import { type Locale } from './locales'

export type LocalizedQueryOptions = {
  locale: Locale
  fallbackLocale: Locale | false
  draft: boolean
  overrideAccess: boolean
}

/**
 * Locale/draft options for EVERY frontend Payload Local API call. Spread it into the call:
 *
 *   const { isEnabled: draft } = await draftMode()
 *   payload.find({ collection: 'activities', ...localizedQuery(locale, draft), where })
 *
 * - `fallbackLocale` allows English on Thai pages only.
 * - `overrideAccess: draft` — public requests go through access control (published only);
 *   draft mode is only enabled by `/next/preview` for logged-in users, who may see drafts.
 *   The Local API defaults to `overrideAccess: true`, which would expose unpublished documents.
 */
export const localizedQuery = (locale: Locale, draft: boolean): LocalizedQueryOptions => ({
  locale,
  fallbackLocale: locale === 'th' ? 'en' : false,
  draft,
  overrideAccess: draft,
})

// Older imports include mixed-language values even in English fields.
// Remove Thai text from the English presentation without modifying stored records or URLs.
export function visitorText<T>(data: T, locale: Locale): T {
  if (locale === 'th') return data
  return JSON.parse(
    JSON.stringify(data, (key, value) => {
      if (
        typeof value === 'string' &&
        !['url', 'href', 'filename', 'link', 'slug', 'doi', 'id'].includes(key) &&
        /[\u0e00-\u0e7f]/.test(value)
      ) {
        return value
          .replace(/\s*\([^()]*[\u0e00-\u0e7f][^()]*\)/g, '')
          .replace(/[\u0e00-\u0e7f]+/g, '')
          .trim()
      }
      return value
    }),
  ) as T
}
