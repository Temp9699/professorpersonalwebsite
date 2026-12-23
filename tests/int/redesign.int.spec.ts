// @vitest-environment node
import { beforeAll, it, expect, vi } from 'vitest'
import { getPayload, type Payload } from 'payload'
import config from '@payload-config'
import { appearanceStyle, contrast } from '@/utilities/appearance'
import { visitorText } from '@/i18n/query'
import { getSectionsWithItems } from '@/utilities/getSectionsWithItems'
import { getGlobalLocalized } from '@/utilities/getGlobalLocalized'
import { attachments } from '@/utilities/itemFormat'
import { usesMedia } from '@/hooks/mediaInUse'
import { transferPages } from '@/utilities/transferPages'
import { desktopPixels, toPixels, toScale } from '@/utilities/fontSize'
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))
let payload: Payload
beforeAll(async () => {
  payload = await getPayload({ config })
}, 120000)

it('keeps mixed Thai content on Thai pages and English on English pages', () => {
  const title = 'Hope (ความหวัง)'
  expect(visitorText({ title }, 'th')).toEqual({ title })
  expect(visitorText({ title }, 'en')).toEqual({ title: 'Hope' })
})
it('guards inline uploads without treating format flags as file IDs', () => {
  const content = {
    body: {
      th: {
        root: {
          children: [
            { type: 'upload', relationTo: 'media', value: 42 },
            { type: 'text', format: 1 },
          ],
        },
      },
    },
  }
  expect(usesMedia(content, [], 42)).toBe(true)
  expect(usesMedia(content, [], 1)).toBe(false)
})
it('validates appearance, keeps changes private and applies them in both languages', async () => {
  const slug = 'appearance'
  const update = (data: Record<string, unknown>, draft = true) =>
    payload.updateGlobal({ slug, data, draft })
  await expect(update({ heading: 250 })).rejects.toThrow()
  await expect(update({ background: 'url(bad)' })).rejects.toThrow()
  await expect(update({ headingFont: 'invalid font' })).rejects.toThrow()
  await update({ heading: 110, background: '#ffeedd', headingFont: 'noto-sans', _status: 'draft' })
  expect((await getGlobalLocalized(slug, 'en', false))?.heading).not.toBe(110)
  expect((await getGlobalLocalized(slug, 'th', true))?.heading).toBe(110)
  expect((await getGlobalLocalized(slug, 'en', false))?.headingFont).not.toBe('noto-sans')
  await update(
    { heading: 110, background: '#ffeedd', headingFont: 'noto-sans', _status: 'published' },
    false,
  )
  for (const locale of ['en', 'th'] as const)
    expect(appearanceStyle(await getGlobalLocalized(slug, locale, false))).toMatchObject({
      '--scale-heading': '1.1',
      '--color-bg': '#ffeedd',
      '--font-role-heading': expect.stringContaining('--font-noto-sans'),
    })
  expect(contrast('#000000', '#ffffff')).toBeCloseTo(21)
  expect(toPixels(100, desktopPixels('heading', 'en'))).toBe(52)
  expect(
    toPixels(toScale(35, desktopPixels('section', 'th')), desktopPixels('section', 'th')),
  ).toBe(35)
})
it('orders ties, rejects conflicting periods and restores the same linked degree', async () => {
  const section = await payload.create({
    collection: 'sections',
    locale: 'en',
    data: { page: 'education', title: 'Test degree' },
  })
  const collection = 'entries'
  const data = {
    section: section.id,
    startYear: 2019,
    title: 'Test degree',
    link: 'https://example.org/',
    _status: 'published' as const,
  }
  const ids: number[] = []
  try {
    await expect(
      payload.create({ collection, data: { ...data, ongoing: true, endYear: 2020 } }),
    ).rejects.toThrow()
    for (const sortOrder of [2, 1])
      ids.push(
        (await payload.create({ collection, data: { ...data, sortOrder }, locale: 'en' })).id,
      )
    const list = async () =>
      (await getSectionsWithItems('education', 'en', false)).find(
        (g) => g.section.id === section.id,
      )?.items ?? []
    expect((await list()).map((i) => i.doc.id)).toEqual([...ids].reverse())
    expect(attachments((await list())[0]).href).toBe(data.link)
    const id = ids[0]
    await payload.update({ collection, id, data: { deletedAt: new Date().toISOString() } })
    expect((await list()).map((i) => i.doc.id)).not.toContain(id)
    await payload.update({
      collection,
      id,
      trash: true,
      data: { deletedAt: null, _status: 'published' },
    })
    expect((await list()).map((i) => i.doc.id)).toContain(id)
  } finally {
    for (const id of ids) await payload.delete({ collection, id, trash: true })
    await payload.delete({ collection: 'sections', id: section.id })
  }
})
it('transfers both headings and the pending English draft once and locks page identity', async () => {
  const slug = 'page-texts'
  const collection = 'website-pages'
  try {
    for (const [locale, title] of [
      ['th', 'เกี่ยวกับ'],
      ['en', 'About'],
    ] as const)
      await payload.updateGlobal({ slug, locale, data: { about: { title }, _status: 'published' } })
    await payload.updateGlobal({
      slug,
      locale: 'en',
      draft: true,
      data: { about: { title: 'Pending' }, _status: 'draft' },
    })
    expect(await transferPages(payload)).toBe(12)
    expect(await transferPages(payload)).toBe(0)
    const about = async (locale: 'en' | 'th', draft = false) =>
      (
        await payload.find({
          collection,
          locale,
          draft,
          where: { page: { equals: 'about' } },
          overrideAccess: draft,
        })
      ).docs[0]
    expect((await about('th')).title).toBe('เกี่ยวกับ')
    const doc = await about('en')
    expect(doc.title).toBe('About')
    expect((await about('en', true)).title).toBe('Pending')
    await expect(
      payload.update({ collection, id: doc.id, data: { page: 'education' } }),
    ).rejects.toThrow()
  } finally {
    await payload.delete({ collection, where: { id: { greater_than: 0 } } })
    await payload.updateGlobal({ slug, data: { _status: 'draft' } })
  }
}, 30000)
