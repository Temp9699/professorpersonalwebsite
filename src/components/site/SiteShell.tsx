import { slot } from '@/utilities/homeStyle'
import { profileView } from '@/utilities/profileView'
import { getTranslations } from 'next-intl/server'
import type { ReactNode } from 'react'

import { LocaleSwitcher } from '@/components/LocaleSwitcher'
import type { Locale } from '@/i18n/locales'
import { textLang } from '@/i18n/textLang'
import { getGlobalLocalized } from '@/utilities/getGlobalLocalized'

import { MobileNav } from './MobileNav'
import { buildNavItems } from './nav'
import { menuContent } from '@/utilities/websitePages'
import { Sidebar } from './Sidebar'
import { SiteFooter } from './SiteFooter'

/**
 * Page chrome: skip link, sticky sidebar (≥ 1024), top bar (affiliation / "☰ Contents" + TH/EN),
 * `<main id="main-content">` and footer. Reads Profile and Page Texts itself (cached per request).
 */
export async function SiteShell({
  children,
  locale,
  draft,
}: {
  children: ReactNode
  locale: Locale
  draft: boolean
}) {
  const [profile, pageTexts, t, home] = await Promise.all([
    profileView(locale, draft),
    menuContent(locale, draft),
    getTranslations('Shell'),
    getGlobalLocalized('home-page', locale, draft),
  ])
  const tc = await getTranslations('Nav')
  const items = buildNavItems(pageTexts, tc('home'))

  return (
    <div className="flex flex-1 lg:mx-auto lg:w-full lg:max-w-[1440px]">
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-(--radius-token) focus:bg-accent focus:px-4 focus:py-2 focus:text-ink"
        href="#main-content"
      >
        {t('skipToContent')}
      </a>
      <Sidebar items={items} name={profile?.name} />
      <div className="flex min-w-0 flex-1 flex-col px-6 lg:pl-[84px] lg:pr-14">
        <header className="flex items-center justify-between gap-4 pt-5 lg:pt-5">
          <div className="lg:hidden">
            <MobileNav email={profile?.footerEmail} items={items} name={profile?.name} />
          </div>
          {profile?.affiliation && (
            <p
              {...slot(home, 'affiliation', 'type-meta hidden max-w-[60%] lg:block')}
              lang={textLang(profile.affiliation, locale)}
            >
              {profile.affiliation}
            </p>
          )}
          <LocaleSwitcher className="ml-auto" />
        </header>
        <main className="flex-1 pt-10 lg:pt-20" id="main-content" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter
          className="mb-12 mt-16 lg:mt-20"
          email={profile?.footerEmail}
          name={profile?.name}
        />
      </div>
    </div>
  )
}
