import { APIError, type Field, type CollectionBeforeChangeHook } from 'payload'
import { maxYear, MIN_YEAR, validateEndYear, validateUrl } from './validate'

export const fileField: Field = {
  name: 'attachment',
  type: 'upload',
  relationTo: 'media',
  label: { en: 'File upload (optional)', th: 'อัปโหลดไฟล์ (ไม่บังคับ)' },
  admin: {
    description: {
      en: 'Visitors can download this file beside the title.',
      th: 'ผู้เข้าชมดาวน์โหลดไฟล์ได้ข้างชื่อรายการ',
    },
  },
}
export const linkField: Field = {
  name: 'link',
  type: 'text',
  validate: validateUrl,
  label: { en: 'Link (optional)', th: 'ลิงก์ (ไม่บังคับ)' },
  admin: {
    description: {
      en: 'The title opens this website in a new tab.',
      th: 'คลิกชื่อเพื่อเปิดเว็บไซต์นี้ในแท็บใหม่',
    },
  },
}
export const period: Field[] = [
  {
    name: 'endYear',
    type: 'number',
    min: MIN_YEAR,
    max: maxYear(5),
    validate: validateEndYear,
    label: { en: 'End year', th: 'ปีที่สิ้นสุด' },
    admin: {
      description: {
        en: 'Leave blank for a single year or ongoing work.',
        th: 'เว้นว่างสำหรับปีเดียวหรือหากยังดำเนินอยู่',
      },
    },
  },
  {
    name: 'ongoing',
    type: 'checkbox',
    label: { en: 'Still ongoing', th: 'ยังดำเนินอยู่' },
    admin: { description: { en: 'Enter only a start year.', th: 'กรอกเฉพาะปีเริ่มต้น' } },
  },
]
export const checkPeriod: CollectionBeforeChangeHook = ({ data, originalDoc, req }) => {
  const row = { ...originalDoc, ...data }
  const start =
    row.startYear ?? row.year ?? (row.date ? new Date(row.date).getUTCFullYear() : undefined)
  if (
    (row.ongoing && (start == null || row.endYear != null)) ||
    (row.endYear != null && (start == null || row.endYear < start)) ||
    [start, row.endYear].some((y) => y != null && !Number.isInteger(y))
  )
    throw new APIError(
      req.i18n.language === 'th'
        ? 'กรุณาตรวจสอบปีทั้งสองช่อง และเว้นปีสิ้นสุดหากยังดำเนินอยู่'
        : 'Check both years and leave the end blank for ongoing work.',
      400,
      undefined,
      true,
    )
  return data
}
