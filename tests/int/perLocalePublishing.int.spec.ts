/**
 * Locks in per-locale publishing (ADR-012, ADR-019): each language version is published on its
 * own via `publishSpecificLocale`, the public site falls back to the other language, and draft
 * content of an unpublished language never reaches the public site.
 */
import { getPayload, type CollectionSlug, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import type { Locale } from '@/i18n/locales'
import { localizedQuery } from '@/i18n/query'

import { buildFixtureConfig, FIXTURE_COLLECTION } from './fixtures/perLocaleConfig'

// The fixture collection is not in the generated types; keep the casts in one place.
const collection = FIXTURE_COLLECTION as CollectionSlug
type Article = { id: number; title?: string; body?: string; year?: number; _status?: string }

let payload: Payload
const created: number[] = []

const createDraft = async (locale: Locale, data: Partial<Article>) => {
  const doc = (await payload.create({
    collection,
    locale,
    draft: true,
    data: data as never,
  })) as unknown as Article
  created.push(doc.id)
  return doc.id
}

const saveDraft = (id: number, locale: Locale, data: Partial<Article>) =>
  payload.update({ collection, id, locale, draft: true, autosave: true, data: data as never })

/** What the admin "Publish in <language>" button sends. */
const publishLocale = (id: number, locale: Locale, data: Partial<Article> = {}) =>
  payload.update({
    collection,
    id,
    locale,
    publishSpecificLocale: locale,
    data: { ...data, _status: 'published' } as never,
  })

/** A public (not logged in, no draft mode) frontend read. */
const publicRead = async (id: number, locale: Locale) => {
  const { docs } = await payload.find({
    collection,
    ...localizedQuery(locale, false),
    where: { id: { equals: id } },
  })
  return docs[0] as unknown as Article | undefined
}

describe('per-locale publishing', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: buildFixtureConfig('i18n_test'), key: 'i18n-test' })
  }, 120_000)

  afterAll(async () => {
    if (created.length) {
      await payload.delete({ collection, where: { id: { in: created } } })
    }
  })

  it('a never-published document is not public in either language', async () => {
    const id = await createDraft('th', { title: 'ฉบับร่าง' })
    expect(await publicRead(id, 'th')).toBeUndefined()
    expect(await publicRead(id, 'en')).toBeUndefined()
  })

  it('publishing Thai only: EN falls back to Thai and the EN draft stays private', async () => {
    // The professor starts in English, then writes Thai, then publishes Thai only.
    const id = await createDraft('en', { title: 'EN draft', body: 'EN draft body', year: 2026 })
    await saveDraft(id, 'th', { title: 'ชื่อภาษาไทย', body: 'เนื้อหาภาษาไทย' })
    await publishLocale(id, 'th')

    expect(await publicRead(id, 'th')).toMatchObject({ title: 'ชื่อภาษาไทย', body: 'เนื้อหาภาษาไทย' })
    // EN query with fallbackLocale 'th' still returns the doc, with Thai content — never the EN draft.
    expect(await publicRead(id, 'en')).toMatchObject({ title: 'ชื่อภาษาไทย', body: 'เนื้อหาภาษาไทย' })

    // Preview (draft mode) shows the English draft.
    const { docs } = await payload.find({
      collection,
      ...localizedQuery('en', true),
      where: { id: { equals: id } },
    })
    expect(docs[0]).toMatchObject({ title: 'EN draft' })
  })

  it('publishing English only: TH falls back to English', async () => {
    const id = await createDraft('en', { title: 'English only' })
    await publishLocale(id, 'en')
    expect(await publicRead(id, 'th')).toMatchObject({ title: 'English only' })
  })

  it('publishing one language does not publish pending drafts of the other', async () => {
    const id = await createDraft('th', { title: 'ไทย v1' })
    await publishLocale(id, 'th')
    await saveDraft(id, 'en', { title: 'EN v1' })
    await publishLocale(id, 'en')

    // New drafts in both languages, then publish English only.
    await saveDraft(id, 'th', { title: 'ไทย v2 (draft)' })
    await saveDraft(id, 'en', { title: 'EN v2' })
    await publishLocale(id, 'en')

    expect(await publicRead(id, 'en')).toMatchObject({ title: 'EN v2' })
    expect(await publicRead(id, 'th')).toMatchObject({ title: 'ไทย v1' })

    // A later EN draft is not public until published.
    await saveDraft(id, 'en', { title: 'EN v3 (draft)' })
    expect(await publicRead(id, 'en')).toMatchObject({ title: 'EN v2' })
  })
})
