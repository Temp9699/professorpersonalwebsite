import { seoPlugin } from '@payloadcms/plugin-seo'
import type { GenerateTitle, GenerateURL } from '@payloadcms/plugin-seo/types'
import type { Plugin } from 'payload'

import { isLocale, defaultLocale } from '@/i18n/locales'
import { localizePath } from '@/i18n/paths'
import { getServerSideURL } from '@/utilities/getURL'

type SeoDoc = { title?: string | null; slug?: string | null }

// SEO fields are added to collections by hand (see `src/collections/Activities`), so the plugin
// only provides the "generate" buttons in the admin.
const generateTitle: GenerateTitle<SeoDoc> = ({ doc }) => doc?.title || ''

const generateURL: GenerateURL<SeoDoc> = ({ doc, locale }) => {
  const lang = isLocale(locale) ? locale : defaultLocale
  const path = doc?.slug ? `/activities/${doc.slug}` : '/'
  return `${getServerSideURL()}${localizePath(lang, path)}`
}

export const plugins: Plugin[] = [seoPlugin({ generateTitle, generateURL })]
