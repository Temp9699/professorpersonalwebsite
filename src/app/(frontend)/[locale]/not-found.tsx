import { useTranslations } from 'next-intl'

import { Link } from '@/i18n/navigation'

/** Localized 404 for every path under `/{locale}` (styled in T-013). */
export default function NotFound() {
  const t = useTranslations()

  return (
    <div className="py-16">
      <h1>{t('NotFound.title')}</h1>
      <p>{t('NotFound.description')}</p>
      <Link href="/">{t('Common.backToHome')}</Link>
    </div>
  )
}
