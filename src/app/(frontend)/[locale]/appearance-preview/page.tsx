import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { previewSession } from '@/utilities/previewSession'
import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { colors, roles } from '@/utilities/appearance'

export const metadata: Metadata = { robots: { index: false, follow: false } }

export default async function AppearancePreview({ params }: { params: LocaleParams }) {
  const locale = await resolveLocale(params)
  const session = await previewSession()
  if (!session.isEnabled || session.scope !== 'appearance') notFound()

  return (
    <main className="mx-auto w-full max-w-content px-6 py-5" data-appearance-sample>
      <div className="flex flex-col gap-3">
        <div>
          <p className="type-meta">{locale === 'th' ? 'ชื่อหลัก' : 'Display title'}</p>
          <p className="type-display">{locale === 'th' ? 'ชื่อตัวอย่าง' : 'Sample title'}</p>
        </div>
        <h1 className="type-h1">{roles.heading[locale]}</h1>
        <h2 className="type-h2">{roles.section[locale]}</h2>
        <p className="type-lede">{locale === 'th' ? 'ข้อความแนะนำ' : 'Introduction text'}</p>
        <p className="type-item-title">{locale === 'th' ? 'ชื่อรายการ' : 'Entry title'}</p>
        <div className="richtext type-body">
          <p>
            {roles.body[locale]} ·{' '}
            {locale === 'th' ? 'ข้อความตัวอย่างสำหรับการอ่าน' : 'A sample paragraph for reading.'}
          </p>
          <p>
            <strong>{locale === 'th' ? 'ตัวหนา' : 'Bold text'}</strong> ·{' '}
            <em>{locale === 'th' ? 'ตัวเอียง' : 'Italic text'}</em> ·{' '}
            <u>{locale === 'th' ? 'ขีดเส้นใต้' : 'Underlined text'}</u>
          </p>
          <blockquote>{locale === 'th' ? 'ข้อความอ้างอิง' : 'Blockquote'}</blockquote>
          <p>
            <a href="#colors">{locale === 'th' ? 'ลิงก์ตัวอย่าง' : 'Example link'}</a>
          </p>
          <ul>
            <li>{locale === 'th' ? 'รายการแบบหัวข้อย่อย' : 'Unordered list item'}</li>
          </ul>
          <ol>
            <li>{locale === 'th' ? 'รายการแบบตัวเลข' : 'Ordered list item'}</li>
          </ol>
        </div>
        <p className="type-meta">{roles.caption[locale]}</p>
        <p className="type-eyebrow">
          {locale === 'th' ? 'วันที่และข้อความกำกับ' : 'Date and eyebrow text'}
        </p>
        <p className="type-nav">{roles.navigation[locale]}</p>
      </div>
      <section id="colors" className="mt-6">
        <h2 className="type-h2 mb-4">{locale === 'th' ? 'สีเว็บไซต์' : 'Website colors'}</h2>
        <div className="grid grid-cols-3 gap-3">
          {(['background', 'accent', 'link'] as const).map((key) => (
            <figure key={key}>
              <div
                className="h-12 rounded border"
                style={{
                  backgroundColor: `var(--color-${colors[key].token}, ${colors[key].value})`,
                }}
              />
              <figcaption className="type-meta mt-2">{colors[key][locale]}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    </main>
  )
}
