import { useTranslations } from 'next-intl'

import { Link } from '@/i18n/navigation'
import { cn } from '@/utilities/ui'

/** A locale-aware back link. `href` is a path without locale. */
export function BackLink({
  href = '/',
  label,
  className,
}: {
  href?: string
  label?: string
  className?: string
}) {
  const t = useTranslations('Common')
  return (
    <Link
      className={cn('type-nav inline-flex gap-2 font-medium text-ink hover:underline', className)}
      href={href}
    >
      <span aria-hidden="true">←</span>
      {label ?? t('backToHome')}
    </Link>
  )
}
