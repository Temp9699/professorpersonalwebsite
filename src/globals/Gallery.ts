import type { GlobalConfig } from 'payload'

import { authenticated } from '@/access/authenticated'
import { authenticatedOrPublished } from '@/access/authenticatedOrPublished'
import { revalidateGlobal } from '@/hooks/revalidate'
import { adminGroups, globalDraftVersions } from '@/utilities/admin'
import { localizedPreview } from '@/utilities/localizedPreview'
import { pagePath } from '@/utilities/pages'

/** Photos on the Gallery page. Captions and credits come from each media item. */
export const Gallery: GlobalConfig<'gallery'> = {
  slug: 'gallery',
  label: { en: 'Gallery', th: 'แกลเลอรี' },
  access: {
    read: authenticatedOrPublished,
    update: authenticated,
  },
  admin: {
    group: adminGroups.pages,
    description: {
      en: 'The photos on the Gallery page. While the list is empty, the page says that no photos have been published yet.',
      th: 'รูปภาพในหน้าแกลเลอรี หากยังไม่มีรูป หน้าเว็บจะแจ้งว่ายังไม่มีการเผยแพร่รูปภาพ',
    },
    ...localizedPreview(() => pagePath('gallery')),
  },
  fields: [
    {
      name: 'photos',
      type: 'array',
      label: { en: 'Photos', th: 'รูปภาพ' },
      labels: {
        singular: { en: 'Photo', th: 'รูปภาพ' },
        plural: { en: 'Photos', th: 'รูปภาพ' },
      },
      admin: {
        description: {
          en: 'Shown in this order. Drag to reorder.',
          th: 'แสดงตามลำดับนี้ ลากเพื่อจัดลำดับใหม่ได้',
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
    afterChange: [revalidateGlobal(pagePath('gallery'))],
  },
  versions: globalDraftVersions,
}
