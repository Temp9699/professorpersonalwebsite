'use client'
import Link from 'next/link'
import { useField, useTranslation } from '@payloadcms/ui'
import { sectionPageKeys, type SectionPageKey } from '@/utilities/pages'
export default function PageActions() {
  const { value: page } = useField<SectionPageKey>({ path: 'page' })
  const th = useTranslation().i18n.language === 'th'
  if (String(page) === 'about')
    return (
      <p>
        <Link prefetch={false} href="/admin/globals/home-page">
          {th ? 'แก้ไขรูปถ่ายและชื่อที่ใช้ร่วมกับหน้าแรก' : 'Edit portrait and name shared with Home'}
        </Link>
      </p>
    )
  if (!sectionPageKeys.includes(page)) return null
  return (
    <p>
      <Link
        prefetch={false}
        href={`/admin/collections/${page === 'publications' ? 'publications' : 'entries'}?where[section.page][equals]=${page}`}
      >
        {th ? 'รายการในหน้านี้' : 'Entries on this page'}
      </Link>{' '}
      ·{' '}
      <Link prefetch={false} href={`/admin/collections/sections?where[page][equals]=${page}`}>
        {th ? 'หัวข้อย่อย' : 'Section headings'}
      </Link>
      {page === 'consultancy' && (
        <>
          {' '}
          ·{' '}
          <Link prefetch={false} href="/admin/collections/activities">
            {th ? 'กิจกรรม' : 'Activities'}
          </Link>
        </>
      )}
    </p>
  )
}
