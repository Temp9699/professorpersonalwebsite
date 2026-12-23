import { slot } from '@/utilities/homeStyle'
import { profileView } from '@/utilities/profileView'
import type { Metadata } from 'next'
import { previewSession } from '@/utilities/previewSession'
import { getTranslations } from 'next-intl/server'

import {
  Button,
  EmptyState,
  ItemList,
  ListItem,
  NameWords,
  Portrait,
  SectionHeading,
} from '@/components/site'
import { sectionItemView } from '@/utilities/itemFormat'
import { isLocale } from '@/i18n/locales'
import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { textLang } from '@/i18n/textLang'
import { getRecentActivities } from '@/utilities/getActivities'
import { getGlobalLocalized } from '@/utilities/getGlobalLocalized'
import { getSelectedWork } from '@/utilities/getSelectedWork'
import { selectedWorkMeta } from '@/utilities/itemFormat'
import { getServerSideURL } from '@/utilities/getURL'
import { attachments } from '@/utilities/itemFormat'
import { buildMetadata, pickImage } from '@/utilities/seo'

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const { isEnabled: draft } = await previewSession()
  const [profile, settings] = await Promise.all([
    profileView(locale, draft),
    getGlobalLocalized('site-settings', locale, draft),
  ])
  return buildMetadata({
    locale,
    path: '/',
    title: settings?.siteTitle || profile?.name,
    absoluteTitle: true,
    description: settings?.siteDescription || profile?.tagline,
    siteName: settings?.siteTitle || profile?.name,
    image: pickImage(getServerSideURL(), [settings?.ogImage, profile?.portrait]),
  })
}

export default async function HomePage({ params }: { params: LocaleParams }) {
  const locale = await resolveLocale(params)
  const { isEnabled: draft } = await previewSession()
  const [profile, home, settings, work, t, tc] = await Promise.all([
    profileView(locale, draft),
    getGlobalLocalized('home-page', locale, draft),
    getGlobalLocalized('site-settings', locale, draft),
    getSelectedWork(locale, draft),
    getTranslations('Home'),
    getTranslations('Common'),
  ])
  const recent = await getRecentActivities(locale, draft, home?.recentActivityCount ?? 3)
  const calendar = settings?.thaiCalendar ?? 'gregorian'
  const kindLabels = {
    publication: t('kind.publication'),
    entry: t('kind.entry'),
    activity: t('kind.activity'),
  }

  return (
    <>
      {profile ? (
        <section className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 lg:gap-x-10">
          <div className="col-span-2 lg:col-span-1 lg:row-start-1">
            {profile.honorific && (
              <p
                {...slot(home, 'honorific', 'type-body')}
                lang={textLang(profile.honorific, locale)}
              >
                {profile.honorific}
              </p>
            )}
            <h1
              {...slot(home, 'name', 'type-display measure-hero-name mt-2')}
              lang={textLang(profile.name, locale)}
            >
              <NameWords name={profile.name} />
            </h1>
          </div>
          {profile.tagline && (
            <p
              {...slot(home, 'tagline', 'type-lede col-start-1 row-start-2 mt-6 lg:row-start-2')}
              lang={textLang(profile.tagline, locale)}
            >
              {profile.tagline}
            </p>
          )}
          <div className="col-start-1 row-start-3 mt-4 self-start">
            <Button arrow href="/about">
              {tc('aboutMe')}
            </Button>
          </div>
          <Portrait
            className="col-start-2 row-span-2 row-start-2 mt-6 w-portrait-home self-start lg:row-span-3 lg:row-start-1 lg:mt-7 lg:mr-portrait-inset-home"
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
              <SectionHeading id="selected-work" {...slot(home, 'workTitle', 'type-h2')}>
                {home?.workTitle || t('selectedWork')}
              </SectionHeading>
              <ItemList>
                {work.map((item) => (
                  <ListItem
                    {...attachments(item)}
                    href={item.href}
                    key={`${item.kind}-${item.doc.id}`}
                    meta={selectedWorkMeta(item, kindLabels)}
                    title={item.doc.title ?? ''}
                  />
                ))}
              </ItemList>
            </section>
          )}
          {recent.length > 0 && (
            <section aria-labelledby="recent-activity">
              <SectionHeading id="recent-activity" {...slot(home, 'recentTitle', 'type-h2')}>
                {home?.recentTitle || t('recentActivity')}
              </SectionHeading>
              <ItemList>
                {recent.map((activity) => (
                  <ListItem
                    dateLine={
                      sectionItemView(
                        { kind: 'activity', doc: activity },
                        { locale, calendar, since: (year) => tc('since', { year }) },
                      ).dateLine
                    }
                    {...attachments({ kind: 'activity', doc: activity })}
                    key={activity.id}
                    meta={activity.summary}
                    title={activity.title ?? ''}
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
