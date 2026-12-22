import type { ServerProps } from 'payload'

import { pageLabels, type TextPageKey } from '@/utilities/pages'

/**
 * Page-oriented dashboard above the admin dashboard, in the admin language the professor chose.
 * Admin text lives here (not in next-intl messages): the admin has its own i18n.
 */
type Lang = 'en' | 'th'

type PageCard = {
  key: 'home' | TextPageKey
  links: Array<{
    label: Record<Lang, string>
    path: string
    hint?: Record<Lang, string>
  }>
}

const collectionFilterHref = (admin: string, collection: string, field: string, value: string) => {
  const params = new URLSearchParams({
    [`where[${field}][equals]`]: value,
  })
  return `${admin}/collections/${collection}?${params.toString()}`
}

const globalHref = (admin: string, global: string) => `${admin}/globals/${global}`

const linkLabels = {
  pageTexts: {
    en: 'Page title & intro',
    th: 'ชื่อและคำนำหน้า',
  },
  sections: {
    en: 'Section headings',
    th: 'หัวข้อย่อย',
  },
  entries: {
    en: 'Entries',
    th: 'รายการ',
  },
  publications: {
    en: 'Publications',
    th: 'ผลงานตีพิมพ์',
  },
  activities: {
    en: 'Activities',
    th: 'กิจกรรม',
  },
  profile: {
    en: 'Profile',
    th: 'ข้อมูลส่วนตัว',
  },
  homePage: {
    en: 'Home Page',
    th: 'หน้าแรก',
  },
  gallery: {
    en: 'Gallery',
    th: 'แกลเลอรี',
  },
  hopefullyHope: {
    en: 'HopefullyHope',
    th: 'HopefullyHope',
  },
  siteSettings: {
    en: 'Site Settings',
    th: 'ตั้งค่าเว็บไซต์',
  },
  media: {
    en: 'Media',
    th: 'ไฟล์สื่อ',
  },
} satisfies Record<string, Record<Lang, string>>

const pageCardLabels = {
  home: {
    en: 'Home',
    th: 'หน้าแรก',
  },
} satisfies Record<'home', Record<Lang, string>>

const tabHint = (page: Record<Lang, string>): Record<Lang, string> => ({
  en: `Choose the ${page.en} tab`,
  th: `เลือกแท็บ ${page.th}`,
})

const text = {
  en: {
    title: 'Edit a website page',
    intro:
      'Choose a page below to open the exact content used by that page. The CV Content, Pages, Library and Admin groups in the sidebar remain available for advanced editing.',
    pageTextsHint:
      'Page title & intro uses the Page Texts global. Choose the page tab inside that editor.',
    siteWideTitle: 'Site-wide settings',
    advancedTitle: 'Advanced content groups',
    advancedIntro:
      'Use the sidebar groups when you need to browse every collection or global instead of starting from a page.',
  },
  th: {
    title: 'แก้ไขเนื้อหาตามหน้าเว็บไซต์',
    intro:
      'เลือกหน้าด้านล่างเพื่อเปิดเนื้อหาที่ใช้กับหน้านั้นโดยตรง กลุ่ม CV Content, Pages, Library และ Admin ในแถบด้านข้างยังใช้งานได้สำหรับการแก้ไขขั้นสูง',
    pageTextsHint:
      'ชื่อและคำนำหน้าใช้ global Page Texts ให้เลือกแท็บของหน้าที่ต้องการภายในตัวแก้ไข',
    siteWideTitle: 'ตั้งค่าทั่วทั้งเว็บไซต์',
    advancedTitle: 'กลุ่มเนื้อหาขั้นสูง',
    advancedIntro:
      'ใช้กลุ่มในแถบด้านข้างเมื่อต้องการดู collection หรือ global ทั้งหมดแทนการเริ่มจากหน้าเว็บไซต์',
  },
}

export default function AdminWelcome({ i18n, payload }: ServerProps) {
  const lang = i18n.language === 'th' ? 'th' : 'en'
  const t = text[lang]
  const admin = payload.config.routes.admin
  const pageTexts = (page: Record<Lang, string>) => ({
    label: linkLabels.pageTexts,
    path: globalHref(admin, 'page-texts'),
    hint: tabHint(page),
  })
  const sections = (page: string) => ({
    label: linkLabels.sections,
    path: collectionFilterHref(admin, 'sections', 'page', page),
  })
  const entries = (page: string) => ({
    label: linkLabels.entries,
    path: collectionFilterHref(admin, 'entries', 'section.page', page),
  })

  const pageCards: PageCard[] = [
    {
      key: 'home',
      links: [
        { label: linkLabels.profile, path: globalHref(admin, 'profile') },
        { label: linkLabels.homePage, path: globalHref(admin, 'home-page') },
        {
          label: linkLabels.activities,
          path: collectionFilterHref(admin, 'activities', 'section.page', 'consultancy'),
        },
      ],
    },
    {
      key: 'about',
      links: [{ label: linkLabels.profile, path: globalHref(admin, 'profile') }],
    },
    {
      key: 'education',
      links: [pageTexts(pageLabels.education), sections('education'), entries('education')],
    },
    {
      key: 'experience',
      links: [
        pageTexts(pageLabels.experience),
        sections('experience'),
        entries('experience'),
      ],
    },
    {
      key: 'research',
      links: [pageTexts(pageLabels.research), sections('research'), entries('research')],
    },
    {
      key: 'consultancy',
      links: [
        pageTexts(pageLabels.consultancy),
        sections('consultancy'),
        entries('consultancy'),
        {
          label: linkLabels.activities,
          path: collectionFilterHref(admin, 'activities', 'section.page', 'consultancy'),
        },
      ],
    },
    {
      key: 'publications',
      links: [
        pageTexts(pageLabels.publications),
        sections('publications'),
        {
          label: linkLabels.publications,
          path: collectionFilterHref(admin, 'publications', 'section.page', 'publications'),
        },
      ],
    },
    {
      key: 'creative-projects',
      links: [
        pageTexts(pageLabels['creative-projects']),
        {
          label: pageLabels.literature,
          path: collectionFilterHref(admin, 'entries', 'section.page', 'literature'),
        },
        {
          label: pageLabels.curating,
          path: collectionFilterHref(admin, 'entries', 'section.page', 'curating'),
        },
      ],
    },
    {
      key: 'literature',
      links: [pageTexts(pageLabels.literature), sections('literature'), entries('literature')],
    },
    {
      key: 'curating',
      links: [pageTexts(pageLabels.curating), sections('curating'), entries('curating')],
    },
    {
      key: 'awards',
      links: [pageTexts(pageLabels.awards), sections('awards'), entries('awards')],
    },
    {
      key: 'gallery',
      links: [
        pageTexts(pageLabels.gallery),
        { label: linkLabels.gallery, path: globalHref(admin, 'gallery') },
      ],
    },
    {
      key: 'hopefullyhope',
      links: [
        pageTexts(pageLabels.hopefullyhope),
        { label: linkLabels.hopefullyHope, path: globalHref(admin, 'hopefullyhope') },
      ],
    },
  ]

  const pageTitle = (key: PageCard['key']) =>
    key === 'home' ? pageCardLabels.home[lang] : pageLabels[key][lang]

  return (
    <section style={{ marginBottom: 'calc(var(--base) * 2)' }}>
      <h2>{t.title}</h2>
      <p>{t.intro}</p>
      <p>{t.pageTextsHint}</p>

      <div
        style={{
          display: 'grid',
          gap: 'var(--base)',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          marginBottom: 'calc(var(--base) * 2)',
        }}
      >
        {pageCards.map((card) => (
          <section
            key={card.key}
            style={{
              border: '1px solid var(--theme-elevation-150)',
              borderRadius: 'var(--style-radius-s)',
              padding: 'var(--base)',
            }}
          >
            <h3>{pageTitle(card.key)}</h3>
            <ul style={{ margin: 0, paddingInlineStart: 'var(--base)' }}>
              {card.links.map((link) => (
                <li key={`${card.key}-${link.path}-${link.label[lang]}`}>
                  <a href={link.path}>{link.label[lang]}</a>
                  {link.hint && (
                    <small style={{ display: 'block', opacity: 0.75 }}>
                      {link.hint[lang]}
                    </small>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <h3>{t.siteWideTitle}</h3>
      <p>
        <a href={globalHref(admin, 'profile')}>{linkLabels.profile[lang]}</a>
        {' · '}
        <a href={globalHref(admin, 'site-settings')}>{linkLabels.siteSettings[lang]}</a>
        {' · '}
        <a href={`${admin}/collections/media`}>{linkLabels.media[lang]}</a>
      </p>

      <h3>{t.advancedTitle}</h3>
      <p>{t.advancedIntro}</p>
    </section>
  )
}
