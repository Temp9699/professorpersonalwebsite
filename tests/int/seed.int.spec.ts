// @vitest-environment node
/**
 * The seed (T-006) must be idempotent: running it twice updates the same documents instead of
 * duplicating them. Runs against the test schema (`cms_test`); the private file is skipped, so the
 * placeholder portrait and emails are used and no admin user is created.
 */
import configPromise from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { activities, entries, publications, sections } from '@/seed/content'
import { seed } from '@/seed'

let payload: Payload

const quiet = { privateFile: false as const, log: () => {} }

describe('seed', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: configPromise })
  }, 120_000)

  afterAll(async () => {
    // Other test files expect never-published globals (files may run in any order): unpublish.
    for (const slug of [
      'profile',
      'home-page',
      'page-texts',
      'gallery',
      'hopefullyhope',
    ] as const) {
      await payload.updateGlobal({
        slug,
        locale: 'th',
        data: { _status: 'draft' },
        context: { disableRevalidate: true },
      })
    }
    for (const collection of ['activities', 'entries', 'publications', 'sections'] as const) {
      await payload.delete({
        collection,
        where: { id: { greater_than: 0 } },
        context: { disableRevalidate: true },
      })
    }
    await payload.delete({
      collection: 'media',
      where: { filename: { like: 'portrait-placeholder' } },
      context: { disableRevalidate: true },
    })
  }, 120_000)

  it('renames the legacy Awards Literature section without duplicating it', async () => {
    const old = await payload.create({
      collection: 'sections',
      locale: 'en',
      data: { title: 'Literature', page: 'awards', sortOrder: 20 },
      context: { disableRevalidate: true },
    })
    await seed(payload, quiet)
    const { docs } = await payload.find({
      collection: 'sections',
      where: {
        and: [
          { page: { equals: 'awards' } },
          { title: { equals: 'Awarded Literature' } },
        ],
      },
      locale: 'en',
      fallbackLocale: false,
      limit: 10,
      depth: 0,
    })
    expect(docs.map((section) => section.id)).toContain(old.id)
    expect(docs).toHaveLength(1)
  })

  it('creates the CV content and does not duplicate it on a second run', async () => {
    const first = await seed(payload, quiet)
    expect(first.sections).toBeGreaterThanOrEqual(sections.length)
    expect(first.entries).toBeGreaterThanOrEqual(entries.length)
    expect(first.publications).toBeGreaterThanOrEqual(publications.length)
    expect(first.activities).toBeGreaterThanOrEqual(activities.length)

    const second = await seed(payload, quiet)
    expect(second).toEqual(first)
  }, 300_000)

  it('publishes the content in both languages, with fallback for single-language works', async () => {
    const find = (locale: 'en' | 'th', fallbackLocale: 'en' | 'th') =>
      payload.find({
        collection: 'publications',
        locale,
        fallbackLocale,
        overrideAccess: false,
        limit: 100,
        depth: 0,
      })
    const en = await find('en', 'th')
    const th = await find('th', 'en')
    expect(en.totalDocs).toBeGreaterThanOrEqual(publications.length)
    expect(th.totalDocs).toBeGreaterThanOrEqual(publications.length)
    // A Thai-only title shows in the English view through the fallback.
    expect(en.docs.some((p) => /[\u0E00-\u0E7F]/.test(p.title ?? ''))).toBe(true)
    // An English-only title shows in the Thai view.
    expect(th.docs.some((p) => p.title?.startsWith('Rural community revitalization'))).toBe(true)
  })

  it('makes the three Figma activities the newest ones', async () => {
    const { docs } = await payload.find({
      collection: 'activities',
      locale: 'en',
      fallbackLocale: 'th',
      overrideAccess: false,
      sort: '-publishedAt',
      limit: 3,
      depth: 0,
    })
    expect(docs.map((a) => a.slug)).toEqual([
      'safe-city-innovator',
      'safe-city-innovators-workshop',
      'tohoku-beyond-the-screen',
    ])
  })
})
