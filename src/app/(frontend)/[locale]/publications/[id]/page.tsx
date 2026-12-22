import type { Metadata } from 'next'
import { previewSession } from '@/utilities/previewSession'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'

import { DetailBody } from '@/components/site/DetailBody'
import { BackLink, PageHeader } from '@/components/site'
import { isLocale, locales } from '@/i18n/locales'
import { resolveLocale } from '@/i18n/server'
import { getGlobalLocalized } from '@/utilities/getGlobalLocalized'
import { getPublicationById, getPublishedPublicationIds } from '@/utilities/getPublications'
import { publicationPath } from '@/utilities/pages'
import { buildMetadata } from '@/utilities/seo'

type Params = Promise<{ locale: string; id: string }>

export const generateStaticParams = async () => {
  const ids = await getPublishedPublicationIds()
  return locales.flatMap((locale) => ids.map((id) => ({ locale, id: String(id) })))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, id } = await params
  if (!isLocale(locale)) return {}
  const publicationId = Number(id)
  if (!Number.isInteger(publicationId)) return {}
  const { isEnabled: draft } = await previewSession()
  const [publication, settings] = await Promise.all([
    getPublicationById(publicationId, locale, draft),
    getGlobalLocalized('site-settings', locale, draft),
  ])
  if (!publication) return {}
  return buildMetadata({
    locale,
    path: publicationPath(publicationId),
    title: publication.title,
    description: publication.citation || publication.authors,
    siteName: settings?.siteTitle,
  })
}

export default async function PublicationPage({ params }: { params: Params }) {
  const locale = await resolveLocale(params)
  const { id } = await params
  const publicationId = Number(id)
  if (!Number.isInteger(publicationId)) notFound()
  const { isEnabled: draft } = await previewSession()
  const [publication, t] = await Promise.all([
    getPublicationById(publicationId, locale, draft),
    getTranslations('Common'),
  ])
  if (!publication) notFound()

  return (
    <article className="max-w-content">
      <PageHeader title={publication.title ?? ''} />
      <DetailBody body={publication.body} empty={t('comingSoon')} />
      <BackLink className="mt-10" href="/publications" label={t('back')} />
    </article>
  )
}
