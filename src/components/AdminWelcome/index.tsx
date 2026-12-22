import type { ServerProps } from 'payload'
import PreparePages from './PreparePages'
import { areas } from '../AdminNav/Links'
import { pageLabels, textPageKeys } from '@/utilities/pages'
import './workspace.css'

const collectionFilterHref = (admin: string, collection: string, field: string, value: string) => {
  const params = new URLSearchParams({
    [`where[${field}][equals]`]: value,
  })
  return `${admin}/collections/${collection}?${params.toString()}`
}

const globalHref = (admin: string, global: string) => `${admin}/globals/${global}`

export default async function AdminWelcome({ i18n, payload }: ServerProps) {
  const th = i18n.language === 'th'
  const lang = th ? 'th' : 'en'
  const admin = payload.config.routes.admin
  const [pages, sections] = await Promise.all([
    payload.find({
      collection: 'website-pages',
      draft: true,
      depth: 0,
      pagination: false,
      select: { page: true },
    }),
    payload.find({
      collection: 'sections',
      locale: lang,
      fallbackLocale: th ? 'en' : 'th',
      pagination: false,
      depth: 0,
      sort: ['page', 'sortOrder'],
    }),
  ])
  const listing = (slug: string, label: string) => (
    <a href={admin + '/collections/' + slug}>{label}</a>
  )
  const settings = (slug: string, label: string) => (
    <div className="card" key={slug}>
      <a href={globalHref(admin, slug)}>{label}</a>
    </div>
  )
  return (
    <div className="workspace">
      <p>
        {th
          ? 'เลือกภาษาที่จะแก้ไขที่ด้านบนของแบบฟอร์ม ปุ่มเผยแพร่จะเผยแพร่ภาษาที่เลือก เปิดเมนูปุ่มเพื่อเผยแพร่ทั้งสองภาษา'
          : 'Choose the writing language at the top of each editor. Publish just that language, or open the button menu to publish both.'}
      </p>
      <section id="entries">
        <h2>{areas[0][lang]}</h2>
        <div className="cards">
          <div className="card">
            {listing('publications', th ? 'ผลงานตีพิมพ์และหนังสือ' : 'Publications & books')}
            {pageLabels.publications[lang]}
          </div>
          <div className="card">
            {listing('activities', th ? 'กิจกรรม' : 'Activities')}
            {pageLabels.consultancy[lang]}
          </div>
          <div className="card">
            {listing('entries', th ? 'ค้นหาประวัติผลงาน' : 'Search all CV entries')}
            {listing('sections', th ? 'จัดการหัวข้อย่อย' : 'Manage section headings')}
          </div>
          {pages.docs
            .filter((d) => d.page === 'about')
            .map((d) => (
              <div key="contacts" className="card">
                <a href={admin + '/collections/website-pages/' + d.id + '#field-contacts'}>
                  {th ? 'ช่องทางติดต่อ' : 'Contacts'}
                </a>
                {pageLabels.about[lang]}
              </div>
            ))}
          {sections.docs
            .filter((s) => s.page !== 'publications')
            .map((s) => (
              <div key={s.id} className="card">
                <a href={collectionFilterHref(admin, 'entries', 'section', String(s.id))}>
                  {s.title}
                </a>
                <small>{pageLabels[s.page][lang]}</small>
                <a href={admin + '/collections/entries/create?section=' + s.id}>
                  {th ? 'เพิ่มรายการ' : 'Add entry'}
                </a>
              </div>
            ))}
        </div>
      </section>
      <section id="pages">
        <h2>{areas[1][lang]}</h2>
        {pages.docs.length < textPageKeys.length && <PreparePages th={th} />}
        <div className="cards">
          {settings('home-page', th ? 'หน้าแรก' : 'Home')}
          {textPageKeys.map((key) => {
            const doc = pages.docs.find((d) => d.page === key)
            return (
              <div className="card" key={key}>
                {doc ? (
                  <a href={admin + '/collections/website-pages/' + doc.id}>
                    {pageLabels[key][lang]}
                  </a>
                ) : (
                  <span>
                    {pageLabels[key][lang]} · {th ? 'รอโอนข้อมูล' : 'Awaiting page transfer'}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      </section>
      <section id="settings">
        <h2>{areas[2][lang]}</h2>
        <div className="cards">
          {settings('appearance', th ? 'รูปแบบเว็บไซต์' : 'Appearance')}
          <div className="card">{listing('media', th ? 'คลังสื่อ' : 'Media')}</div>
          {settings('site-settings', th ? 'อื่น ๆ' : 'Others')}
        </div>
      </section>
    </div>
  )
}
