import type { GlobalConfig, Tab } from 'payload'

import { authenticated } from '@/access/authenticated'
import { authenticatedOrPublished } from '@/access/authenticatedOrPublished'
import { revalidateGlobal } from '@/hooks/revalidate'
import { adminGroups, globalDraftVersions } from '@/utilities/admin'
import { localizedPreview } from '@/utilities/localizedPreview'
import { pageLabels, pageTextsField, textPageKeys } from '@/utilities/pages'

/** One tab per page: its title, the line under the title, and whether it is in the menu. */
const pageTab = (key: (typeof textPageKeys)[number]): Tab => ({
  name: pageTextsField(key),
  label: pageLabels[key],
  fields: [
    {
      name: 'title',
      type: 'text',
      localized: true,
      label: { en: 'Page title', th: 'ชื่อหน้า' },
      admin: {
        description: {
          en: 'The big heading of the page; also used in the menu. By design, titles are in English in both languages: copy the English title into the Thai version unless you want a Thai title.',
          th: 'หัวข้อใหญ่ของหน้า และใช้เป็นชื่อในเมนูด้วย ตามแบบของเว็บไซต์ ชื่อหน้าใช้ภาษาอังกฤษทั้งสองภาษา ให้คัดลอกชื่อภาษาอังกฤษมาใส่ในฉบับภาษาไทย เว้นแต่ต้องการใช้ชื่อภาษาไทย',
        },
      },
    },
    {
      name: 'intro',
      type: 'textarea',
      localized: true,
      label: { en: 'Introduction (optional)', th: 'คำนำ (ไม่บังคับ)' },
      admin: {
        description: {
          en: 'The short line under the page title.',
          th: 'ข้อความสั้น ๆ ใต้ชื่อหน้า',
        },
      },
    },
    {
      name: 'showInMenu',
      type: 'checkbox',
      defaultValue: true,
      label: { en: 'Show in the menu', th: 'แสดงในเมนู' },
      admin: {
        description: {
          en: 'Untick to hide this page from the Contents menu (the page itself stays online).',
          th: 'เอาเครื่องหมายออกเพื่อซ่อนหน้านี้จากเมนู Contents (หน้านั้นยังเปิดดูได้ตามปกติ)',
        },
      },
    },
  ],
})

/** Titles and intro lines of every page; the menu labels come from these titles. */
export const PageTexts: GlobalConfig<'page-texts'> = {
  slug: 'page-texts',
  label: { en: 'Page Texts', th: 'ข้อความประจำหน้า' },
  access: {
    read: authenticatedOrPublished,
    update: authenticated,
  },
  admin: {
    group: adminGroups.pages,
    description: {
      en: 'The title and short introduction of each page. The menu uses these titles. Choose a page tab below.',
      th: 'ชื่อและคำนำสั้น ๆ ของแต่ละหน้า เมนูใช้ชื่อเหล่านี้ เลือกแท็บของหน้าที่ต้องการด้านล่าง',
    },
    ...localizedPreview(() => '/'),
  },
  fields: [{ type: 'tabs', tabs: textPageKeys.map(pageTab) }],
  hooks: {
    afterChange: [revalidateGlobal('/', 'layout')],
  },
  versions: globalDraftVersions,
}
