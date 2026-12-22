import type { CollectionConfig } from 'payload'

import path from 'path'
import { fileURLToPath } from 'url'

import { authenticated } from '@/access/authenticated'
import { validateInAnyLocale } from '@/fields/validate'
import { blockDeleteWhenInUse, readPublishedMedia } from '@/hooks/mediaInUse'
import { adminGroups } from '@/utilities/admin'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

/** Photos and PDF files. Anonymous reads require a published reference. */
export const Media: CollectionConfig<'media'> = {
  slug: 'media',
  labels: {
    singular: { en: 'Media file', th: 'ไฟล์สื่อ' },
    plural: { en: 'Media', th: 'คลังสื่อ' },
  },
  folders: true,
  access: {
    create: authenticated,
    delete: authenticated,
    read: readPublishedMedia,
    update: authenticated,
  },
  admin: {
    group: adminGroups.library,
    useAsTitle: 'filename',
    defaultColumns: ['filename', 'alt', 'credit', 'updatedAt'],
    description: {
      en: 'All photos and PDF files used on the website. Every photo needs a short description for people who cannot see it.',
      th: 'รูปภาพและไฟล์ PDF ทั้งหมดที่ใช้บนเว็บไซต์ ทุกรูปต้องมีคำอธิบายสั้น ๆ สำหรับผู้ที่มองไม่เห็นภาพ',
    },
  },
  hooks: { beforeDelete: [blockDeleteWhenInUse] },
  fields: [
    {
      name: 'alt',
      type: 'text',
      validate: validateInAnyLocale('media', 'alt', {
        en: 'a description of the image',
        th: 'คำอธิบายภาพ',
      }),
      localized: true,
      label: { en: 'Image description (alt text)', th: 'คำอธิบายภาพ (alt text)' },
      admin: {
        description: {
          en: 'Describe what the photo shows in one sentence, e.g. "Kannapa speaking at a workshop in Bangkok". Read aloud by screen readers. For a PDF, write its title. Required in Thai or English (one is enough); the website shows it in the other language if one is empty.',
          th: 'อธิบายสิ่งที่อยู่ในภาพหนึ่งประโยค เช่น "กาญจน์นภาบรรยายในเวิร์กช็อปที่กรุงเทพฯ" โปรแกรมอ่านหน้าจอจะอ่านข้อความนี้ให้ผู้พิการทางสายตาฟัง หากเป็นไฟล์ PDF ให้ใส่ชื่อเอกสาร ต้องกรอกอย่างน้อยหนึ่งภาษา (ไทยหรืออังกฤษ) หากเว้นว่างอีกภาษา เว็บไซต์จะแสดงข้อความของอีกภาษาแทน',
        },
      },
    },
    {
      name: 'caption',
      type: 'text',
      localized: true,
      label: { en: 'Caption (optional)', th: 'คำบรรยายภาพ (ไม่บังคับ)' },
      admin: {
        description: {
          en: 'Shown under the photo, e.g. in the Gallery.',
          th: 'แสดงใต้ภาพ เช่น ในหน้าแกลเลอรี',
        },
      },
    },
    {
      name: 'credit',
      type: 'text',
      label: { en: 'Photo credit (optional)', th: 'เครดิตภาพ (ไม่บังคับ)' },
      admin: {
        description: {
          en: 'Who took the photo or owns it, e.g. "Photo: Thammasat University". Same in both languages.',
          th: 'ผู้ถ่ายหรือเจ้าของภาพ เช่น "Photo: Thammasat University" ใช้ข้อความเดียวกันทั้งสองภาษา',
        },
      },
    },
  ],
  upload: {
    // Files go to public/media (served by Next.js).
    staticDir: process.env.PAYLOAD_MEDIA_DIR || path.resolve(dirname, '../../public/media'),
    mimeTypes: ['image/*', 'application/pdf'],
    adminThumbnail: 'thumb',
    focalPoint: true,
    imageSizes: [
      // Home + About portrait (the design frames it, no crop).
      { name: 'portrait', width: 800 },
      // Gallery grid and admin thumbnails.
      { name: 'thumb', width: 480 },
      // Gallery / activity photos at full width.
      { name: 'large', width: 1600 },
      // Social sharing image (Open Graph).
      { name: 'og', width: 1200, height: 630, crop: 'center' },
    ],
  },
}
