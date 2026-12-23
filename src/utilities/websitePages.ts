import config from '@payload-config'
import { getPayload } from 'payload'
import { previewScope } from './previewSession'
import { cache } from 'react'
import type { Locale } from '@/i18n/locales'
import { localizedQuery, visitorText } from '@/i18n/query'
import { getGlobalLocalized } from './getGlobalLocalized'
import { pageTextsField, textPageKeys, type TextPageKey } from './pages'
import type { WebsitePage } from '@/payload-types'

// Never resurrect legacy data when a transferred page has been unpublished.
// Only the count is read with administrative access. Content respects published access.
export const websitePages = cache(async (locale: Locale, draft: boolean) => {
  const payload = await getPayload({ config })
  const scope = await previewScope(draft)
  const { docs } = await payload.find({
    collection: 'website-pages',
    ...localizedQuery(locale, draft && !scope),
    depth: 1,
    pagination: false,
  })
  const id = Number(scope?.match(/^website-pages-(\d+)$/)?.[1])
  if (id) {
    const edited = await payload.findByID({
      collection: 'website-pages',
      ...localizedQuery(locale, true),
      id,
      depth: 1,
      disableErrors: true,
    })
    if (edited) docs.push(edited)
  }
  if (docs.length || (await payload.count({ collection: 'website-pages' })).totalDocs) {
    return new Map(visitorText(docs, locale).map((doc) => [doc.page, doc]))
  }
  return null
})

export async function pageContent(key: TextPageKey, locale: Locale, draft: boolean) {
  const pages = await websitePages(locale, draft)
  if (pages) return pages.get(key)
  const legacy = await getGlobalLocalized('page-texts', locale, draft)
  return legacy?.[pageTextsField(key)] as Partial<WebsitePage> | undefined
}

export async function menuContent(locale: Locale, draft: boolean) {
  const pages = await websitePages(locale, draft)
  if (!pages) return getGlobalLocalized('page-texts', locale, draft)
  return Object.fromEntries(
    textPageKeys.map((key) => {
      const page = pages.get(key)
      return [
        pageTextsField(key),
        { title: page?.menuLabel?.trim() || page?.title, showInMenu: page?.showInMenu },
      ]
    }),
  )
}
