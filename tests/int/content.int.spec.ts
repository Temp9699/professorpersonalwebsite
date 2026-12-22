/**
 * Locks in the v2 content model (T-003) on the REAL Payload config, in the `cms_test` schema
 * (ADR-021): access rules, per-locale publishing on a real collection, the data helpers pages use,
 * publishedAt/slug hooks, validation, revalidation paths and locale-prefixed preview URLs.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

// Hooks call `revalidatePath`, which needs a Next.js request outside tests: record the calls.
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

import configPromise from '@payload-config'
import { revalidatePath } from 'next/cache'
import { createLocalReq, getPayload, type Payload } from 'payload'

import { Entries } from '@/collections/Entries'
import { Activities } from '@/collections/Activities'
import type { Locale } from '@/i18n/locales'
import { localizedQuery } from '@/i18n/query'
import type { Activity, Entry, Publication, Section } from '@/payload-types'
import { getActivityBySlug, getRecentActivities } from '@/utilities/getActivities'
import { getCreativeEntryById, getPublishedCreativeEntryIds } from '@/utilities/getCreativeEntries'
import { getGlobalLocalized } from '@/utilities/getGlobalLocalized'
import { getPublicationById, getPublishedPublicationIds } from '@/utilities/getPublications'
import { getSectionsWithItems } from '@/utilities/getSectionsWithItems'
import {
  getPublishedResearchProjectIds,
  getResearchProjectById,
} from '@/utilities/getResearchProjects'
import { getSelectedWork } from '@/utilities/getSelectedWork'

let payload: Payload
const s: Record<string, Section> = {}
const e: Record<string, Entry> = {}
let pub: Publication
let activity: Activity
let draftActivity: Activity

const section = (title: string, page: Section['page'], sortOrder: number) =>
  payload.create({ collection: 'sections', locale: 'en', data: { title, page, sortOrder } })

const entry = (data: Partial<Entry> & { section: number; title: string }, status = 'published') =>
  payload.create({
    collection: 'entries',
    locale: 'en',
    draft: status === 'draft',
    data: { ...data, _status: status as Entry['_status'] },
  })

const publicFind = async (id: number, locale: Locale) => {
  const { docs } = await payload.find({
    collection: 'entries',
    ...localizedQuery(locale, false),
    where: { id: { equals: id } },
  })
  return docs[0]
}

beforeAll(async () => {
  payload = await getPayload({ config: configPromise })

  s.degrees = await section('Degrees', 'education', 20)
  s.development = await section('Professional Development', 'education', 10)
  s.emptyEdu = await section('Only drafts', 'education', 30)
  s.originalWriting = await section('Original Writing', 'literature', 10)
  s.journals = await section('Journal Articles', 'publications', 10)
  s.lectures = await section('Lectures & Workshops', 'consultancy', 10)
  s.consultancy = await section('Consultancy', 'consultancy', 20)
  s.projects = await section('Selected Projects', 'research', 20)
  s.curating = await section('Selected Curating', 'curating', 10)

  e.phd = await entry({ section: s.degrees.id, title: 'Ph.D.', startYear: 2010 })
  e.ma = await entry({ section: s.degrees.id, title: 'M.A.', startYear: 2015 })
  e.maFirst = await entry({
    section: s.degrees.id,
    title: 'M.A. (first)',
    startYear: 2015,
    sortOrder: 1,
  })
  e.course = await entry({ section: s.development.id, title: 'Course', startYear: 2020 })
  e.draftOnly = await entry({ section: s.emptyEdu.id, title: 'Secret draft' }, 'draft')
  e.book = await entry({ section: s.originalWriting.id, title: 'Let Hope Guide Us' })
  e.music = await entry({
    section: s.consultancy.id,
    title: 'Music Industry Nexus',
    startYear: 2025,
    ongoing: true,
  })
  e.project = await entry({
    section: s.projects.id,
    title: 'Research project',
    startYear: 2025,
  })
  e.curating = await entry({
    section: s.curating.id,
    title: 'Curating sample',
    startYear: 2025,
  })

  pub = await payload.create({
    collection: 'publications',
    locale: 'en',
    data: {
      section: s.journals.id,
      title: 'Rural community revitalization',
      authors: 'Pongponrat, K.',
      year: 2026,
      language: 'en',
      doi: 'https://doi.org/10.1007/s43621-026-01421-9',
      _status: 'published',
    },
  })

  activity = await payload.create({
    collection: 'activities',
    locale: 'en',
    data: {
      title: 'Safe City Innovator',
      slug: '', // generated from the title
      date: '2026-08-04T00:00:00.000Z',
      section: s.lectures.id,
      _status: 'published',
    },
  })
  draftActivity = await payload.create({
    collection: 'activities',
    locale: 'en',
    draft: true,
    data: {
      title: 'Tohoku beyond the Screen',
      date: '2026-02-15T00:00:00.000Z',
      section: s.lectures.id,
    },
  })
}, 180_000)

afterEach(() => {
  vi.mocked(revalidatePath).mockClear()
})

describe('access', () => {
  it('drafts are private, published documents are public', async () => {
    expect(await publicFind(e.draftOnly.id, 'en')).toBeUndefined()
    expect(await publicFind(e.phd.id, 'en')).toMatchObject({ title: 'Ph.D.' })
    // Draft mode (logged-in preview) sees drafts.
    const { docs } = await payload.find({
      collection: 'entries',
      ...localizedQuery('en', true),
      where: { id: { equals: e.draftOnly.id } },
    })

    expect(docs[0]).toMatchObject({ title: 'Secret draft' })
  })

  it('visitors cannot write', async () => {
    await expect(
      payload.create({
        collection: 'entries',
        overrideAccess: false,
        data: { section: s.degrees.id, title: 'Hacked' },
      }),
    ).rejects.toThrow()
    await expect(
      payload.updateGlobal({ slug: 'profile', overrideAccess: false, data: { name: 'Hacked' } }),
    ).rejects.toThrow()
  })

  it('a global is public only once published', async () => {
    await payload.updateGlobal({
      slug: 'gallery',
      draft: true,
      data: { photos: [] },
    })
    expect(await getGlobalLocalized('gallery', 'en', false)).toBeNull()
    expect(await getGlobalLocalized('gallery', 'en', true)).not.toBeNull()

    await payload.updateGlobal({ slug: 'gallery', data: { photos: [], _status: 'published' } })
    expect(await getGlobalLocalized('gallery', 'en', false)).not.toBeNull()
  })
})

describe('research project details', () => {
  it('loads only entries from the Selected Projects section', async () => {
    expect(await getResearchProjectById(e.project.id, 'en', false)).toMatchObject({
      id: e.project.id,
      title: 'Research project',
    })
    expect(await getResearchProjectById(e.phd.id, 'en', false)).toBeNull()
    expect(await getPublishedResearchProjectIds()).toContain(e.project.id)
  })
})

describe('publication and creative detail helpers', () => {
  it('loads publications and only entries from the requested Creative Projects page', async () => {
    expect(await getPublicationById(pub.id, 'en', false)).toMatchObject({
      id: pub.id,
      title: 'Rural community revitalization',
    })
    expect(await getPublishedPublicationIds()).toContain(pub.id)
    expect(await getCreativeEntryById(e.curating.id, 'curating', 'en', false)).toMatchObject({
      id: e.curating.id,
      title: 'Curating sample',
    })
    expect(await getCreativeEntryById(e.book.id, 'curating', 'en', false)).toBeNull()
    expect(await getPublishedCreativeEntryIds('curating')).toContain(e.curating.id)
  })
})

describe('per-locale publishing (entries)', () => {
  it('publishing Thai only: EN falls back to Thai, the EN draft stays private', async () => {
    const doc = await entry({ section: s.degrees.id, title: 'EN draft', startYear: 2001 }, 'draft')
    await payload.update({
      collection: 'entries',
      id: doc.id,
      locale: 'th',
      draft: true,
      data: { title: 'ปริญญาเอก' },
    })
    await payload.update({
      collection: 'entries',
      id: doc.id,
      locale: 'th',
      publishSpecificLocale: 'th',
      data: { _status: 'published' },
    })

    expect(await publicFind(doc.id, 'th')).toMatchObject({ title: 'ปริญญาเอก', startYear: 2001 })
    expect(await publicFind(doc.id, 'en')).toMatchObject({ title: 'ปริญญาเอก' })

    await payload.delete({ collection: 'entries', id: doc.id })
  })
})

describe('getSectionsWithItems', () => {
  it('returns sections by sortOrder, items newest first, and hides empty sections', async () => {
    const result = await getSectionsWithItems('education', 'en', false)
    expect(result.map(({ section }) => section.title)).toEqual([
      'Professional Development',
      'Degrees',
    ])
    const degrees = result[1].items.map((item) => item.doc.title)
    expect(degrees).toEqual(['M.A. (first)', 'M.A.', 'Ph.D.'])
    expect(result[1].items.every((item) => item.kind === 'entry')).toBe(true)
  })

  it('shows sections with only drafts in draft mode', async () => {
    const result = await getSectionsWithItems('education', 'en', true)
    expect(result.map(({ section }) => section.title)).toContain('Only drafts')
  })

  it('consultancy mixes activities and entries per section', async () => {
    const result = await getSectionsWithItems('consultancy', 'en', false)
    expect(result.map(({ section }) => section.title)).toEqual([
      'Lectures & Workshops',
      'Consultancy',
    ])
    expect(result[0].items).toEqual([expect.objectContaining({ kind: 'activity' })])
    expect(result[1].items).toEqual([expect.objectContaining({ kind: 'entry' })])
  })

  it('curating shows its sample entries', async () => {
    const result = await getSectionsWithItems('curating', 'en', false)
    expect(result).toHaveLength(1)
    expect(result[0].section.title).toBe('Selected Curating')
    expect(result[0].items[0].doc.id).toBe(e.curating.id)
  })
})

describe('activities', () => {
  it('slug is ASCII from the English title; a Thai-only title falls back to the date', async () => {
    expect(activity.slug).toBe('safe-city-innovator')
    const thai = await payload.create({
      collection: 'activities',
      locale: 'th',
      draft: true,
      data: { title: 'งานเสวนา', date: '2026-06-22T00:00:00.000Z', section: s.lectures.id },
    })
    expect(thai.slug).toBe('activity-2026-06-22')
    await payload.delete({ collection: 'activities', id: thai.id })
  })

  it('new activities default to the first consultancy section', async () => {
    const doc = await payload.create({
      collection: 'activities',
      locale: 'en',
      draft: true,
      data: { title: 'Default section', date: '2026-01-01T00:00:00.000Z' } as Activity,
    })
    const sectionId = typeof doc.section === 'object' ? doc.section.id : doc.section
    expect(sectionId).toBe(s.lectures.id)
    await payload.delete({ collection: 'activities', id: doc.id })
  })

  it('publishedAt is set on first publish and kept afterwards', async () => {
    expect(draftActivity.publishedAt).toBeFalsy()
    expect(activity.publishedAt).toBeTruthy()
    const republished = await payload.update({
      collection: 'activities',
      id: activity.id,
      locale: 'en',
      data: { summary: 'LEGO® SERIOUS PLAY® workshop', _status: 'published' },
    })
    expect(republished.publishedAt).toBe(activity.publishedAt)
  })

  it('recent activities and detail lookups hide drafts from visitors', async () => {
    const recent = await getRecentActivities('en', false, 3)
    expect(recent.map((doc) => doc.slug)).toEqual(['safe-city-innovator'])
    expect(await getActivityBySlug(draftActivity.slug, 'en', false)).toBeNull()
    expect(await getActivityBySlug(draftActivity.slug, 'en', true)).toMatchObject({
      title: 'Tohoku beyond the Screen',
    })
  })
})

describe('getSelectedWork', () => {
  it('resolves items to their page and link target, in order, skipping unpublished ones', async () => {
    await payload.updateGlobal({
      slug: 'home-page',
      locale: 'en',
      data: {
        selectedWork: [
          { item: { relationTo: 'publications', value: pub.id } },
          { item: { relationTo: 'activities', value: draftActivity.id } },
          { item: { relationTo: 'entries', value: e.book.id }, label: 'Literature · Baan Nangsu' },
          { item: { relationTo: 'activities', value: activity.id } },
        ],
        recentActivityCount: 3,
        _status: 'published',
      },
    })

    const work = await getSelectedWork('en', false)
    expect(work.map(({ kind, href, page, label }) => ({ kind, href, page, label }))).toEqual([
      {
        kind: 'publication',
        href: `/publications/${pub.id}`,
        page: 'publications',
        label: null,
      },
      {
        kind: 'entry',
        href: `/creative-projects/literature/${e.book.id}`,
        page: 'literature',
        label: 'Literature · Baan Nangsu',
      },
      {
        kind: 'activity',
        href: '/activities/safe-city-innovator',
        page: 'consultancy',
        label: null,
      },
    ])

    // Preview shows the draft activity too.
    expect(await getSelectedWork('en', true)).toHaveLength(4)
  })
})

describe('validation', () => {
  it('stores a pasted DOI link as the bare DOI and rejects invalid DOIs', async () => {
    expect(pub.doi).toBe('10.1007/s43621-026-01421-9')
    await expect(
      payload.update({
        collection: 'publications',
        id: pub.id,
        locale: 'en',
        data: { doi: 'not-a-doi' },
      }),
    ).rejects.toThrow('ช่องต่อไปนี้ไม่ถูกต้อง: ข้อมูลรายการ > DOI (ไม่บังคับ)')
  })

  it('rejects an end year before the start year and years out of range', async () => {
    await expect(
      entry({ section: s.degrees.id, title: 'Bad range', startYear: 2020, endYear: 2010 }),
    ).rejects.toThrow()
    await expect(
      entry({ section: s.degrees.id, title: 'Too old', startYear: 1900 }),
    ).rejects.toThrow()
  })

  it('only offers sections of the right page', async () => {
    await expect(
      payload.create({
        collection: 'publications',
        locale: 'en',
        data: {
          section: s.degrees.id,
          title: 'Wrong section',
          authors: 'X',
          year: 2020,
          language: 'en',
        },
      }),
    ).rejects.toThrow('ช่องต่อไปนี้ไม่ถูกต้อง: ข้อมูลรายการ > หัวข้อย่อย')
  })
})

describe('revalidation (both locales)', () => {
  const paths = () => vi.mocked(revalidatePath).mock.calls.map(([path]) => path)

  it('an entry revalidates its page and Home', async () => {
    await payload.update({
      collection: 'entries',
      id: e.phd.id,
      locale: 'en',
      data: { details: 'Tokyo' },
    })
    expect(paths()).toEqual(
      expect.arrayContaining(['/th/education', '/en/education', '/th', '/en']),
    )
  })

  it('a literature entry also revalidates the Creative Projects overview', async () => {
    await payload.update({
      collection: 'entries',
      id: e.book.id,
      locale: 'en',
      data: { details: 'Baan Nangsu' },
    })
    expect(paths()).toEqual(
      expect.arrayContaining(['/en/creative-projects/literature', '/th/creative-projects']),
    )
  })

  it('an activity revalidates its detail page, Consultancy, Home and the sitemap', async () => {
    await payload.update({
      collection: 'activities',
      id: activity.id,
      locale: 'en',
      data: { subtitle: 'x' },
    })
    expect(paths()).toEqual(
      expect.arrayContaining([
        '/th/activities/safe-city-innovator',
        '/en/activities/safe-city-innovator',
        '/en/consultancy',
        '/th',
        '/sitemap.xml',
      ]),
    )
  })

  it('site-wide globals revalidate every page (layout); deletes revalidate too', async () => {
    await payload.updateGlobal({ slug: 'site-settings', data: { thaiCalendar: 'buddhist' } })
    expect(vi.mocked(revalidatePath)).toHaveBeenCalledWith('/th', 'layout')
    expect(vi.mocked(revalidatePath)).toHaveBeenCalledWith('/en', 'layout')

    vi.mocked(revalidatePath).mockClear()
    const temp = await entry({ section: s.development.id, title: 'Temp' })
    vi.mocked(revalidatePath).mockClear()
    await payload.delete({ collection: 'entries', id: temp.id })
    expect(paths()).toEqual(expect.arrayContaining(['/th/education', '/en/education']))
  })

  it('never-published drafts do not revalidate (the admin creates them while rendering)', async () => {
    const draft = await payload.create({
      collection: 'publications',
      locale: 'en',
      draft: true,
      data: { section: s.journals.id, title: 'Draft', authors: 'X', year: 2020, language: 'en' },
    })
    await payload.delete({ collection: 'publications', id: draft.id })
    expect(paths()).toEqual([])
  })

  it('is skipped with context.disableRevalidate (seed)', async () => {
    await payload.update({
      collection: 'entries',
      id: e.phd.id,
      locale: 'en',
      data: { details: 'Seeded' },
      context: { disableRevalidate: true },
    })
    expect(paths()).toEqual([])
  })
})

describe('preview URLs include the locale', () => {
  const pathOf = (url: unknown) => new URL(String(url), 'http://x').searchParams.get('path')

  it('entries preview on the page of their section', async () => {
    const req = await createLocalReq({}, payload)
    const preview = Entries.admin?.preview
    expect(pathOf(await preview?.(e.book as never, { locale: 'th', req, token: null }))).toBe(
      '/th/creative-projects/literature',
    )
    const live = Entries.admin?.livePreview?.url
    const url =
      typeof live === 'function'
        ? await live({
            data: { section: s.degrees.id },
            locale: { code: 'en', label: 'English' },
            req,
            payload,
          })
        : live
    expect(pathOf(url)).toBe('/en/education')
  })

  it('activities preview on their detail page', async () => {
    const req = await createLocalReq({}, payload)
    expect(
      pathOf(
        await Activities.admin?.preview?.(activity as never, { locale: 'en', req, token: null }),
      ),
    ).toBe('/en/activities/safe-city-innovator')
  })
})
