import type { GlobalConfig } from 'payload'

import { authenticated } from '@/access/authenticated'
import { authenticatedOrPublished } from '@/access/authenticatedOrPublished'
import { validateContactUrl } from '@/fields/validate'
import { revalidateGlobal } from '@/hooks/revalidate'
import { adminGroups, globalDraftVersions } from '@/utilities/admin'
import { localizedPreview } from '@/utilities/localizedPreview'

/** Name, portrait, biography and contacts. Shown on every page (sidebar, footer), Home and About. */
export const Profile: GlobalConfig<'profile'> = {
  slug: 'profile',
  label: { en: 'Profile', th: 'ข้อมูลส่วนตัว' },
  access: {
    read: authenticatedOrPublished,
    update: authenticated,
  },
  admin: {
    group: adminGroups.pages,
    description: {
      en: 'Your name and footer appear on every page. Home and About share your portrait. Edit biography and contacts on About.',
      th: 'ชื่อและส่วนท้ายแสดงทุกหน้า รูปถ่ายใช้ร่วมกันในหน้าแรกและหน้าเกี่ยวกับฉัน แก้ประวัติและช่องทางติดต่อในหน้าเกี่ยวกับฉัน',
    },
    ...localizedPreview(() => '/about'),
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      localized: true,
      label: { en: 'Full name', th: 'ชื่อ-นามสกุล' },
      admin: {
        description: {
          en: 'Shown in the sidebar, on Home, About Me and in the footer.',
          th: 'แสดงในแถบเมนูด้านข้าง หน้าแรก หน้าเกี่ยวกับฉัน และส่วนท้ายของเว็บไซต์',
        },
      },
    },
    {
      name: 'honorific',
      type: 'text',
      localized: true,
      label: { en: 'Academic title', th: 'ตำแหน่งทางวิชาการ' },
      admin: {
        description: {
          en: 'The small line above your name on Home, e.g. "Associate Professor, Ph.D."',
          th: 'บรรทัดเล็กเหนือชื่อในหน้าแรก เช่น "รองศาสตราจารย์ ดร."',
        },
      },
    },
    {
      name: 'affiliation',
      type: 'text',
      localized: true,
      label: { en: 'Affiliation', th: 'สังกัด' },
      admin: {
        description: {
          en: 'The line at the top of every page, e.g. "College of Innovation · Thammasat University".',
          th: 'บรรทัดด้านบนของทุกหน้า เช่น "วิทยาลัยนวัตกรรม มหาวิทยาลัยธรรมศาสตร์"',
        },
      },
    },
    {
      name: 'tagline',
      type: 'textarea',
      maxLength: 220,
      localized: true,
      label: { en: 'Introduction (Home)', th: 'คำแนะนำตัว (หน้าแรก)' },
      admin: {
        description: {
          en: 'One or two sentences under your name on the Home page. Up to 220 characters.',
          th: 'หนึ่งถึงสองประโยคใต้ชื่อในหน้าแรก ไม่เกิน 220 ตัวอักษร',
        },
      },
    },
    {
      name: 'portrait',
      type: 'upload',
      relationTo: 'media',
      required: true,
      label: { en: 'Portrait photo', th: 'รูปถ่าย' },
      admin: {
        description: {
          en: 'Shown on Home and About Me. A portrait-shaped photo works best.',
          th: 'แสดงในหน้าแรกและหน้าเกี่ยวกับฉัน แนะนำให้ใช้ภาพแนวตั้ง',
        },
      },
    },
    {
      name: 'roleLine',
      type: 'textarea',
      maxLength: 200,
      localized: true,
      label: { en: 'Position (About Me)', th: 'ตำแหน่ง (หน้าเกี่ยวกับฉัน)' },
      admin: {
        description: {
          en: 'The line under your name on About Me, e.g. your position and college. Up to 200 characters.',
          th: 'บรรทัดใต้ชื่อในหน้าเกี่ยวกับฉัน เช่น ตำแหน่งและวิทยาลัย ไม่เกิน 200 ตัวอักษร',
        },
      },
    },
    {
      name: 'biography',
      type: 'array',
      maxRows: 8,
      label: { en: 'Biography', th: 'ประวัติ' },
      labels: {
        singular: { en: 'Paragraph', th: 'ย่อหน้า' },
        plural: { en: 'Paragraphs', th: 'ย่อหน้า' },
      },
      admin: {
        description: {
          en: 'The Biography part of About Me: up to 8 short parts, each with an optional heading. Drag to reorder.',
          th: 'ส่วนประวัติในหน้าเกี่ยวกับฉัน ได้สูงสุด 8 ส่วน แต่ละส่วนมีหัวข้อได้ (ไม่บังคับ) ลากเพื่อจัดลำดับใหม่ได้',
        },
      },
      fields: [
        {
          name: 'heading',
          type: 'text',
          localized: true,
          label: { en: 'Heading (optional)', th: 'หัวข้อ (ไม่บังคับ)' },
          admin: {
            description: {
              en: 'A short heading for this part.',
              th: 'หัวข้อสั้น ๆ ของส่วนนี้',
            },
          },
        },
        {
          name: 'text',
          type: 'textarea',
          localized: true,
          label: { en: 'Text', th: 'ข้อความ' },
          admin: {
            description: {
              en: 'One paragraph.',
              th: 'ข้อความหนึ่งย่อหน้า',
            },
          },
        },
      ],
    },
    {
      name: 'contacts',
      type: 'array',
      label: { en: 'Contact details', th: 'ช่องทางติดต่อ' },
      labels: {
        singular: { en: 'Contact', th: 'ช่องทางติดต่อ' },
        plural: { en: 'Contacts', th: 'ช่องทางติดต่อ' },
      },
      admin: {
        description: {
          en: 'The Contact part of About Me, e.g. email, office, ORCID, Google Scholar.',
          th: 'ส่วนติดต่อในหน้าเกี่ยวกับฉัน เช่น อีเมล ที่ทำงาน ORCID หรือ Google Scholar',
        },
      },
      fields: [
        {
          name: 'label',
          type: 'text',
          localized: true,
          label: { en: 'Label', th: 'ชื่อช่องทาง' },
          admin: {
            description: {
              en: 'e.g. "Email" or "Google Scholar".',
              th: 'เช่น "Email" หรือ "Google Scholar"',
            },
          },
        },
        {
          name: 'value',
          type: 'text',
          required: true,
          label: { en: 'Text shown', th: 'ข้อความที่แสดง' },
          admin: {
            description: {
              en: 'What visitors read, e.g. the email address. Same in both languages.',
              th: 'ข้อความที่ผู้เข้าชมเห็น เช่น ที่อยู่อีเมล ใช้ข้อความเดียวกันทั้งสองภาษา',
            },
          },
        },
        {
          name: 'url',
          type: 'text',
          validate: validateContactUrl,
          label: { en: 'Link (optional)', th: 'ลิงก์ (ไม่บังคับ)' },
          admin: {
            description: {
              en: 'Makes the text clickable: mailto:name@example.com for email, https://… for a website.',
              th: 'ทำให้คลิกข้อความได้: ใช้ mailto:name@example.com สำหรับอีเมล หรือ https://… สำหรับเว็บไซต์',
            },
          },
        },
      ],
    },
    {
      name: 'footerEmail',
      type: 'email',
      label: { en: 'Footer email', th: 'อีเมลส่วนท้าย' },
      admin: {
        description: {
          en: 'The email address under your name at the bottom of every page.',
          th: 'อีเมลที่แสดงใต้ชื่อด้านล่างของทุกหน้า',
        },
      },
    },
    {
      name: 'cv',
      type: 'upload',
      relationTo: 'media',
      localized: true,
      filterOptions: { mimeType: { equals: 'application/pdf' } },
      label: { en: 'CV file (optional)', th: 'ไฟล์ CV (ไม่บังคับ)' },
      admin: {
        description: {
          en: 'A PDF of your CV, one per language. Kept for later; not shown on the website yet.',
          th: 'ไฟล์ PDF ของ CV แยกตามภาษา เก็บไว้ใช้ภายหลัง ขณะนี้ยังไม่แสดงบนเว็บไซต์',
        },
      },
    },
  ],
  hooks: {
    afterChange: [revalidateGlobal('/', 'layout')],
  },
  versions: globalDraftVersions,
}
