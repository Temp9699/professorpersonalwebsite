import { notFound, redirect } from 'next/navigation'
import { resolveLocale } from '@/i18n/server'
import { localizePath } from '@/i18n/paths'
import { getActivityBySlug } from '@/utilities/getActivities'

// Bookmarks to the former detail pages land on the same published row.
export default async function LegacyEntry({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const locale = await resolveLocale(params)
  const { slug } = await params

  const doc = await getActivityBySlug(slug, locale, false)
  if (!doc) notFound()
  redirect(localizePath(locale, '/consultancy') + '#item-activity-' + doc.id)
}
