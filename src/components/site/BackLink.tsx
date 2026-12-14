import { useTranslations } from 'next-intl'

import { Link } from '@/i18n/navigation'
import { cn } from '@/utilities/ui'

/** "← Back to Home" (label: `Common.backToHome`). `href` is a path without locale. */
export function BackLink({ href = '/', className }: { href?: string; className?: string }) {
  const t = useTranslations('Common')
  return (
    <Link
      className={cn('type-nav inline-flex gap-2 font-medium text-ink hover:underline', className)}
      href={href}
    >
      <span aria-hidden="true">←</span>
      {t('backToHome')}
    </Link>
  )
}
