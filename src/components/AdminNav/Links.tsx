import './editor.css'
import type { ServerProps } from 'payload'
export const areas = [
  { id: 'entries', en: 'Entries', th: 'รายการผลงาน' },
  { id: 'pages', en: 'Website Pages', th: 'หน้าเว็บไซต์' },
  { id: 'settings', en: 'Site Settings', th: 'ตั้งค่าเว็บไซต์' },
]
export default function Links({ i18n, payload }: ServerProps) {
  const lang = i18n.language === 'th' ? 'th' : 'en'
  const admin = payload.config.routes.admin
  return (
    <div style={{ display: 'grid', gap: 'var(--base)', paddingBlock: 'var(--base)' }}>
      {areas.map((area) => (
        <a key={area.id} href={admin + '#' + area.id}>
          <strong>{area[lang]}</strong>
        </a>
      ))}
      <hr />
      <a href={admin + '/collections/media'}>{lang === 'th' ? 'คลังสื่อ' : 'Media Library'}</a>
      <a href={admin + '/account'}>
        {lang === 'th' ? 'บัญชีและภาษาหน้าจอ' : 'Account & interface language'}
      </a>
      <a href={admin + '/collections/users'}>{lang === 'th' ? 'ผู้ใช้งาน' : 'Users'}</a>
    </div>
  )
}
