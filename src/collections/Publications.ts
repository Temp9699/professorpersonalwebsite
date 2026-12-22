import type { CollectionConfig } from 'payload'

import { authenticated } from '@/access/authenticated'
import { authenticatedOrPublished } from '@/access/authenticatedOrPublished'
import {
  MIN_YEAR,
  maxYear,
  normalizeDoi,
  validateDoi,
  validateInAnyLocale,
  validateTitleInAnyLocale,
  validateUrl,
} from '@/fields/validate'
import { revalidateCollection } from '@/hooks/revalidate'
import type { Publication } from '@/payload-types'
import { adminGroups, draftVersions, hideUntitledDrafts } from '@/utilities/admin'
import { localizedPreview } from '@/utilities/localizedPreview'
import { detailBody } from '@/fields/detailBody'
import { pagePath, publicationPath } from '@/utilities/pages'

/** Journal articles, books and chapters on the Academic Publications page. */
export const Publications: CollectionConfig<'publications'> = {
  slug: 'publications',
  labels: {
    singular: { en: 'Publication', th: 'ผลงานตีพิมพ์' },
    plural: { en: 'Publications', th: 'ผลงานตีพิมพ์' },
  },
  trash: true,
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  defaultSort: ['-year', 'sortOrder'],
  admin: {
    group: adminGroups.cv,
    useAsTitle: 'title',
    baseListFilter: hideUntitledDrafts,
    defaultColumns: ['title', 'year', 'section', '_status'],
    description: {
      en: 'Your journal articles, books and book chapters. They are listed on Academic Publications, newest year first.',
      th: 'บทความวารสาร หนังสือ และบทในหนังสือ แสดงในหน้าผลงานตีพิมพ์ทางวิชาการ เรียงจากปีล่าสุด',
    },
    ...localizedPreview((data) =>
      data.id ? publicationPath(String(data.id)) : pagePath('publications'),
    ),
  },
  fields: [
    {
      name: 'destination',
      type: 'ui',
      admin: { components: { Field: '@/components/EntryPreview' } },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: { en: 'Listing details', th: 'ข้อมูลรายการ' },
          fields: [
            {
              name: 'section',
              type: 'relationship',
              relationTo: 'sections',
              required: true,
              label: { en: 'Section', th: 'หัวข้อย่อย' },
              filterOptions: { page: { equals: 'publications' } },
              admin: {
                description: {
                  en: 'The heading on the Publications page, e.g. "Journal Articles" or "Books & Chapters".',
                  th: 'หัวข้อในหน้าผลงานตีพิมพ์ เช่น "Journal Articles" หรือ "Books & Chapters"',
                },
              },
            },
            {
              name: 'title',
              type: 'text',
              validate: validateTitleInAnyLocale('publications'),
              localized: true,
              label: { en: 'Title', th: 'ชื่อผลงาน' },
              admin: {
                components: { Cell: '@/components/AdminTitleCell' },
                description: {
                  en: 'The title as published. If you leave the other language empty, the website shows this title there. Required in Thai or English (one is enough).',
                  th: 'ชื่อผลงานตามที่ตีพิมพ์ หากเว้นว่างในอีกภาษา เว็บไซต์จะแสดงชื่อนี้แทน ต้องกรอกอย่างน้อยหนึ่งภาษา (ไทยหรืออังกฤษ)',
                },
              },
            },
            {
              name: 'authors',
              type: 'text',
              validate: validateInAnyLocale('publications', 'authors', {
                en: 'the authors',
                th: 'ชื่อผู้แต่ง',
              }),
              localized: true,
              label: { en: 'Authors', th: 'ผู้แต่ง' },
              admin: {
                description: {
                  en: 'As in the citation, e.g. "Pongponrat, K., & Ishii, K." Required in Thai or English (one is enough).',
                  th: 'เขียนแบบเดียวกับในการอ้างอิง เช่น "Pongponrat, K., & Ishii, K." ต้องกรอกอย่างน้อยหนึ่งภาษา (ไทยหรืออังกฤษ)',
                },
              },
            },
            {
              name: 'citation',
              type: 'text',
              localized: true,
              label: { en: 'Journal / publisher', th: 'วารสาร / สำนักพิมพ์' },
              admin: {
                description: {
                  en: 'Where it was published, with volume and pages, e.g. "Discover Sustainability, 7, 1421".',
                  th: 'แหล่งที่ตีพิมพ์ พร้อมปีที่ (volume) และเลขหน้า เช่น "Discover Sustainability, 7, 1421"',
                },
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'year',
                  type: 'number',
                  required: true,
                  min: MIN_YEAR,
                  max: maxYear(1),
                  label: { en: 'Year', th: 'ปีที่ตีพิมพ์' },
                  admin: {
                    description: {
                      en: 'Western (A.D.) year, e.g. 2026.',
                      th: 'ปีคริสต์ศักราช (ค.ศ.) เช่น 2026',
                    },
                  },
                },
                {
                  name: 'language',
                  type: 'select',
                  required: true,
                  label: { en: 'Language of the work', th: 'ภาษาของผลงาน' },
                  options: [
                    { value: 'th', label: { en: 'Thai', th: 'ภาษาไทย' } },
                    { value: 'en', label: { en: 'English', th: 'ภาษาอังกฤษ' } },
                    { value: 'other', label: { en: 'Other', th: 'ภาษาอื่น' } },
                  ],
                  admin: {
                    description: {
                      en: 'The language the work itself is written in.',
                      th: 'ภาษาที่ใช้เขียนผลงานชิ้นนี้',
                    },
                  },
                },
              ],
            },
            {
              name: 'indexing',
              type: 'select',
              label: { en: 'Indexing (optional)', th: 'ฐานข้อมูล/ควอไทล์ (ไม่บังคับ)' },
              options: [
                { value: 'q1', label: 'Q1' },
                { value: 'q2', label: 'Q2' },
                { value: 'q3', label: 'Q3' },
                { value: 'q4', label: 'Q4' },
                { value: 'tci1', label: 'TCI 1' },
                { value: 'tci2', label: 'TCI 2' },
                { value: 'other', label: { en: 'Other', th: 'อื่น ๆ' } },
              ],
              admin: {
                description: {
                  en: 'For your own records; not shown on the website for now.',
                  th: 'สำหรับบันทึกของคุณเอง ขณะนี้ยังไม่แสดงบนเว็บไซต์',
                },
              },
            },
            {
              name: 'doi',
              type: 'text',
              validate: validateDoi,
              hooks: { beforeValidate: [normalizeDoi] },
              label: { en: 'DOI (optional)', th: 'DOI (ไม่บังคับ)' },
              admin: {
                description: {
                  en: 'For example 10.1007/s43621-026-01421-9. You can paste the full doi.org link; it is shortened automatically. Adds an arrow → to the article.',
                  th: 'เช่น 10.1007/s43621-026-01421-9 สามารถวางลิงก์ doi.org แบบเต็มได้ ระบบจะตัดให้อัตโนมัติ และจะแสดงลูกศร → ไปยังบทความ',
                },
              },
            },
            {
              name: 'url',
              type: 'text',
              validate: validateUrl,
              label: { en: 'Web link (optional)', th: 'ลิงก์เว็บ (ไม่บังคับ)' },
              admin: {
                description: {
                  en: 'Only needed when there is no DOI: the page of the work, starting with https://.',
                  th: 'ใช้เมื่อไม่มี DOI เท่านั้น: ลิงก์หน้าเว็บของผลงาน ขึ้นต้นด้วย https://',
                },
              },
            },
            {
              name: 'pdf',
              type: 'upload',
              relationTo: 'media',
              filterOptions: { mimeType: { equals: 'application/pdf' } },
              label: { en: 'PDF file (optional)', th: 'ไฟล์ PDF (ไม่บังคับ)' },
              admin: {
                description: {
                  en: 'Upload only if you are allowed to share the file publicly.',
                  th: 'อัปโหลดเฉพาะเมื่อได้รับอนุญาตให้เผยแพร่ไฟล์ต่อสาธารณะ',
                },
              },
            },
            {
              name: 'abstract',
              type: 'textarea',
              localized: true,
              label: { en: 'Abstract (optional)', th: 'บทคัดย่อ (ไม่บังคับ)' },
              admin: {
                description: {
                  en: 'Kept for later; not shown on the website for now.',
                  th: 'เก็บไว้ใช้ภายหลัง ขณะนี้ยังไม่แสดงบนเว็บไซต์',
                },
              },
            },
            {
              name: 'sortOrder',
              type: 'number',
              label: { en: 'Order within the year', th: 'ลำดับภายในปีเดียวกัน' },
              admin: {
                position: 'sidebar',
                description: {
                  en: 'Publications are sorted newest year first. Use this number only to change the order within the same year (smaller first).',
                  th: 'ผลงานจะเรียงจากปีล่าสุดก่อน ใช้ตัวเลขนี้เฉพาะเมื่อต้องการสลับลำดับผลงานในปีเดียวกัน (ตัวเลขน้อยแสดงก่อน)',
                },
              },
            },
          ],
        },
        { label: { en: 'Full page', th: 'หน้าเต็ม' }, fields: [detailBody] },
      ],
    },
  ],
  hooks: {
    ...revalidateCollection<Publication>(
      (doc) => [pagePath('publications'), publicationPath(doc.id), '/'],
      { sitemap: true },
    ),
  },
  versions: draftVersions,
}
