import type { RichTextField } from 'payload'

export const detailBody: RichTextField = {
  name: 'body',
  type: 'richText',
  localized: true,
  label: { en: 'Full page', th: 'เนื้อหาหน้าเต็ม' },
  admin: {
    description: {
      en: 'Start writing here. The title above becomes the heading. Insert a photo or PDF from Media and edit its description and caption there.',
      th: 'เริ่มเขียนที่นี่ ชื่อรายการจะเป็นหัวเรื่อง แทรกรูปหรือ PDF จากคลังสื่อและแก้คำอธิบายกับคำบรรยายที่นั่น',
    },
  },
}
