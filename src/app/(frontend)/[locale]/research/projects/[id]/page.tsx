import type { Metadata } from 'next'
import { previewSession } from '@/utilities/previewSession'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'

import { DetailBody } from '@/components/site/DetailBody'
import { BackLink, PageHeader } from '@/components/site'
import { isLocale, locales } from '@/i18n/locales'
import { resolveLocale } from '@/i18n/server'
import { getGlobalLocalized } from '@/utilities/getGlobalLocalized'
import {
  getPublishedResearchProjectIds,
  getResearchProjectById,
} from '@/utilities/getResearchProjects'
import { researchProjectPath } from '@/utilities/pages'
import { buildMetadata } from '@/utilities/seo'

type Params = Promise<{ locale: string; id: string }>

export const generateStaticParams = async () => {
  const ids = await getPublishedResearchProjectIds()
  return locales.flatMap((locale) => ids.map((id) => ({ locale, id: String(id) })))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, id } = await params
  if (!isLocale(locale)) return {}
  const projectId = Number(id)
  if (!Number.isInteger(projectId)) return {}
  const { isEnabled: draft } = await previewSession()
  const [project, settings] = await Promise.all([
    getResearchProjectById(projectId, locale, draft),
    getGlobalLocalized('site-settings', locale, draft),
  ])
  if (!project) return {}
  return buildMetadata({
    locale,
    path: researchProjectPath(projectId),
    title: project.title,
    description: project.details,
    siteName: settings?.siteTitle,
  })
}

export default async function ResearchProjectPage({ params }: { params: Params }) {
  const locale = await resolveLocale(params)
  const { id } = await params
  const projectId = Number(id)
  if (!Number.isInteger(projectId)) notFound()
  const { isEnabled: draft } = await previewSession()
  const [project, t] = await Promise.all([
    getResearchProjectById(projectId, locale, draft),
    getTranslations('Common'),
  ])
  if (!project) notFound()

  return (
    <article className="max-w-content">
      <PageHeader title={project.title ?? ''} />
      <DetailBody body={project.body} empty={t('comingSoon')} />
      <BackLink className="mt-10" href="/research" label={t('back')} />
    </article>
  )
}
