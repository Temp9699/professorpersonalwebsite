import type { GlobalConfig } from 'payload'

import { authenticated } from '@/access/authenticated'
import { authenticatedOrPublished } from '@/access/authenticatedOrPublished'
import { revalidateGlobal } from '@/hooks/revalidate'
import { adminGroups, globalDraftVersions } from '@/utilities/admin'
import { localizedPreview } from '@/utilities/localizedPreview'
import { pagePath } from '@/utilities/pages'

/** Text and photos of the HopefullyHope Project page. */
export const HopefullyHope: GlobalConfig<'hopefullyhope'> = {
  slug: 'hopefullyhope',
  label: { en: 'HopefullyHope Project', th: 'โครงการ HopefullyHope' },
  access: {
    read: authenticatedOrPublished,
    update: authenticated,
  },
  admin: {
    group: adminGroups.pages,
    description: {
      en: 'The HopefullyHope Project page. While the text is empty, the page says that project details are forthcoming.',
      th: 'หน้าโครงการ HopefullyHope หากยังไม่มีเนื้อหา หน้าเว็บจะแจ้งว่ารายละเอียดโครงการจะตามมาเร็ว ๆ นี้',
    },
    ...localizedPreview(() => pagePath('hopefullyhope')),
  },
  fields: [
    {
      name: 'body',
      type: 'richText',
      localized: true,
      label: { en: 'Text', th: 'เนื้อหา' },
      admin: {
        description: {
          en: 'About the project. If you leave the other language empty, the website shows this text there.',
          th: 'รายละเอียดเกี่ยวกับโครงการ หากเว้นว่างในอีกภาษา เว็บไซต์จะแสดงข้อความนี้แทน',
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
        description: {
          en: 'Shown on the page in this order. Drag to reorder.',
          th: 'แสดงในหน้าตามลำดับนี้ ลากเพื่อจัดลำดับใหม่ได้',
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
              en: 'Choose or upload a photo. Its caption and credit are edited in the Media library.',
              th: 'เลือกหรืออัปโหลดรูปภาพ คำบรรยายภาพและเครดิตแก้ไขได้ในคลังสื่อ',
            },
          },
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateGlobal(pagePath('hopefullyhope'))],
  },
  versions: globalDraftVersions,
}
