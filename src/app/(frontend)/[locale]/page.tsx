import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { getTranslations } from 'next-intl/server'

import { Button, EmptyState, ItemList, ListItem, Portrait, SectionHeading } from '@/components/site'
import { formatDate } from '@/i18n/format'
import { isLocale } from '@/i18n/locales'
import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { textLang } from '@/i18n/textLang'
import { getRecentActivities } from '@/utilities/getActivities'
import { getGlobalLocalized } from '@/utilities/getGlobalLocalized'
import { getSelectedWork } from '@/utilities/getSelectedWork'
import { selectedWorkMeta } from '@/utilities/itemFormat'
import { activityPath } from '@/utilities/pages'

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const { isEnabled: draft } = await draftMode()
  const [profile, settings] = await Promise.all([
    getGlobalLocalized('profile', locale, draft),
    getGlobalLocalized('site-settings', locale, draft),
  ])
  const title = settings?.siteTitle || profile?.name
  return {
    title: title ? { absolute: title } : undefined,
    description: settings?.siteDescription || profile?.tagline || undefined,
  }
}

export default async function HomePage({ params }: { params: LocaleParams }) {
  const locale = await resolveLocale(params)
  const { isEnabled: draft } = await draftMode()
  const [profile, home, settings, work, t, tc] = await Promise.all([
    getGlobalLocalized('profile', locale, draft),
    getGlobalLocalized('home-page', locale, draft),
    getGlobalLocalized('site-settings', locale, draft),
    getSelectedWork(locale, draft),
    getTranslations('Home'),
    getTranslations('Common'),
  ])
  const recent = await getRecentActivities(locale, draft, home?.recentActivityCount ?? 3)
  const [firstName, ...restWords] = (profile?.name ?? '').split(' ')
  const rest = restWords.join(' ')
  const calendar = settings?.thaiCalendar ?? 'gregorian'
  const kindLabels = {
    publication: t('kind.publication'),
    entry: t('kind.entry'),
    activity: t('kind.activity'),
  }

  return (
    <>
      {profile ? (
        <section className="grid grid-cols-[1fr_auto] gap-x-6 lg:grid-cols-[minmax(0,1fr)_232px] lg:gap-x-10">
          <div className="col-span-2 lg:col-span-1 lg:row-start-1">
            {profile.honorific && (
              <p className="type-body" lang={textLang(profile.honorific, locale)}>
                {profile.honorific}
              </p>
            )}
            <h1 className="type-display mt-2">
              {/* The design breaks the name after the first word. */}
              <span className="block">{firstName}</span>
              {rest && (
                <>
                  {' '}
                  <span className="block">{rest}</span>
                </>
              )}
            </h1>
          </div>
          <div className="mt-6 lg:col-start-1 lg:row-start-2">
            {profile.tagline && (
              <p className="type-body max-w-[34rem]" lang={textLang(profile.tagline, locale)}>
                {profile.tagline}
              </p>
            )}
            <Button arrow className="mt-4" href="/about">
              {tc('aboutMe')}
            </Button>
          </div>
          <Portrait
            className="mt-6 w-[136px] self-start sm:w-[200px] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-7 lg:w-[232px]"
            image={profile.portrait}
            priority
            sizes="(min-width: 1024px) 232px, 200px"
          />
        </section>
      ) : (
        <EmptyState message={tc('comingSoon')} />
      )}

      {(work.length > 0 || recent.length > 0) && (
        <div className="mt-10 grid gap-x-14 lg:mt-12 lg:grid-cols-2">
          {work.length > 0 && (
            <section aria-labelledby="selected-work">
              <SectionHeading id="selected-work">{t('selectedWork')}</SectionHeading>
              <ItemList>
                {work.map((item) => (
                  <ListItem
                    href={item.href}
                    key={`${item.kind}-${item.doc.id}`}
                    meta={selectedWorkMeta(item, kindLabels)}
                    title={item.doc.title}
                  />
                ))}
              </ItemList>
            </section>
          )}
          {recent.length > 0 && (
            <section aria-labelledby="recent-activity">
              <SectionHeading id="recent-activity">{t('recentActivity')}</SectionHeading>
              <ItemList>
                {recent.map((activity) => (
                  <ListItem
                    dateLine={formatDate(activity.date, locale, calendar)}
                    href={activityPath(activity.slug)}
                    key={activity.id}
                    meta={activity.summary}
                    title={activity.title}
                  />
                ))}
              </ItemList>
            </section>
          )}
        </div>
      )}
    </>
  )
}
