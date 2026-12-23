import { period, fileField, linkField, checkPeriod } from '@/fields/listing'
import type {
  CollectionConfig,
  DefaultValue,
  PayloadRequest,
  TextareaField,
  TextField,
  UploadField,
} from 'payload'

import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'

import { authenticated } from '@/access/authenticated'
import { authenticatedOrPublished } from '@/access/authenticatedOrPublished'
import { asciiSlugField } from '@/fields/slug'
import { validateTitleInAnyLocale } from '@/fields/validate'
import { revalidateCollection } from '@/hooks/revalidate'
import type { Activity } from '@/payload-types'
import { adminGroups, draftVersions, hideUntitledDrafts } from '@/utilities/admin'
import { localizedPreview } from '@/utilities/localizedPreview'
import { activityPath, pagePath } from '@/utilities/pages'

/**
 * New activities go into the first Consultancy section ("Lectures & Workshops").
 * Payload awaits `defaultValue` functions (verified in `payload/dist/fields/getDefaultValue.js`),
 * but its type only allows sync values — hence the cast.
 */
const firstConsultancySection = (async ({ req }: { req: PayloadRequest }) => {
  const { docs } = await req.payload.find({
    collection: 'sections',
    where: { page: { equals: 'consultancy' } },
    sort: 'sortOrder',
    limit: 1,
    depth: 0,
    req,
  })
  return docs[0]?.id
}) as unknown as DefaultValue

/** Adds help text to a plugin field without dropping its custom admin component. */
const withHelp = <F extends TextField | TextareaField | UploadField>(
  field: F,
  description: { en: string; th: string },
): F => ({ ...field, admin: { ...field.admin, description } })

/** Talks, workshops, keynotes and panels. Legacy slugs redirect to the Consultancy list. */
export const Activities: CollectionConfig<'activities'> = {
  slug: 'activities',
  labels: {
    singular: { en: 'Activity', th: 'กิจกรรม' },
    plural: { en: 'Activities', th: 'กิจกรรม' },
  },
  trash: true,
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  defaultSort: '-date',
  admin: {
    group: adminGroups.cv,
    useAsTitle: 'title',
    baseListFilter: hideUntitledDrafts,
    defaultColumns: ['title', 'section', 'date', '_status'],
    description: {
      en: 'Talks, workshops, keynotes and panels. The newest ones appear on the Home page under "Recent Activity".',
      th: 'การบรรยาย เวิร์กช็อป ปาฐกถา และการเสวนา กิจกรรมล่าสุดจะแสดงในหน้าแรกในส่วน "Recent Activity"',
    },
    ...localizedPreview(() => pagePath('consultancy'), 'activities'),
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
          label: { en: 'Content', th: 'เนื้อหา' },
          fields: [
            {
              name: 'title',
              type: 'text',
              validate: validateTitleInAnyLocale('activities'),
              localized: true,
              label: { en: 'Title', th: 'ชื่อกิจกรรม' },
              admin: {
                components: { Cell: '@/components/AdminTitleCell' },
                description: {
                  en: 'e.g. "Safe City Innovator". English can also appear on Thai pages. Add an English title for the English page.',
                  th: 'เช่น "Safe City Innovator" เพิ่มชื่อภาษาอังกฤษเพื่อแสดงในหน้าภาษาอังกฤษ',
                },
              },
            },
            {
              name: 'date',
              type: 'date',
              label: { en: 'Date of the activity', th: 'วันที่จัดกิจกรรม' },
              admin: {
                date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' },
                description: {
                  en: 'Optional exact date. Leave blank if you only know the year.',
                  th: 'เว้นว่างหากทราบเฉพาะปี',
                },
              },
            },
            {
              name: 'section',
              type: 'relationship',
              relationTo: 'sections',
              required: true,
              defaultValue: firstConsultancySection,
              label: { en: 'Section', th: 'หัวข้อย่อย' },
              filterOptions: { page: { equals: 'consultancy' } },
              admin: {
                description: {
                  en: 'The heading on the Consultancy & Public Lectures page, normally "Lectures & Workshops".',
                  th: 'หัวข้อในหน้างานที่ปรึกษาและการบรรยาย โดยปกติคือ "Lectures & Workshops"',
                },
              },
            },
            {
              name: 'summary',
              type: 'text',
              maxLength: 160,
              localized: true,
              label: { en: 'Description', th: 'คำอธิบายสั้น' },
              admin: {
                description: {
                  en: 'One line shown under the title in lists, e.g. "LEGO® SERIOUS PLAY® workshop". Up to 160 characters.',
                  th: 'ข้อความหนึ่งบรรทัดที่แสดงใต้ชื่อในรายการ เช่น "LEGO® SERIOUS PLAY® workshop" ไม่เกิน 160 ตัวอักษร',
                },
              },
            },
            {
              name: 'subtitle',
              type: 'text',
              maxLength: 200,
              localized: true,
              label: { en: 'Subtitle', th: 'คำบรรยายรอง' },
              admin: {
                hidden: true,
                description: {
                  en: 'The line under the title on the activity page, e.g. "Panel at the Japanese Film Festival 2026". Up to 200 characters.',
                  th: 'บรรทัดใต้ชื่อในหน้ากิจกรรม เช่น "วงเสวนาในงาน Japanese Film Festival 2026" ไม่เกิน 200 ตัวอักษร',
                },
              },
            },
            {
              name: 'body',
              type: 'richText',
              localized: true,
              label: { en: 'Text', th: 'เนื้อหา' },
              admin: {
                hidden: true,
                description: {
                  en: 'What happened, who organised it and where. If you leave the other language empty, the website shows this text with a short "available in … only" note.',
                  th: 'เล่าว่าเป็นกิจกรรมอะไร ใครจัด และจัดที่ไหน หากเว้นว่างในอีกภาษา เว็บไซต์จะแสดงข้อความนี้พร้อมหมายเหตุสั้น ๆ ว่ามีเฉพาะภาษาเดียว',
                },
              },
            },
            {
              name: 'images',
              type: 'array',
              label: { en: 'Photos (optional)', th: 'รูปภาพ (ไม่บังคับ)' },
              labels: {
                singular: { en: 'Photo', th: 'รูปภาพ' },
                plural: { en: 'Photos', th: 'รูปภาพ' },
              },
              admin: {
                hidden: true,
                description: {
                  en: 'Shown on the activity page in this order. Drag to reorder.',
                  th: 'แสดงในหน้ากิจกรรมตามลำดับนี้ ลากเพื่อจัดลำดับใหม่ได้',
                },
              },
              fields: [
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                  required: true,
                  label: { en: 'Photo', th: 'รูปภาพ' },
                  admin: {
                    description: {
                      en: 'Choose or upload a photo. Its description, caption and credit are edited in the Media library.',
                      th: 'เลือกหรืออัปโหลดรูปภาพ คำอธิบายภาพ คำบรรยาย และเครดิต แก้ไขได้ในคลังสื่อ',
                    },
                  },
                },
              ],
            },
          ],
        },
        {
          name: 'meta',
          admin: { condition: () => false },
          label: { en: 'Search engines (SEO)', th: 'การแสดงผลบน Google (SEO)' },
          localized: true,
          description: {
            en: 'Optional. How this page looks in Google and when shared on social media. Empty fields use the title and short description.',
            th: 'ไม่บังคับ ใช้กำหนดว่าหน้านี้จะแสดงอย่างไรใน Google และเมื่อแชร์ในโซเชียลมีเดีย หากเว้นว่างจะใช้ชื่อและคำอธิบายสั้นแทน',
          },
          fields: [
            OverviewField({
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              imagePath: 'meta.image',
            }),
            withHelp(MetaTitleField({ hasGenerateFn: true }), {
              en: 'The title shown in Google. "Auto-generate" copies the activity title.',
              th: 'ชื่อที่แสดงใน Google ปุ่ม "Auto-generate" จะคัดลอกชื่อกิจกรรมมาให้',
            }),
            withHelp(MetaImageField({ relationTo: 'media' }), {
              en: 'The picture shown when the page is shared. Landscape works best.',
              th: 'รูปที่แสดงเมื่อมีการแชร์หน้านี้ ภาพแนวนอนจะแสดงผลได้ดีที่สุด',
            }),
            withHelp(MetaDescriptionField({}), {
              en: 'One or two sentences shown under the title in Google.',
              th: 'หนึ่งถึงสองประโยคที่แสดงใต้ชื่อในผลการค้นหาของ Google',
            }),
            PreviewField({
              hasGenerateFn: true,
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
          ],
        },
      ],
    },
    {
      name: 'startYear',
      type: 'number',
      min: 1950,
      max: new Date().getFullYear() + 5,
      label: { en: 'Start year', th: 'ปีที่เริ่ม' },
      admin: {
        description: { en: 'Use when the exact date is unknown.', th: 'ใช้เมื่อไม่ทราบวันที่แน่นอน' },
      },
    },
    ...period,
    {
      name: 'sortOrder',
      type: 'number',
      label: { en: 'Order within the same year', th: 'ลำดับในปีเดียวกัน' },
      admin: {
        position: 'sidebar',
        description: {
          en: 'Lower numbers appear first. Leave blank to use the activity date.',
          th: 'เลขน้อยแสดงก่อน เว้นว่างเพื่อเรียงตามวันที่จัดกิจกรรม',
        },
      },
    },
    linkField,
    fileField,
    { ...asciiSlugField(), admin: { hidden: true } },
    {
      name: 'publishedAt',
      type: 'date',
      index: true,
      label: { en: 'First published', th: 'วันที่เผยแพร่ครั้งแรก' },
      admin: {
        hidden: true,
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime' },
        description: {
          en: 'Filled in automatically when you first publish. The Home page shows the most recently published activities.',
          th: 'ระบบกรอกให้อัตโนมัติเมื่อเผยแพร่ครั้งแรก หน้าแรกจะแสดงกิจกรรมที่เผยแพร่ล่าสุด',
        },
      },
      hooks: {
        beforeChange: [
          ({ siblingData, value, previousValue }) =>
            siblingData._status === 'published' && !value && !previousValue
              ? new Date().toISOString()
              : value,
        ],
      },
    },
  ],
  hooks: {
    beforeValidate: [
      ({ data, originalDoc }) => {
        if (data && originalDoc?.slug) data.slug = originalDoc.slug
        if (data && !data.slug && !data.date)
          data.slug =
            'activity-' + (data.startYear ? data.startYear + '-' : '') + crypto.randomUUID()
        return data
      },
    ],
    beforeChange: [checkPeriod],
    ...revalidateCollection<Activity>(
      (doc) => [...(doc.slug ? [activityPath(doc.slug)] : []), pagePath('consultancy'), '/'],
      { sitemap: true },
    ),
  },
  versions: draftVersions,
}
