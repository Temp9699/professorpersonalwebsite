import type { GlobalConfig, Field } from 'payload'

import { authenticated } from '@/access/authenticated'
import { authenticatedOrPublished } from '@/access/authenticatedOrPublished'
import { revalidateGlobal } from '@/hooks/revalidate'
import { adminGroups, globalDraftVersions } from '@/utilities/admin'
import { localizedPreview } from '@/utilities/localizedPreview'
import { currentValue, currentValueInfo } from '@/fields/currentValue'

const homeStyles: Record<string, string> = {
  affiliation: 'meta',
  honorific: 'body',
  name: 'display',
  tagline: 'lede',
  workTitle: 'section',
  recentTitle: 'section',
}
function textSlot(name: string, en: string, th: string, hidden = false): Field[] {
  return [
    {
      type: 'collapsible',
      label: { en, th },
      ...(hidden ? { admin: { condition: () => false } } : {}),
      fields: [
        {
          name,
          type: 'textarea',
          localized: true,
          label: { en, th },
          admin: {
            components: currentValue('home-page'),
            description: currentValueInfo,
          },
        },
        {
          type: 'row',
          fields: [
            {
              name: name + 'Style',
              type: 'select',
              defaultValue: 'original',
              label: { en: 'Style', th: 'รูปแบบ' },
              options: [
                { value: 'original', label: { en: 'Original', th: 'เดิม' } },
                { value: 'display', label: { en: 'Title', th: 'ชื่อหลัก' } },
                { value: 'h2', label: { en: 'Heading', th: 'หัวข้อ' } },
                { value: 'body', label: { en: 'Normal', th: 'ปกติ' } },
              ],
            },
            {
              name: name + 'Size',
              type: 'number',
              min: 85,
              max: 125,
              defaultValue: 100,
              label: { en: 'Size (px)', th: 'ขนาด (px)' },
              admin: {
                components: {
                  Field: {
                    path: '@/components/PixelSize',
                    clientProps: {
                      originalStyle: homeStyles[name],
                      styleField: name + 'Style',
                      textField: name,
                    },
                  },
                },
              },
            },
          ],
        },
      ],
    },
  ]
}
/** Home page choices: the ordered "Selected Work" list and how many recent activities to show. */
export const HomePage: GlobalConfig<'home-page'> = {
  slug: 'home-page',
  label: { en: 'Home Page', th: 'หน้าแรก' },
  access: {
    read: authenticatedOrPublished,
    update: authenticated,
  },
  admin: {
    group: adminGroups.pages,
    description: {
      en: 'Choose the works highlighted on the Home page. Your name and portrait are shared across pages.',
      th: 'เลือกผลงานที่จะแสดงเด่นในหน้าแรก ชื่อและรูปถ่ายใช้ร่วมกับหน้าอื่น',
    },
    ...localizedPreview(() => '/', 'home-page'),
  },
  fields: [
    // Retain legacy values and versions while removing this slot from the editor and site.
    ...textSlot('affiliation', 'Top line', 'สังกัด', true),
    ...textSlot('honorific', 'Academic title', 'ตำแหน่งทางวิชาการ'),
    ...textSlot('name', 'Name', 'ชื่อ'),
    ...textSlot('tagline', 'Introduction', 'คำนำ'),
    {
      name: 'portrait',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { like: 'image/' } },
      label: { en: 'Portrait · Home and About', th: 'รูปถ่ายหน้าแรกและหน้าเกี่ยวกับฉัน' },
      admin: {
        components: currentValue('home-page'),
        description: {
          en: 'Choose a replacement or clear to use the original portrait.',
          th: 'เลือกรูปใหม่หรือเอาออกเพื่อใช้รูปเดิม',
        },
      },
    },
    ...textSlot('workTitle', 'Selected Work heading', 'หัวข้อผลงานเด่น'),
    ...textSlot('recentTitle', 'Recent Activity heading', 'หัวข้อกิจกรรมล่าสุด'),
    {
      name: 'selectedWork',
      type: 'array',
      maxRows: 6,
      label: { en: 'Selected Work', th: 'ผลงานเด่น (Selected Work)' },
      labels: {
        singular: { en: 'Work', th: 'ผลงาน' },
        plural: { en: 'Works', th: 'ผลงาน' },
      },
      admin: {
        description: {
          en: 'Up to 6 items, shown in this order. Drag to reorder. Each links to its place on the website.',
          th: 'ได้สูงสุด 6 รายการ แสดงตามลำดับนี้ ลากเพื่อจัดลำดับใหม่ได้ แต่ละรายการจะลิงก์ไปยังตำแหน่งของรายการนั้นบนเว็บไซต์',
        },
      },
      fields: [
        {
          name: 'item',
          type: 'relationship',
          relationTo: ['publications', 'entries', 'activities'],
          required: true,
          label: { en: 'Work', th: 'ผลงาน' },
          admin: {
            description: {
              en: 'Pick a publication, a CV entry (e.g. a project or a book) or an activity. Only published items appear on the website.',
              th: 'เลือกผลงานตีพิมพ์ รายการประวัติผลงาน (เช่น โครงการหรือหนังสือ) หรือกิจกรรม เว็บไซต์จะแสดงเฉพาะรายการที่เผยแพร่แล้ว',
            },
          },
        },
        {
          name: 'label',
          type: 'text',
          localized: true,
          label: { en: 'Small line (optional)', th: 'บรรทัดเล็ก (ไม่บังคับ)' },
          admin: {
            components: currentValue('home-page'),
            description: {
              en: 'Replaces the automatic grey line under the title, e.g. "Publication · Discover Sustainability, 2026". Leave empty to use the automatic one.',
              th: 'ใช้แทนบรรทัดสีเทาอัตโนมัติใต้ชื่อ เช่น "Publication · Discover Sustainability, 2026" เว้นว่างเพื่อใช้ข้อความอัตโนมัติ',
            },
          },
        },
      ],
    },
    {
      name: 'recentActivityCount',
      type: 'number',
      min: 1,
      max: 6,
      defaultValue: 3,
      required: true,
      label: { en: 'Number of recent activities', th: 'จำนวนกิจกรรมล่าสุด' },
      admin: {
        description: {
          en: 'How many of the newest published activities to list under "Recent Activity" (1–6).',
          th: 'จำนวนกิจกรรมที่เผยแพร่ล่าสุดที่จะแสดงในส่วน "Recent Activity" (1–6)',
        },
      },
    },
  ],
  hooks: {
    afterChange: [revalidateGlobal('/', 'layout')],
  },
  versions: globalDraftVersions,
}
