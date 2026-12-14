import type { CollectionBeforeDeleteHook, CollectionSlug, GlobalSlug, PayloadRequest } from 'payload'
import { APIError } from 'payload'

/**
 * Blocks deleting a media file that is still used somewhere on the site (ADR-025). Both the
 * published and the draft version of every place are checked, so a live page never loses a photo.
 * Rich text has no upload feature, so these upload fields are the only places a file can be used.
 */

type Name = { en: string; th: string }

export type MediaReferenceSource =
  | { kind: 'global'; slug: GlobalSlug; name: Name; paths: string[] }
  | { kind: 'collection'; slug: CollectionSlug; name: Name; paths: string[]; titleField?: string }

/** Every upload field pointing at `media`. Keep in sync when a new upload field is added. */
export const MEDIA_REFERENCE_SOURCES: MediaReferenceSource[] = [
  { kind: 'global', slug: 'profile', name: { en: 'Profile', th: 'ข้อมูลส่วนตัว' }, paths: ['portrait', 'cv'] },
  { kind: 'global', slug: 'gallery', name: { en: 'Gallery', th: 'แกลเลอรี' }, paths: ['photos.image'] },
  {
    kind: 'global',
    slug: 'hopefullyhope',
    name: { en: 'HopefullyHope Project', th: 'โครงการ HopefullyHope' },
    paths: ['images.image'],
  },
  {
    kind: 'global',
    slug: 'site-settings',
    name: { en: 'Site Settings (sharing image)', th: 'การตั้งค่าเว็บไซต์ (รูปสำหรับการแชร์)' },
    paths: ['ogImage'],
  },
  {
    kind: 'collection',
    slug: 'activities',
    name: { en: 'Activity', th: 'กิจกรรม' },
    paths: ['images.image', 'meta.image'],
  },
  {
    kind: 'collection',
    slug: 'publications',
    name: { en: 'Publication', th: 'ผลงานตีพิมพ์' },
    paths: ['pdf'],
  },
]

const sameId = (a: unknown, b: unknown) => a !== null && a !== undefined && String(a) === String(b)

/** True when the value (id, populated doc, or a `{ th, en }` locale map of those) is `id`. */
const valueIs = (value: unknown, id: number | string): boolean => {
  if (value === null || value === undefined) return false
  if (typeof value === 'number' || typeof value === 'string') return sameId(value, id)
  if (Array.isArray(value)) return value.some((v) => valueIs(v, id))
  if (typeof value === 'object') {
    const record = value as Record<string, unknown>
    if ('id' in record) return sameId(record.id, id)
    return Object.values(record).some((v) => valueIs(v, id))
  }
  return false
}

/**
 * Does `data` use media `id` at any of the dotted `paths`? Arrays are walked ("photos.image" looks
 * in every photo). Pure, so it is unit-tested (tests/int/mediaInUse.int.spec.ts).
 */
export const usesMedia = (data: unknown, paths: string[], id: number | string): boolean => {
  const walk = (node: unknown, parts: string[]): boolean => {
    if (node === null || node === undefined) return false
    if (Array.isArray(node)) return node.some((n) => walk(n, parts))
    if (parts.length === 0) return valueIs(node, id)
    if (typeof node !== 'object') return false
    const [head, ...rest] = parts
    const record = node as Record<string, unknown>
    if (head in record) return walk(record[head], rest)
    // Localized group/field stored as { th: …, en: … } while all locales are loaded.
    return Object.values(record).some(
      (v) => v !== null && typeof v === 'object' && !Array.isArray(v) && head in (v as object) && walk(v, parts),
    )
  }
  return paths.some((path) => walk(data, path.split('.')))
}

/**
 * The published pass (`draft: false`) reads the main row. A never-published document only has its
 * draft in the versions table, so its main row is stale (it may still list a photo the professor
 * already removed): count it only when it really is published. The draft pass reads the latest version.
 */
const countsAsLive = (doc: unknown, draft: boolean): boolean =>
  draft || (doc as { _status?: string } | null)?._status === 'published'

/** Names of the places (in the admin language) that use media `id`. */
export const findMediaUsage = async (
  id: number | string,
  req: PayloadRequest,
): Promise<string[]> => {
  const lang = req.i18n?.language === 'th' ? 'th' : 'en'
  const found: string[] = []
  for (const source of MEDIA_REFERENCE_SOURCES) {
    let used = false
    let title: string | undefined
    for (const draft of [false, true]) {
      if (used) break
      const base = { depth: 0, draft, locale: 'all' as const, req, overrideAccess: true }
      if (source.kind === 'global') {
        const doc = await req.payload.findGlobal({ slug: source.slug, ...base })
        used = countsAsLive(doc, draft) && usesMedia(doc, source.paths, id)
      } else {
        const { docs } = await req.payload.find({
          collection: source.slug,
          pagination: false,
          ...base,
        })
        for (const doc of docs) {
          if (countsAsLive(doc, draft) && usesMedia(doc, source.paths, id)) {
            used = true
            const t = (doc as { title?: unknown }).title
            const values = t && typeof t === 'object' ? Object.values(t) : [t]
            title = values.find((v) => typeof v === 'string' && v.trim()) as string | undefined
            break
          }
        }
      }
    }
    if (used) found.push(title ? `${source.name[lang]} "${title}"` : source.name[lang])
  }
  return found
}

export const blockDeleteWhenInUse: CollectionBeforeDeleteHook = async ({ id, req, context }) => {
  // Only the seed reset sets this (scripts, never the admin UI).
  if (context?.skipMediaInUseCheck) return
  const places = await findMediaUsage(id, req)
  if (places.length === 0) return
  const list = places.join(', ')
  throw new APIError(
    req.i18n?.language === 'th'
      ? `ไม่สามารถลบไฟล์นี้ได้ เพราะยังถูกใช้อยู่ใน: ${list} กรุณาเปลี่ยนหรือเอารูปนี้ออกจากที่เหล่านั้นก่อน แล้วจึงลบไฟล์`
      : `This file cannot be deleted because it is still used in: ${list}. Please replace or remove it there first, then delete the file.`,
    400,
    undefined,
    true,
  )
}
