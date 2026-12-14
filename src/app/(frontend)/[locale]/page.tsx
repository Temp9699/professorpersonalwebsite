import { getTranslations } from 'next-intl/server'

import { resolveLocale, type LocaleParams } from '@/i18n/server'

/** Placeholder home page (T-001). The real home page is built in T-010. */
export default async function HomePage({ params }: { params: LocaleParams }) {
  await resolveLocale(params)
  const t = await getTranslations('Home')

  return (
    <main className="container py-16">
      <h1>{t('placeholder')}</h1>
    </main>
  )
}
