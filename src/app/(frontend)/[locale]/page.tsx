import { draftMode } from 'next/headers'
import { getTranslations } from 'next-intl/server'

import { EmptyState, PageHeader } from '@/components/site'
import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { getGlobalLocalized } from '@/utilities/getGlobalLocalized'

/** Minimal home page so the shell can be reviewed. The real home page is built in T-010. */
export default async function HomePage({ params }: { params: LocaleParams }) {
  const locale = await resolveLocale(params)
  const { isEnabled: draft } = await draftMode()
  const [profile, t] = await Promise.all([
    getGlobalLocalized('profile', locale, draft),
    getTranslations('Common'),
  ])

  return (
    <>
      <PageHeader intro={profile?.honorific} title={profile?.name ?? t('contents')} />
      <EmptyState message={t('comingSoon')} />
    </>
  )
}
