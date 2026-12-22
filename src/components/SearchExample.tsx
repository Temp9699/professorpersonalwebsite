'use client'
import { useFormFields, useTranslation } from '@payloadcms/ui'
export default function SearchExample() {
  const th = useTranslation().i18n.language === 'th'
  const title = useFormFields(([f]) => f.siteTitle?.value as string)
  const description = useFormFields(([f]) => f.siteDescription?.value as string)
  return (
    <figure
      style={{
        margin: '1rem 0',
        padding: '1rem',
        border: '1px solid var(--theme-elevation-300)',
        overflowWrap: 'anywhere',
      }}
    >
      <figcaption>{th ? 'ตัวอย่างผลค้นหา' : 'Example search result'}</figcaption>
      <h3 style={{ textDecoration: 'underline' }}>{title || (th ? 'ชื่อเว็บไซต์' : 'Website name')}</h3>
      <p>{description || (th ? 'คำอธิบายสำหรับ Google' : 'Description for Google')}</p>
    </figure>
  )
}
