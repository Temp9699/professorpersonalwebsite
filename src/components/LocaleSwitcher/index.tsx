'use client'

import { useLocale, useTranslations } from 'next-intl'

import { locales } from '@/i18n/locales'
import { Link, usePathname } from '@/i18n/navigation'

/**
 * TH / EN switcher. Keeps the current path and swaps only the locale prefix
 * (`/th/about` ↔ `/en/about`). Unstyled — visual design comes in T-007.
 */
export function LocaleSwitcher() {
  const t = useTranslations()
  const current = useLocale()
  const pathname = usePathname()

  return (
    <nav aria-label={t('LocaleSwitcher.label')}>
      <ul className="flex gap-2">
        {locales.map((locale) => (
          <li key={locale}>
            <Link
              aria-current={locale === current ? 'true' : undefined}
              aria-label={t('LocaleSwitcher.switchTo', { language: t(`Languages.${locale}`) })}
              href={pathname}
              hrefLang={locale}
              locale={locale}
            >
              {t(`LocaleSwitcher.${locale}`)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
