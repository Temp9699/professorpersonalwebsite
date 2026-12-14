import { slugField, type RowField } from 'payload'

type Slugify = NonNullable<NonNullable<Parameters<typeof slugField>[0]>['slugify']>

/** Lower-case ASCII words joined by "-" (accents removed, Thai and symbols dropped). */
export const toAsciiSlug = (value: unknown): string =>
  typeof value === 'string'
    ? value
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 80)
        .replace(/-+$/g, '')
    : ''

/**
 * Slugs are shared by both languages and come from the English title (content-model.md →
 * Conventions). Editing in Thai never changes an existing slug; a new document with only a Thai
 * title gets `activity-YYYY-MM-DD` from its date, which the professor can edit.
 */
const slugifyFromEnglish: Slugify = ({ data, req, valueToSlugify }) => {
  const current = toAsciiSlug(data?.slug)
  if (req.locale !== 'en' && current) return current
  const fromValue = toAsciiSlug(valueToSlugify)
  if (fromValue) return fromValue
  if (current) return current
  const day = typeof data?.date === 'string' ? data.date.slice(0, 10) : ''
  return day ? `activity-${day}` : undefined
}

/** Payload's slug field (auto-generated, lockable) with bilingual labels and ASCII slugs. */
export const asciiSlugField = (): RowField =>
  slugField({
    position: 'sidebar',
    slugify: slugifyFromEnglish,
    overrides: (row) => {
      const [, slug] = row.fields
      if (slug && 'name' in slug && slug.type === 'text') {
        slug.label = { en: 'Web address (slug)', th: 'ชื่อในลิงก์ (slug)' }
        slug.admin = {
          ...slug.admin,
          description: {
            en: 'The last part of the page link, e.g. /activities/safe-city-innovator. Made automatically from the English title; only letters a–z, numbers and "-". Changing it after publishing breaks links that people have shared.',
            th: 'ส่วนท้ายของลิงก์หน้าเว็บ เช่น /activities/safe-city-innovator ระบบสร้างให้อัตโนมัติจากชื่อภาษาอังกฤษ ใช้ได้เฉพาะตัวอักษร a–z ตัวเลข และ "-" หากแก้ไขหลังเผยแพร่แล้ว ลิงก์เดิมที่เคยแชร์ไว้จะใช้ไม่ได้',
          },
        }
      }
      return row
    },
  })
