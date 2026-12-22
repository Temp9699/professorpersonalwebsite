import { APIError, type CollectionConfig, type Field } from 'payload'
import { authenticated } from '@/access/authenticated'
import { authenticatedOrPublished } from '@/access/authenticatedOrPublished'
import { draftVersions, adminGroups } from '@/utilities/admin'
import { localizedPreview } from '@/utilities/localizedPreview'
import { pageLabels, pagePath, textPageKeys, type TextPageKey } from '@/utilities/pages'
import { revalidateLocalized } from '@/i18n/revalidate'
import { Profile } from '@/globals/Profile'
import { Gallery } from '@/globals/Gallery'
import { HopefullyHope } from '@/globals/HopefullyHope'

export const aboutFields = ['roleLine', 'biography', 'contacts']

// Reuse the existing localized array definitions, including row IDs and field validators.
function owned(key: TextPageKey, fields: Field[]): Field[] {
  return [
    {
      type: 'collapsible',
      label: pageLabels[key],
      admin: { condition: (data) => data.page === key },
      fields,
    },
  ]
}

export const WebsitePages: CollectionConfig<'website-pages'> = {
  slug: 'website-pages',
  labels: {
    singular: { en: 'Website page', th: 'หน้าเว็บไซต์' },
    plural: { en: 'Website Pages', th: 'หน้าเว็บไซต์' },
  },
  access: {
    read: authenticatedOrPublished,
    update: authenticated,
    create: () => false,
    delete: () => false,
  },
  admin: {
    group: adminGroups.pages,
    useAsTitle: 'title',
    defaultColumns: ['page', 'title', '_status'],
    ...localizedPreview((data) => pagePath(data.page as TextPageKey)),
  },
  fields: [
    {
      name: 'page',
      type: 'select',
      required: true,
      unique: true,
      options: textPageKeys.map((value) => ({ value, label: pageLabels[value] })),
      label: { en: 'Page', th: 'หน้าเว็บ' },
      admin: {
        readOnly: true,
        description: { en: 'Permanent website address.', th: 'ที่อยู่ถาวรของหน้าเว็บ' },
      },
    },
    {
      name: 'relatedEditors',
      type: 'ui',
      admin: { components: { Field: '@/components/PageActions' } },
    },
    {
      name: 'title',
      type: 'text',
      localized: true,
      label: { en: 'Heading', th: 'หัวเรื่อง' },
      admin: {
        description: { en: 'The main title at the top of this page.', th: 'หัวเรื่องหลักที่ด้านบนของหน้า' },
      },
    },
    {
      name: 'headingStyle',
      type: 'select',
      options: [
        { value: 'heading', label: { en: 'Page heading', th: 'หัวเรื่องหลัก' } },
        { value: 'section', label: { en: 'Section heading', th: 'หัวข้อย่อย' } },
      ],
      defaultValue: 'heading',
      label: { en: 'Heading style', th: 'รูปแบบหัวเรื่อง' },
      admin: {
        description: {
          en: 'Use the site’s standard or smaller heading size.',
          th: 'เลือกขนาดหัวเรื่องมาตรฐานหรือขนาดเล็ก',
        },
      },
    },
    {
      name: 'intro',
      type: 'textarea',
      localized: true,
      label: { en: 'Introduction', th: 'คำนำ' },
      admin: {
        description: { en: 'Optional text below the heading.', th: 'ข้อความใต้หัวเรื่อง (ไม่บังคับ)' },
      },
    },
    ...owned(
      'about',
      Profile.fields.filter((f) => 'name' in f && aboutFields.includes(f.name)),
    ),
    ...owned('gallery', Gallery.fields),
    {
      type: 'collapsible',
      label: { en: 'Body', th: 'เนื้อหา' },
      admin: { condition: (data) => ['gallery', 'hopefullyhope'].includes(data.page) },
      fields: HopefullyHope.fields.filter((f) => 'name' in f && f.name === 'body'),
    },
    ...owned(
      'hopefullyhope',
      HopefullyHope.fields.filter((f) => 'name' in f && f.name !== 'body'),
    ),
    {
      type: 'collapsible',
      label: { en: 'Contents menu', th: 'เมนูสารบัญ' },
      admin: { condition: (data) => !['literature', 'curating'].includes(data.page) },
      fields: [
        {
          name: 'menuLabel',
          type: 'text',
          localized: true,
          label: { en: 'Menu label', th: 'ชื่อในเมนู' },
          admin: {
            description: {
              en: 'Leave blank to follow the page heading.',
              th: 'เว้นว่างเพื่อใช้หัวเรื่องของหน้า',
            },
          },
        },
        {
          name: 'showInMenu',
          type: 'checkbox',
          defaultValue: true,
          label: { en: 'Show in menu', th: 'แสดงในเมนู' },
          admin: {
            description: {
              en: 'Hiding a menu item keeps its page online.',
              th: 'ซ่อนจากเมนูโดยที่ยังเปิดหน้าได้',
            },
          },
        },
      ],
    },
  ],
  versions: draftVersions,
  hooks: {
    beforeChange: [
      ({ data, originalDoc }) => {
        if (
          !textPageKeys.includes(data.page ?? originalDoc?.page) ||
          (originalDoc?.page && data.page !== undefined && data.page !== originalDoc.page)
        )
          throw new APIError('Invalid page key', 400)
        return data
      },
    ],
    afterChange: [
      ({ doc, req }) => {
        if (!req.context.disableRevalidate) revalidateLocalized('/', 'layout')
        return doc
      },
    ],
  },
}
