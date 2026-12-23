import { notFound, redirect } from 'next/navigation'
import { resolveLocale } from '@/i18n/server'
import { localizePath } from '@/i18n/paths'
import { getCreativeEntryById } from '@/utilities/getCreativeEntries'

// Bookmarks to the former detail pages land on the same published row.
export default async function LegacyEntry({
  params,
}: {
  params: Promise<{ locale: string; id: string; page: string }>
}) {
  const locale = await resolveLocale(params)
  const { id, page } = await params
  if (!Number.isSafeInteger(Number(id))) notFound()
  if (page !== 'literature' && page !== 'curating') notFound()
  const doc = await getCreativeEntryById(Number(id), page, locale, false)
  if (!doc) notFound()
  redirect(localizePath(locale, '/creative-projects' + '/' + page) + '#item-entry-' + doc.id)
}
