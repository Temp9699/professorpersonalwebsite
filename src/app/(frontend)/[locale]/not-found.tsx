import { useTranslations } from 'next-intl'

import { BackLink } from '@/components/site'

/** Localized 404 for every path under `/{locale}`; renders inside the site shell (sidebar, footer). */
export default function NotFound() {
  const t = useTranslations('NotFound')

  return (
    <div className="max-w-content">
      <h1 className="type-h1">{t('title')}</h1>
      <p className="type-body mt-3">{t('description')}</p>
      <BackLink className="mt-8" />
    </div>
  )
}
