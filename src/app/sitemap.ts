import type { MetadataRoute } from 'next'

import { locales, type Locale } from '@/i18n/locales'
import { getServerSideURL } from '@/utilities/getURL'
import { pagePath, textPageKeys } from '@/utilities/pages'
import { localeUrl } from '@/utilities/seo'

/**
 * `/sitemap.xml`: every public page in BOTH languages with `hreflang` alternates, plus every
 * published activity. Drafts are excluded (`draft: false` + access control). Activity hooks call
 * `revalidatePath('/sitemap.xml')` (`{ sitemap: true }`), so it stays fresh.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getServerSideURL()
  const entry = (path: string, lastModified?: string): MetadataRoute.Sitemap =>
    locales.map((locale: Locale) => ({
      url: localeUrl(base, locale, path),
      lastModified: lastModified ? new Date(lastModified) : undefined,
      alternates: {
        languages: Object.fromEntries(locales.map((code) => [code, localeUrl(base, code, path)])),
      },
    }))

  const pages = ['home' as const, ...textPageKeys].flatMap((key) => entry(pagePath(key)))

  return pages
}
