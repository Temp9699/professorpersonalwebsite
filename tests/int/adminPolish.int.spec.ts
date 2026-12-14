// @vitest-environment node
/**
 * T-031 admin polish on the REAL config (cms_test schema): a title in ONE language is enough,
 * friendly year-range message, and a media file in use cannot be deleted (ADR-025).
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

import configPromise from '@payload-config'
import { getPayload, type Payload } from 'payload'
import os from 'node:os'
import path from 'node:path'
import sharp from 'sharp'

let payload: Payload
let degrees: number
const cleanup: Array<{ collection: 'entries' | 'activities' | 'media' | 'sections'; id: number }> = []


beforeAll(async () => {
  payload = await getPayload({ config: configPromise })
  const s = await payload.create({
    collection: 'sections',
    locale: 'en',
    data: { title: 'T031 Degrees', page: 'education', sortOrder: 1 },
  })
  degrees = s.id
  cleanup.push({ collection: 'sections', id: s.id })
}, 120_000)

afterAll(async () => {
  for (const { collection, id } of cleanup.reverse()) {
    await payload
      .delete({ collection, id, context: { skipMediaInUseCheck: true, disableRevalidate: true } })
      .catch(() => undefined)
  }
})

describe('title in one language is enough', () => {
  it('publishes an English-only entry from the Thai tab', async () => {
    const entry = await payload.create({
      collection: 'entries',
      locale: 'en',
      data: { section: degrees, title: 'English only', startYear: 2020, _status: 'published' },
    })
    cleanup.push({ collection: 'entries', id: entry.id })

    // What the admin does: autosave the Thai draft, then "Publish Thai version only".
    await payload.update({
      collection: 'entries',
      id: entry.id,
      locale: 'th',
      draft: true,
      autosave: true,
      data: { details: 'รายละเอียดภาษาไทย' },
    })
    await payload.update({
      collection: 'entries',
      id: entry.id,
      locale: 'th',
      publishSpecificLocale: 'th',
      data: { details: 'รายละเอียดภาษาไทย', _status: 'published' },
    })
    // The English title is untouched and `localized` still stores one title per language.
    const all = await payload.findByID({ collection: 'entries', id: entry.id, locale: 'all' })
    expect(all.title).toMatchObject({ en: 'English only' })
    expect(all.details).toMatchObject({ th: 'รายละเอียดภาษาไทย' })
  })

  it('still rejects an item with no title in any language, in the admin language', async () => {
    await expect(
      payload.create({ collection: 'entries', locale: 'th', data: { section: degrees } }),
    ).rejects.toThrow('ช่องต่อไปนี้ไม่ถูกต้อง: ชื่อรายการ')
    const result = await payload
      .create({ collection: 'entries', locale: 'th', data: { section: degrees } })
      .catch((error) => error)
    expect(JSON.stringify(result.data)).toContain(
      'กรุณากรอกชื่อเป็นภาษาไทยหรือภาษาอังกฤษ',
    )
  })

  it('gives a friendly message for an end year before the start year', async () => {
    const result = await payload
      .create({
        collection: 'entries',
        locale: 'en',
        data: { section: degrees, title: 'Bad range', startYear: 2020, endYear: 2010 },
      })
      .catch((error) => error)
    expect(JSON.stringify(result.data)).toContain('กรุณาตรวจสอบปีทั้งสองช่อง')
  })
})

describe('media in use cannot be deleted', () => {
  it('blocks the delete while an activity uses the file, allows it afterwards', async () => {
    // A real file on disk: file-type cannot sniff a jsdom Buffer.
    const filePath = path.join(os.tmpdir(), 'zzt031-test.png')
    await sharp({ create: { width: 64, height: 64, channels: 3, background: '#808080' } })
      .png()
      .toFile(filePath)
    const media = await payload.create({
      locale: 'en',
      collection: 'media',
      data: { alt: 'T031 test image' },
      context: { disableRevalidate: true },
      filePath,
    })
    cleanup.push({ collection: 'media', id: media.id })
    const lectures = await payload.create({
      collection: 'sections',
      locale: 'en',
      data: { title: 'T031 Lectures', page: 'consultancy', sortOrder: 1 },
    })
    cleanup.push({ collection: 'sections', id: lectures.id })
    const activity = await payload.create({
      collection: 'activities',
      locale: 'en',
      data: {
        title: 'T031 activity',
        slug: 't031-activity',
        date: '2026-01-01',
        section: lectures.id,
        images: [{ image: media.id }],
        _status: 'published',
      },
    })
    cleanup.push({ collection: 'activities', id: activity.id })

    await expect(payload.delete({ collection: 'media', id: media.id })).rejects.toThrow(
      /ยังถูกใช้อยู่ใน: กิจกรรม "T031 activity"/,
    )
    await payload.update({
      collection: 'activities',
      id: activity.id,
      locale: 'en',
      data: { images: [], _status: 'published' },
    })
    // Draft versions are checked too, but the latest version no longer uses the file.
    await expect(payload.delete({ collection: 'media', id: media.id })).resolves.toBeTruthy()
    cleanup.splice(cleanup.findIndex((c) => c.collection === 'media'), 1)
  })

  it('ignores a photo already removed from a never-published draft (stale main row)', async () => {
    const filePath = path.join(os.tmpdir(), 'zzt031-draft.png')
    await sharp({ create: { width: 64, height: 64, channels: 3, background: '#707070' } })
      .png()
      .toFile(filePath)
    const media = await payload.create({
      locale: 'en',
      collection: 'media',
      data: { alt: 'T031 draft test image' },
      context: { disableRevalidate: true },
      filePath,
    })
    cleanup.push({ collection: 'media', id: media.id })
    const lectures = await payload.create({
      collection: 'sections',
      locale: 'en',
      data: { title: 'T031 Lectures 2', page: 'consultancy', sortOrder: 2 },
    })
    cleanup.push({ collection: 'sections', id: lectures.id })
    const activity = await payload.create({
      collection: 'activities',
      locale: 'en',
      draft: true,
      data: {
        title: 'T031 draft activity',
        slug: 't031-draft-activity',
        date: '2026-01-01',
        section: lectures.id,
        images: [{ image: media.id }],
      },
    })
    cleanup.push({ collection: 'activities', id: activity.id })
    // The draft uses the file: blocked.
    await expect(payload.delete({ collection: 'media', id: media.id })).rejects.toThrow(
      /ยังถูกใช้อยู่ใน/,
    )
    // Autosave removes the photo; a never-published doc only writes the versions table.
    await payload.update({
      collection: 'activities',
      id: activity.id,
      locale: 'en',
      draft: true,
      autosave: true,
      data: { images: [] },
    })
    await expect(payload.delete({ collection: 'media', id: media.id })).resolves.toBeTruthy()
    cleanup.splice(cleanup.findIndex((c) => c.collection === 'media' && c.id === media.id), 1)
  })
})
