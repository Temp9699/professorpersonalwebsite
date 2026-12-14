'use client'

import { useLocale, useTranslations } from 'next-intl'

import { locales } from '@/i18n/locales'
import { Link, usePathname } from '@/i18n/navigation'
import { cn } from '@/utilities/ui'

/**
 * TH / EN pills. Keeps the current path and swaps only the locale prefix
 * (`/th/about` ↔ `/en/about`). Active pill: accent background + `aria-current`.
 */
export function LocaleSwitcher({ className }: { className?: string }) {
  const t = useTranslations()
  const current = useLocale()
  const pathname = usePathname()

  return (
    <nav aria-label={t('LocaleSwitcher.label')} className={className}>
      <ul className="flex items-center gap-1">
        {locales.map((locale) => {
          const active = locale === current
          return (
            <li key={locale}>
              <Link
                aria-current={active ? 'true' : undefined}
                aria-label={t('LocaleSwitcher.switchTo', { language: t(`Languages.${locale}`) })}
                className={cn(
                  'type-nav inline-flex h-[32px] min-w-[44px] items-center justify-center rounded-(--radius-token) px-3',
                  active ? 'bg-accent text-ink' : 'text-muted hover:text-ink',
                )}
                href={pathname}
                hrefLang={locale}
                lang={locale}
                locale={locale}
              >
                {t(`LocaleSwitcher.${locale}`)}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
