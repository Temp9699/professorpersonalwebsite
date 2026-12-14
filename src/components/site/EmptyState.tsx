import { textLang } from '@/i18n/textLang'
import { cn } from '@/utilities/ui'

/** Plain body text for an empty list. Pass a UI string (`t('Common.comingSoon')`, `t('EmptyState.gallery')`). */
export function EmptyState({ message, className }: { message: string; className?: string }) {
  return (
    <p className={cn('type-body mt-8', className)} lang={textLang(message)}>
      {message}
    </p>
  )
}
