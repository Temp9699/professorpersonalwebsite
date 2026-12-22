import { APIError, type CollectionConfig } from 'payload'

import { authenticated } from '@/access/authenticated'
import { authenticatedOrPublished } from '@/access/authenticatedOrPublished'
import {
  MIN_YEAR,
  maxYear,
  validateEndYear,
  validateTitleInAnyLocale,
  validateUrl,
} from '@/fields/validate'
import { pageOfSection, revalidateCollection, sectionPagePaths } from '@/hooks/revalidate'
import type { Entry } from '@/payload-types'
import { adminGroups, draftVersions, hideUntitledDrafts } from '@/utilities/admin'
import { localizedPreview } from '@/utilities/localizedPreview'
import { detailBody } from '@/fields/detailBody'
import {
  entryPageKeys,
  pagePath,
  creativeProjectEntryPath,
  researchProjectPath,
} from '@/utilities/pages'

/**
 * One row in a CV list: a degree, a position, a research interest, a project, a consultancy, a
 * book, a translation, an award … It appears on the page of its section.
 */
export const Entries: CollectionConfig<'entries'> = {
  slug: 'entries',
  labels: {
    singular: { en: 'CV entry', th: 'รายการประวัติผลงาน' },
    plural: { en: 'CV entries', th: 'รายการประวัติผลงาน' },
  },
  trash: true,
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  defaultSort: ['-startYear', 'sortOrder'],
  admin: {
    group: adminGroups.cv,
    useAsTitle: 'title',
    baseListFilter: hideUntitledDrafts,
    defaultColumns: ['title', 'section', 'startYear', '_status'],
    description: {
      en: 'One line of your CV: a degree, a position, a research interest, a project, a consultancy, a book, a translation or an award. Choose its section to decide which page it appears on.',
      th: 'หนึ่งรายการในประวัติผลงาน เช่น วุฒิการศึกษา ตำแหน่ง หัวข้อวิจัย โครงการ งานที่ปรึกษา หนังสือ งานแปล หรือรางวัล เลือกหัวข้อย่อยเพื่อกำหนดว่าจะแสดงในหน้าใด',
    },
    ...localizedPreview(async (data, req) => {
      const page = await pageOfSection(data?.section as Entry['section'] | undefined, req)
      return page ? pagePath(page) : '/'
    }),
  },
  fields: [
    {
      name: 'destination',
      type: 'ui',
      admin: { components: { Field: '@/components/EntryPreview' } },
    },
    {
      name: 'section',
      type: 'relationship',
      relationTo: 'sections',
      required: true,
      label: { en: 'Section', th: 'หัวข้อย่อย' },
      filterOptions: { page: { in: entryPageKeys } },
      admin: {
        sortOptions: 'page',
        description: {
          en: 'The heading this item is listed under; it also decides the page (e.g. "Degrees" → Education). Publications and activities have their own lists.',
          th: 'หัวข้อที่รายการนี้จะแสดงอยู่ด้านล่าง และเป็นตัวกำหนดหน้าที่แสดงด้วย (เช่น "Degrees" → หน้าการศึกษา) ผลงานตีพิมพ์และกิจกรรมมีรายการแยกต่างหาก',
        },
      },
    },
    { name: 'entryType', type: 'text', virtual: true, admin: { hidden: true } },
    {
      name: 'title',
      type: 'text',
      validate: validateTitleInAnyLocale('entries'),
      localized: true,
      label: { en: 'Title', th: 'ชื่อรายการ' },
      admin: {
        components: { Cell: '@/components/AdminTitleCell' },
        description: {
          en: 'The main line, e.g. "Ph.D. in Social Development". If you leave the other language empty, the website shows this text there. Required in Thai or English (one is enough).',
          th: 'ข้อความหลักของรายการ เช่น "Ph.D. in Social Development" หากเว้นว่างในอีกภาษา เว็บไซต์จะแสดงข้อความนี้แทน ต้องกรอกอย่างน้อยหนึ่งภาษา (ไทยหรืออังกฤษ)',
        },
      },
    },
    {
      name: 'details',
      type: 'textarea',
      maxLength: 300,
      localized: true,
      label: { en: 'Institution or details', th: 'สถาบันหรือรายละเอียด' },
      admin: {
        description: {
          en: 'The small grey line under the title, e.g. institution and place. Up to 300 characters.',
          th: 'บรรทัดตัวอักษรสีเทาใต้ชื่อรายการ เช่น ชื่อสถาบันและสถานที่ ไม่เกิน 300 ตัวอักษร',
        },
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'startYear',
          type: 'number',
          min: MIN_YEAR,
          max: maxYear(5),
          label: { en: 'Start year', th: 'ปีที่เริ่ม' },
          admin: {
            description: {
              en: 'Western (A.D.) year, e.g. 2019. Leave empty for items without a date, such as research interests.',
              th: 'ปีคริสต์ศักราช (ค.ศ.) เช่น 2019 เว้นว่างได้สำหรับรายการที่ไม่มีปี เช่น หัวข้อวิจัยที่สนใจ',
            },
          },
        },
        {
          name: 'endYear',
          type: 'number',
          min: MIN_YEAR,
          max: maxYear(5),
          validate: validateEndYear,
          label: { en: 'End year', th: 'ปีที่สิ้นสุด' },
          admin: {
            description: {
              en: 'Western (A.D.) year. Leave empty for a single year.',
              th: 'ปีคริสต์ศักราช (ค.ศ.) เว้นว่างได้หากเป็นปีเดียว',
            },
          },
        },
      ],
    },
    {
      name: 'ongoing',
      validate: (value, { siblingData, req }) => {
        const { startYear, endYear } = siblingData as Entry
        return (
          !value ||
          (!!startYear && !endYear) ||
          (req.i18n.language === 'th'
            ? 'กรอกปีเริ่มต้นและเว้นปีสิ้นสุด'
            : 'Enter a start year and leave the end blank.')
        )
      },
      type: 'checkbox',
      label: { en: 'Still ongoing', th: 'ยังดำเนินอยู่' },
      admin: {
        description: {
          en: 'Tick to show "Since 2019" instead of a year range.',
          th: 'ติ๊กเพื่อแสดงเป็น "ตั้งแต่ 2019" แทนช่วงปี',
        },
      },
    },
    {
      name: 'dateText',
      type: 'text',
      localized: true,
      label: { en: 'Date text (optional)', th: 'ข้อความวันที่ (ไม่บังคับ)' },
      admin: {
        description: {
          en: 'Only for unusual dates, e.g. "2010 and 2011". When filled, it replaces the years above on the website. Write years in A.D.; the Thai site converts them to B.E. when the Buddhist calendar is on.',
          th: 'ใช้เฉพาะกรณีวันที่ไม่ปกติ เช่น "2010 และ 2011" หากกรอกไว้ เว็บไซต์จะแสดงข้อความนี้แทนปีด้านบน ให้เขียนปีเป็น ค.ศ. ฉบับภาษาไทยจะแปลงเป็น พ.ศ. ให้เมื่อเปิดใช้ปฏิทินพุทธ',
        },
      },
    },
    {
      name: 'link',
      type: 'text',
      validate: validateUrl,
      label: { en: 'Link (optional)', th: 'ลิงก์ (ไม่บังคับ)' },
      admin: {
        description: {
          en: 'A web page about this item, starting with https://. Adds an arrow → that opens it in a new tab.',
          th: 'ลิงก์ไปยังเว็บไซต์ที่เกี่ยวข้อง ขึ้นต้นด้วย https:// จะแสดงลูกศร → ที่เปิดในแท็บใหม่',
        },
      },
    },
    {
      name: 'sortOrder',
      type: 'number',
      label: { en: 'Order within the section', th: 'ลำดับในหัวข้อย่อย' },
      admin: {
        position: 'sidebar',
        description: {
          en: 'Items are sorted newest year first. Use this number only to change the order of items with the same year (smaller first).',
          th: 'รายการจะเรียงจากปีล่าสุดก่อน ใช้ตัวเลขนี้เฉพาะเมื่อต้องการสลับลำดับรายการที่มีปีเดียวกัน (ตัวเลขน้อยแสดงก่อน)',
        },
      },
    },
    {
      ...detailBody,
      admin: {
        ...detailBody.admin,
        condition: (data) => ['project', 'literature', 'curating'].includes(data.entryType),
      },
    },
  ],
  hooks: {
    beforeChange: [
      ({ data, originalDoc, req }) => {
        const { startYear, endYear, ongoing } = { ...originalDoc, ...data }
        if (
          (ongoing && (startYear == null || endYear != null)) ||
          (endYear != null &&
            (startYear == null || (data._status === 'draft' && endYear < startYear))) ||
          [startYear, endYear].some((y) => y != null && !Number.isInteger(y))
        )
          throw new APIError(
            req.i18n.language === 'th'
              ? 'กรอกปีเริ่มต้นและเว้นปีสิ้นสุดหากยังดำเนินอยู่'
              : 'Use whole years. Enter a start year and leave the end blank for ongoing work.',
            400,
            undefined,
            true,
          )
        return data
      },
    ],
    ...revalidateCollection<Entry>(
      async (doc, req) => [
        ...sectionPagePaths(await pageOfSection(doc.section, req)),
        researchProjectPath(doc.id),
        creativeProjectEntryPath('literature', doc.id),
        creativeProjectEntryPath('curating', doc.id),
      ],
      { sitemap: true },
    ),
  },
  versions: draftVersions,
}
