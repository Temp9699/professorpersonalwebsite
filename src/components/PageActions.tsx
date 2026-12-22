'use client'
import { useField, useTranslation } from '@payloadcms/ui'
import { sectionPageKeys, type SectionPageKey } from '@/utilities/pages'
export default function PageActions() {
  const { value: page } = useField<SectionPageKey>({ path: 'page' })
  const th = useTranslation().i18n.language === 'th'
  if (String(page) === 'about')
    return (
      <p>
        <a href="/admin/globals/profile">
          {th ? 'แก้ไขรูปถ่ายและชื่อที่ใช้ร่วมกับหน้าแรก' : 'Edit portrait and name shared with Home'}
        </a>
      </p>
    )
  if (!sectionPageKeys.includes(page)) return null
  return (
    <p>
      <a
        href={`/admin/collections/${page === 'publications' ? 'publications' : 'entries'}?where[section.page][equals]=${page}`}
      >
        {th ? 'รายการในหน้านี้' : 'Entries on this page'}
      </a>{' '}
      ·{' '}
      <a href={`/admin/collections/sections?where[page][equals]=${page}`}>
        {th ? 'หัวข้อย่อย' : 'Section headings'}
      </a>
      {page === 'consultancy' && (
        <>
          {' '}
          · <a href="/admin/collections/activities">{th ? 'กิจกรรม' : 'Activities'}</a>
        </>
      )}
    </p>
  )
}
