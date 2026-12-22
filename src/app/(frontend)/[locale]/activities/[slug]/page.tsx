import type { Metadata } from 'next'
import { previewSession } from '@/utilities/previewSession'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'

import { BackLink, MediaFigure } from '@/components/site'
import RichText from '@/components/RichText'
import { formatDate } from '@/i18n/format'
import { isLocale, locales } from '@/i18n/locales'
import { resolveLocale } from '@/i18n/server'
import { textLang } from '@/i18n/textLang'
import {
  getActivityBySlug,
  getActivityOwnBody,
  getPublishedActivitySlugs,
} from '@/utilities/getActivities'
import { getGlobalLocalized } from '@/utilities/getGlobalLocalized'
import { fallbackBodySource, hasRichText } from '@/utilities/fallbackNote'
import { getServerSideURL } from '@/utilities/getURL'
import { activityPath } from '@/utilities/pages'
import { buildMetadata, pickImage } from '@/utilities/seo'

type Params = Promise<{ locale: string; slug: string }>

export const generateStaticParams = async () => {
  const slugs = await getPublishedActivitySlugs()
  return locales.flatMap((locale) => slugs.map((slug) => ({ locale, slug })))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale)) return {}
  const { isEnabled: draft } = await previewSession()
  const [activity, settings, profile] = await Promise.all([
    getActivityBySlug(slug, locale, draft),
    getGlobalLocalized('site-settings', locale, draft),
    getGlobalLocalized('profile', locale, draft),
  ])
  if (!activity) return {}
  return buildMetadata({
    locale,
    path: activityPath(slug),
    title: activity.meta?.title || activity.title,
    description: activity.meta?.description || activity.subtitle || activity.summary,
    siteName: settings?.siteTitle,
    type: 'article',
    publishedTime: activity.publishedAt || activity.date,
    modifiedTime: activity.updatedAt,
    image: pickImage(getServerSideURL(), [
      activity.meta?.image,
      activity.images?.[0]?.image,
      settings?.ogImage,
      profile?.portrait,
    ]),
  })
}

export default async function ActivityPage({ params }: { params: Params }) {
  const locale = await resolveLocale(params)
  const { slug } = await params
  const { isEnabled: draft } = await previewSession()
  const activity = await getActivityBySlug(slug, locale, draft)
  if (!activity) notFound()

  const [settings, t, tl, tc] = await Promise.all([
    getGlobalLocalized('site-settings', locale, draft),
    getTranslations('ActivityDetail'),
    getTranslations('Languages'),
    getTranslations('Common'),
  ])
  const ownBody = hasRichText(activity.body)
    ? await getActivityOwnBody(activity.id, locale, draft)
    : null
  const noteSource = fallbackBodySource(locale, ownBody, activity.body)
  const images = (activity.images ?? []).map((row) => row.image)

  return (
    <article className="max-w-content">
      <header>
        <p className="type-article-date mb-2">
          <time dateTime={activity.date.slice(0, 10)}>
            {formatDate(activity.date, locale, settings?.thaiCalendar ?? 'gregorian')}
          </time>
        </p>
        <h1 className="type-h1 break-words" lang={textLang(activity.title, locale)}>
          {activity.title}
        </h1>
        {activity.subtitle && (
          <p className="type-body mt-3" lang={textLang(activity.subtitle, locale)}>
            {activity.subtitle}
          </p>
        )}
      </header>

      {noteSource && (
        <p className="type-meta mt-6">{t('availableOnly', { language: tl(noteSource) })}</p>
      )}

      {hasRichText(activity.body) && activity.body && (
        <div
          className="mt-8 max-w-[var(--measure-article)]"
          lang={textLang(JSON.stringify(activity.body), locale)}
        >
          <RichText
            className="richtext type-article-body"
            data={activity.body}
            enableGutter={false}
            enableProse={false}
          />
        </div>
      )}

      {images.length > 0 && (
        <div className="mt-8 flex flex-col gap-8">
          {images.map((image, index) => (
            <MediaFigure
              image={image}
              key={typeof image === 'object' ? image.id : `${image}-${index}`}
              sizes="(min-width: 1024px) 730px, 100vw"
            />
          ))}
        </div>
      )}

      <BackLink className="mt-10" href="/consultancy" label={tc('back')} />
    </article>
  )
}
