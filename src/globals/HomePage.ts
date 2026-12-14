import type { GlobalConfig } from 'payload'

import { authenticated } from '@/access/authenticated'
import { authenticatedOrPublished } from '@/access/authenticatedOrPublished'
import { revalidateGlobal } from '@/hooks/revalidate'
import { adminGroups, globalDraftVersions } from '@/utilities/admin'
import { localizedPreview } from '@/utilities/localizedPreview'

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
      en: 'Choose the works highlighted on the Home page. Your name, photo and introduction are edited in Profile.',
      th: 'เลือกผลงานที่จะแสดงเด่นในหน้าแรก ส่วนชื่อ รูปถ่าย และคำแนะนำตัว แก้ไขได้ที่ข้อมูลส่วนตัว',
    },
    ...localizedPreview(() => '/'),
  },
  fields: [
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
    afterChange: [revalidateGlobal('/')],
  },
  versions: globalDraftVersions,
}
