import {
  createLocalReq,
  initTransaction,
  commitTransaction,
  killTransaction,
  type Payload,
} from 'payload'
import { isDeepStrictEqual } from 'node:util'
import { pageTextsField, textPageKeys, type TextPageKey } from './pages'
import type { WebsitePage } from '@/payload-types'

/** Additive, atomic cutover. Never overwrite a professor's subsequent edits. */
export async function transferPages(payload: Payload) {
  const req = await createLocalReq({ context: { disableRevalidate: true } }, payload)
  if (!(await initTransaction(req))) throw Error('Page transfer requires a transaction')
  try {
    const existing = await payload.find({
      collection: 'website-pages',
      req,
      draft: true,
      pagination: false,
      depth: 0,
    })
    const keys = new Set(existing.docs.map((d) => d.page))
    const read = async (locale: 'th' | 'en', draft: boolean) => {
      const options = {
        req,
        locale,
        draft,
        depth: 0,
        fallbackLocale: false as const,
        overrideAccess: draft,
      }
      const texts = await payload.findGlobal({ ...options, slug: 'page-texts' })
      const profile = await payload.findGlobal({ ...options, slug: 'profile' })
      const gallery = await payload.findGlobal({ ...options, slug: 'gallery' })
      const hope = await payload.findGlobal({ ...options, slug: 'hopefullyhope' })
      return (page: TextPageKey): Partial<WebsitePage> => ({
        page,
        ...texts?.[pageTextsField(page)],
        ...(page === 'about'
          ? {
              roleLine: profile?.roleLine,
              biography: profile?.biography,
              contacts:
                profile?.contacts?.map((row) => ({ ...row, link: null, attachment: null })) ??
                profile?.contacts,
            }
          : {}),
        ...(page === 'gallery' ? { photos: gallery?.photos } : {}),
        ...(page === 'hopefullyhope' ? { body: hope?.body, images: hope?.images } : {}),
      })
    }
    const locales = ['th', 'en'] as const
    const live = [await read('th', false), await read('en', false)]
    const pending = [await read('th', true), await read('en', true)]
    let created = 0
    for (const page of textPageKeys) {
      if (keys.has(page)) continue
      const collection = 'website-pages'
      const { id } = await payload.create({
        collection,
        req,
        locale: 'th',
        draft: true,
        data: live[0](page),
      })
      await payload.update({
        collection,
        req,
        id,
        locale: 'en',
        data: { ...live[1](page), _status: 'published' },
        publishAllLocales: true,
      })
      if (pending.some((get, i) => JSON.stringify(get(page)) !== JSON.stringify(live[i](page)))) {
        for (const [i, locale] of locales.entries()) {
          await payload.update({
            collection,
            req,
            id,
            locale,
            draft: true,
            data: { ...pending[i](page), _status: 'draft' },
          })
        }
      }
      // A locale mix-up must roll the entire cutover back, including arrays and media IDs.
      for (const [i, locale] of locales.entries()) {
        for (const draft of [false, true]) {
          const stored = await payload.findByID({
            collection,
            id,
            locale,
            draft,
            depth: 0,
            fallbackLocale: false,
            req,
          })
          const source = (draft ? pending : live)[i](page)
          for (const key of Object.keys(source) as (keyof WebsitePage)[]) {
            if (source[key] === undefined) continue
            if (!isDeepStrictEqual(stored[key] ?? null, source[key] ?? null)) {
              throw new Error(
                `Page verification failed: ${page} / ${locale} / ${draft ? 'draft' : 'live'} / ${key}`,
              )
            }
          }
        }
      }
      created++
    }
    await commitTransaction(req)
    return created
  } catch (error) {
    await killTransaction(req)
    throw error
  }
}
