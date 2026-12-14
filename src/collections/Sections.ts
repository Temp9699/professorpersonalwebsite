import type { CollectionConfig } from 'payload'

import { anyone } from '@/access/anyone'
import { authenticated } from '@/access/authenticated'
import { validateTitleInAnyLocale } from '@/fields/validate'
import { revalidateCollection, sectionPagePaths } from '@/hooks/revalidate'
import type { Section } from '@/payload-types'
import { adminGroups, hideUntitledDrafts } from '@/utilities/admin'
import { localizedPreview } from '@/utilities/localizedPreview'
import { pageLabels, pagePath, sectionPageKeys, type SectionPageKey } from '@/utilities/pages'

/**
 * Headings that group the items on a CV page ("Degrees", "Journal Articles" …). Structural, so no
 * drafts: changes go live on save (content-model.md).
 */
export const Sections: CollectionConfig<'sections'> = {
  slug: 'sections',
  labels: {
    singular: { en: 'Section', th: 'หัวข้อย่อย' },
    plural: { en: 'Sections', th: 'หัวข้อย่อย' },
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  defaultSort: ['page', 'sortOrder'],
  admin: {
    group: adminGroups.cv,
    useAsTitle: 'title',
    baseListFilter: hideUntitledDrafts,
    defaultColumns: ['title', 'page', 'sortOrder'],
    description: {
      en: 'The headings that group items on a page, e.g. "Degrees" on Education. Every entry, publication and activity belongs to one section. A section with no published items is hidden on the website.',
      th: 'หัวข้อที่ใช้จัดกลุ่มรายการในแต่ละหน้า เช่น "Degrees" ในหน้าการศึกษา ทุกรายการ ผลงานตีพิมพ์ และกิจกรรม ต้องอยู่ในหัวข้อย่อยหนึ่งหัวข้อ หัวข้อที่ยังไม่มีรายการที่เผยแพร่จะไม่แสดงบนเว็บไซต์',
    },
    ...localizedPreview((data) => (data?.page ? pagePath(data.page as SectionPageKey) : '/')),
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      validate: validateTitleInAnyLocale('sections'),
      localized: true,
      label: { en: 'Heading', th: 'ชื่อหัวข้อ' },
      admin: {
        components: { Cell: '@/components/AdminTitleCell' },
        description: {
          en: 'Shown above the group of items, e.g. "Degrees". By design, headings are in English in both languages: copy the English heading into the Thai version unless you want a Thai heading. Required in Thai or English (one is enough).',
          th: 'แสดงเหนือกลุ่มรายการ เช่น "Degrees" ตามแบบของเว็บไซต์ หัวข้อใช้ภาษาอังกฤษทั้งสองภาษา ให้คัดลอกหัวข้อภาษาอังกฤษมาใส่ในฉบับภาษาไทย เว้นแต่ต้องการใช้หัวข้อภาษาไทย ต้องกรอกอย่างน้อยหนึ่งภาษา (ไทยหรืออังกฤษ)',
        },
      },
    },
    {
      name: 'page',
      type: 'select',
      required: true,
      index: true,
      label: { en: 'Page', th: 'หน้าเว็บ' },
      options: sectionPageKeys.map((key) => ({ value: key, label: pageLabels[key] })),
      admin: {
        position: 'sidebar',
        description: {
          en: 'The page this heading appears on.',
          th: 'หน้าเว็บที่หัวข้อนี้จะแสดง',
        },
      },
    },
    {
      name: 'sortOrder',
      type: 'number',
      defaultValue: 10,
      label: { en: 'Order on the page', th: 'ลำดับในหน้า' },
      admin: {
        position: 'sidebar',
        description: {
          en: 'Smaller numbers are shown first. Use steps of 10 (10, 20, 30) so you can add a section in between later.',
          th: 'ตัวเลขน้อยจะแสดงก่อน แนะนำให้เว้นทีละ 10 (10, 20, 30) เพื่อให้แทรกหัวข้อใหม่ระหว่างกลางได้ภายหลัง',
        },
      },
    },
  ],
  hooks: {
    ...revalidateCollection<Section>((doc) => sectionPagePaths(doc.page)),
  },
}
