import type { GlobalConfig } from 'payload'

import { anyone } from '@/access/anyone'
import { authenticated } from '@/access/authenticated'
import { revalidateGlobal } from '@/hooks/revalidate'
import { adminGroups } from '@/utilities/admin'
import { currentValue } from '@/fields/currentValue'

/** Site-wide settings. Structural, so no drafts: changes go live on save (content-model.md). */
export const SiteSettings: GlobalConfig<'site-settings'> = {
  slug: 'site-settings',
  label: { en: 'Site Settings', th: 'ตั้งค่าเว็บไซต์' },
  access: {
    read: anyone,
    update: authenticated,
  },
  admin: {
    group: adminGroups.pages,
    description: {
      en: 'Website name, description for Google, sharing image and how years are shown in Thai. Changes go live as soon as you save.',
      th: 'ชื่อเว็บไซต์ คำอธิบายสำหรับ Google รูปสำหรับการแชร์ และรูปแบบปีในภาษาไทย การเปลี่ยนแปลงมีผลทันทีเมื่อกดบันทึก',
    },
  },
  fields: [
    {
      name: 'footerEmail',
      type: 'email',
      label: { en: 'Footer email', th: 'อีเมลส่วนท้าย' },
      admin: {
        components: currentValue('site-settings'),
        description: { en: 'Shown below your name on every page.', th: 'แสดงใต้ชื่อในทุกหน้า' },
      },
    },
    {
      name: 'searchExample',
      type: 'ui',
      admin: { components: { Field: '@/components/SearchExample' } },
    },
    {
      name: 'siteTitle',
      type: 'text',
      localized: true,
      label: { en: 'Website name', th: 'ชื่อเว็บไซต์' },
      admin: {
        components: currentValue('site-settings'),
        description: {
          en: 'Shown in the browser tab and in Google results after the page title.',
          th: 'แสดงในแท็บของเบราว์เซอร์และในผลการค้นหาของ Google ต่อท้ายชื่อหน้า',
        },
      },
    },
    {
      name: 'siteDescription',
      type: 'textarea',
      localized: true,
      label: { en: 'Description for Google', th: 'คำอธิบายสำหรับ Google' },
      admin: {
        components: currentValue('site-settings'),
        description: {
          en: 'One or two sentences about the website, shown in Google results when a page has no description of its own.',
          th: 'หนึ่งถึงสองประโยคเกี่ยวกับเว็บไซต์ แสดงในผลการค้นหาของ Google เมื่อหน้านั้นไม่มีคำอธิบายของตัวเอง',
        },
      },
    },
    {
      name: 'ogImage',
      type: 'upload',
      relationTo: 'media',
      label: { en: 'Sharing image', th: 'รูปสำหรับการแชร์' },
      admin: {
        components: currentValue('site-settings'),
        description: {
          en: 'Shown when a page is shared on social media or in chat apps. Landscape, ideally 1200 × 630 pixels.',
          th: 'แสดงเมื่อมีการแชร์หน้าเว็บในโซเชียลมีเดียหรือแอปแชท ควรเป็นภาพแนวนอน ขนาดประมาณ 1200 × 630 พิกเซล',
        },
      },
    },
    {
      name: 'thaiCalendar',
      type: 'select',
      required: true,
      defaultValue: 'gregorian',
      label: { en: 'Years in the Thai version', th: 'รูปแบบปีในฉบับภาษาไทย' },
      options: [
        {
          value: 'gregorian',
          label: { en: 'Western (A.D.), e.g. 2026', th: 'คริสต์ศักราช (ค.ศ.) เช่น 2026' },
        },
        {
          value: 'buddhist',
          label: { en: 'Buddhist Era (B.E.), e.g. 2569', th: 'พุทธศักราช (พ.ศ.) เช่น 2569' },
        },
      ],
      admin: {
        description: {
          en: 'How dates and years are shown on the Thai pages. The English pages always use Western years. You always type years as Western (A.D.).',
          th: 'รูปแบบวันที่และปีในหน้าภาษาไทย หน้าภาษาอังกฤษใช้ ค.ศ. เสมอ ส่วนการกรอกข้อมูลให้ใช้ปี ค.ศ. ทุกครั้ง',
        },
      },
    },
  ],
  hooks: {
    afterChange: [revalidateGlobal('/', 'layout')],
  },
}
