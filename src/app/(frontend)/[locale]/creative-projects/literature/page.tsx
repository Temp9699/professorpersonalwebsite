import { draftMode } from 'next/headers'

import { SectionPage } from '@/components/site'
import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { pageMetadata } from '@/utilities/pageMetadata'

export const generateMetadata = ({ params }: { params: LocaleParams }) =>
  pageMetadata('literature', params)

export default async function Page({ params }: { params: LocaleParams }) {
  const locale = await resolveLocale(params)
  const { isEnabled: draft } = await draftMode()
  return (
    <SectionPage
      backHref="/creative-projects"
      draft={draft}
      locale={locale}
      pageKey="literature"
    />
  )
}
