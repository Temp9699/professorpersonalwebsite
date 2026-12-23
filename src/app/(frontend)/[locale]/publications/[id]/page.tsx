import { notFound, redirect } from 'next/navigation'
import { resolveLocale } from '@/i18n/server'
import { localizePath } from '@/i18n/paths'
import { getPublicationById } from '@/utilities/getPublications'

// Bookmarks to the former detail pages land on the same published row.
export default async function LegacyEntry({
  params,
}: {
  params: Promise<{ locale: string; id: string }>
}) {
  const locale = await resolveLocale(params)
  const { id } = await params
  if (!Number.isSafeInteger(Number(id))) notFound()

  const doc = await getPublicationById(Number(id), locale, false)
  if (!doc) notFound()
  redirect(localizePath(locale, '/publications') + '#item-publication-' + doc.id)
}
