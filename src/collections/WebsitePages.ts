import { fileField, linkField } from '@/fields/listing'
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
import { currentValue } from '@/fields/currentValue'
import { createServerFeature, lexicalEditor } from '@payloadcms/richtext-lexical'

const inheritBody = createServerFeature({
  key: 'inheritPageBody',
  feature: { ClientFeature: '@/components/CurrentValue/Body#inheritedBodyClient' },
})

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
    ...localizedPreview((data) => pagePath(data.page as TextPageKey), 'website-pages'),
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
        components: currentValue('website-pages'),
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
      label: { en: 'Subtitle / introduction (optional)', th: 'คำบรรยายหรือคำนำ (ไม่บังคับ)' },
      admin: {
        components: currentValue('website-pages'),
        description: { en: 'Optional text below the heading.', th: 'ข้อความใต้หัวเรื่อง (ไม่บังคับ)' },
      },
    },
    {
      name: 'headingSize',
      type: 'number',
      min: 85,
      max: 125,
      defaultValue: 100,
      label: { en: 'Heading size (px)', th: 'ขนาดหัวเรื่อง (px)' },
      admin: {
        components: {
          Field: {
            path: '@/components/PixelSize',
            clientProps: {
              originalStyle: 'heading',
              styleField: 'headingStyle',
              textField: 'title',
            },
          },
        },
      },
    },
    {
      name: 'introStyle',
      type: 'select',
      defaultValue: 'body',
      label: { en: 'Introduction style', th: 'รูปแบบคำนำ' },
      options: [
        { value: 'body', label: { en: 'Normal', th: 'ปกติ' } },
        { value: 'lede', label: { en: 'Large', th: 'ใหญ่' } },
        { value: 'meta', label: { en: 'Caption', th: 'คำบรรยาย' } },
      ],
    },
    {
      name: 'introSize',
      type: 'number',
      min: 85,
      max: 125,
      defaultValue: 100,
      label: { en: 'Introduction size (px)', th: 'ขนาดคำนำ (px)' },
      admin: {
        components: {
          Field: {
            path: '@/components/PixelSize',
            clientProps: {
              originalStyle: 'body',
              styleField: 'introStyle',
              textField: 'intro',
            },
          },
        },
      },
    },
    ...owned(
      'about',
      Profile.fields
        .filter((f) => 'name' in f && aboutFields.includes(f.name))
        .map((field): Field => {
          if (field.type === 'textarea')
            return {
              ...field,
              admin: { ...field.admin, components: currentValue('website-pages') },
            }
          if (field.type !== 'array') return field
          // Legacy URLs were never public. Keep them out of the list until an editor explicitly adds a link.
          return {
            ...field,
            fields: [
              ...field.fields.map((f): Field =>
                f.type === 'text' && f.name === 'url'
                  ? { ...f, admin: { ...f.admin, hidden: true } }
                  : (f.type === 'text' || f.type === 'textarea') && f.localized
                    ? { ...f, admin: { ...f.admin, components: currentValue('website-pages') } }
                    : f,
              ),
              ...(field.name === 'contacts' ? [linkField, fileField] : []),
            ],
          }
        }),
    ),
    // Keep stored legacy photos available to the frontend and existing versions.
    ...Gallery.fields.map(
      (field) => ({ ...field, admin: { ...field.admin, hidden: true } }) as Field,
    ),
    {
      type: 'collapsible',
      label: { en: 'Body', th: 'เนื้อหา' },
      admin: { condition: (data) => ['gallery', 'hopefullyhope'].includes(data.page) },
      fields: HopefullyHope.fields.flatMap((field): Field[] =>
        field.type === 'richText' && field.name === 'body'
          ? [
              {
                ...field,
                editor: lexicalEditor({
                  features: ({ rootFeatures }) => [...rootFeatures, inheritBody()],
                }),
              },
            ]
          : [],
      ),
    },
    ...HopefullyHope.fields.filter((f) => 'name' in f && f.name !== 'body'),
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
            components: currentValue('website-pages'),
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
