import type { Metadata } from 'next'
import { draftMode } from 'next/headers'

import type { LocaleParams } from '@/i18n/server'
import { isLocale, type Locale } from '@/i18n/locales'
import { getGlobalLocalized } from '@/utilities/getGlobalLocalized'
import { getServerSideURL } from '@/utilities/getURL'
import { pageLabels, pagePath, pageTextsField, type TextPageKey } from '@/utilities/pages'
import { buildMetadata, pickImage } from '@/utilities/seo'

/** Title + intro of a page from Page Texts (English label when the global is empty). */
export const getPageTexts = async (key: TextPageKey, locale: Locale, draft: boolean) => {
  const texts = await getGlobalLocalized('page-texts', locale, draft)
  const page = texts?.[pageTextsField(key)]
  return { title: page?.title || pageLabels[key].en, intro: page?.intro || null }
}

/**
 * `generateMetadata` of a text page: "{page title} | {site name}", description = the intro
 * (else the site description), alternates, Open Graph + Twitter (image: Site Settings sharing
 * image → portrait).
 *
 *   export const generateMetadata = ({ params }) => pageMetadata('education', params)
 */
export const pageMetadata = async (key: TextPageKey, params: LocaleParams): Promise<Metadata> => {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const { isEnabled: draft } = await draftMode()
  const [{ title, intro }, settings, profile] = await Promise.all([
    getPageTexts(key, locale, draft),
    getGlobalLocalized('site-settings', locale, draft),
    getGlobalLocalized('profile', locale, draft),
  ])
  return buildMetadata({
    locale,
    path: pagePath(key),
    title,
    description: intro ?? settings?.siteDescription,
    siteName: settings?.siteTitle,
    image: pickImage(getServerSideURL(), [settings?.ogImage, profile?.portrait]),
  })
}
