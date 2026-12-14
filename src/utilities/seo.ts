import type { Metadata } from 'next'

import { locales, otherLocale, type Locale } from '@/i18n/locales'
import { localizePath } from '@/i18n/paths'
import type { Media } from '@/payload-types'
import { getServerSideURL } from '@/utilities/getURL'

/** Open Graph locale code of a site locale (`th` → `th_TH`). */
export const ogLocale = (locale: Locale): string => (locale === 'th' ? 'th_TH' : 'en_US')

const trimSlash = (value: string) => value.replace(/\/+$/, '')

/** Absolute URL of a localized site path: `localeUrl('https://x.com', 'th', '/about')` → `https://x.com/th/about`. */
export const localeUrl = (base: string, locale: Locale, path = '/'): string =>
  `${trimSlash(base)}${localizePath(locale, path)}`

/**
 * `alternates` of a page: self-canonical, one `hreflang` per locale and `x-default` → the
 * redirecting root `/` (docs/i18n.md → SEO). `path` has no locale prefix: `/about`, `/activities/{slug}`.
 */
export const buildAlternates = (
  base: string,
  locale: Locale,
  path = '/',
): NonNullable<Metadata['alternates']> => ({
  canonical: localeUrl(base, locale, path),
  languages: {
    ...Object.fromEntries(locales.map((code) => [code, localeUrl(base, code, path)])),
    'x-default': `${trimSlash(base)}/`,
  },
})

/** Absolute URL of an uploaded image (prefers the 1200px-ish `og`-friendly size when present). */
export const absoluteMediaUrl = (base: string, image: number | Media | null | undefined) => {
  if (!image || typeof image !== 'object' || !image.url) return null
  return /^https?:\/\//.test(image.url) ? image.url : `${trimSlash(base)}${image.url}`
}

/** The first usable image of the list, as an Open Graph / Twitter image. */
export const pickImage = (
  base: string,
  candidates: Array<number | Media | null | undefined>,
): { url: string; alt?: string; width?: number; height?: number } | null => {
  for (const candidate of candidates) {
    const url = absoluteMediaUrl(base, candidate)
    if (url && typeof candidate === 'object' && candidate) {
      return {
        url,
        alt: candidate.alt || undefined,
        width: candidate.width || undefined,
        height: candidate.height || undefined,
      }
    }
  }
  return null
}

export type SeoInput = {
  locale: Locale
  /** Site path without locale. */
  path: string
  /** Page title; the site name is appended unless `absoluteTitle` is set. */
  title?: string | null
  /** Use `title` as is (home page). */
  absoluteTitle?: boolean
  description?: string | null
  siteName?: string | null
  image?: ReturnType<typeof pickImage>
  type?: 'website' | 'article'
  publishedTime?: string | null
  modifiedTime?: string | null
  base?: string
}

/** Complete `Metadata` (title, description, alternates, Open Graph, Twitter) of one page. */
export const buildMetadata = ({
  locale,
  path,
  title,
  absoluteTitle,
  description,
  siteName,
  image,
  type = 'website',
  publishedTime,
  modifiedTime,
  base = getServerSideURL(),
}: SeoInput): Metadata => {
  const fullTitle = title && siteName && !absoluteTitle ? `${title} | ${siteName}` : title || siteName || undefined
  const images = image ? [image] : undefined
  const url = localeUrl(base, locale, path)
  return {
    title: fullTitle ? { absolute: fullTitle } : undefined,
    description: description || undefined,
    alternates: buildAlternates(base, locale, path),
    openGraph: {
      type,
      url,
      title: fullTitle,
      description: description || undefined,
      siteName: siteName || undefined,
      locale: ogLocale(locale),
      alternateLocale: [ogLocale(otherLocale(locale))],
      images,
      ...(type === 'article'
        ? { publishedTime: publishedTime || undefined, modifiedTime: modifiedTime || undefined }
        : {}),
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title: fullTitle,
      description: description || undefined,
      images: image ? [image.url] : undefined,
    },
  }
}
