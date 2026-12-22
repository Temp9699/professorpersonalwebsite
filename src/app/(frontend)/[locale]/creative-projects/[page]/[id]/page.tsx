import type { Metadata } from 'next'
import { previewSession } from '@/utilities/previewSession'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'

import { DetailBody } from '@/components/site/DetailBody'
import { BackLink, PageHeader } from '@/components/site'
import { isLocale, locales } from '@/i18n/locales'
import { resolveLocale } from '@/i18n/server'
import { getCreativeEntryById, getPublishedCreativeEntryIds } from '@/utilities/getCreativeEntries'
import { getGlobalLocalized } from '@/utilities/getGlobalLocalized'
import { creativeProjectEntryPath, pagePath, type CreativePageKey } from '@/utilities/pages'
import { buildMetadata } from '@/utilities/seo'

type Params = Promise<{ locale: string; page: string; id: string }>

const isCreativePage = (value: string): value is CreativePageKey =>
  value === 'literature' || value === 'curating'

export const generateStaticParams = async () => {
  const pages: CreativePageKey[] = ['literature', 'curating']
  const idsByPage = await Promise.all(
    pages.map(async (page) => ({ page, ids: await getPublishedCreativeEntryIds(page) })),
  )
  return locales.flatMap((locale) =>
    idsByPage.flatMap(({ page, ids }) => ids.map((id) => ({ locale, page, id: String(id) }))),
  )
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, page, id } = await params
  if (!isLocale(locale) || !isCreativePage(page)) return {}
  const entryId = Number(id)
  if (!Number.isInteger(entryId)) return {}
  const { isEnabled: draft } = await previewSession()
  const [entry, settings] = await Promise.all([
    getCreativeEntryById(entryId, page, locale, draft),
    getGlobalLocalized('site-settings', locale, draft),
  ])
  if (!entry) return {}
  return buildMetadata({
    locale,
    path: creativeProjectEntryPath(page, entryId),
    title: entry.title,
    description: entry.details,
    siteName: settings?.siteTitle,
  })
}

export default async function CreativeProjectEntryPage({ params }: { params: Params }) {
  const locale = await resolveLocale(params)
  const { page, id } = await params
  if (!isCreativePage(page)) notFound()
  const entryId = Number(id)
  if (!Number.isInteger(entryId)) notFound()
  const { isEnabled: draft } = await previewSession()
  const [entry, t] = await Promise.all([
    getCreativeEntryById(entryId, page, locale, draft),
    getTranslations('Common'),
  ])
  if (!entry) notFound()

  return (
    <article className="max-w-content">
      <PageHeader title={entry.title ?? ''} />
      <DetailBody body={entry.body} empty={t('comingSoon')} />
      <BackLink className="mt-10" href={pagePath(page)} label={t('back')} />
    </article>
  )
}
