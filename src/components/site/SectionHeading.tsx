import { textLang } from '@/i18n/textLang'
import { cn } from '@/utilities/ui'

/** h2 with the 1px rule underneath (48px above, 12px below). Pass `id` for anchors. */
export function SectionHeading({
  children,
  id,
  className,
  as: Tag = 'h2',
}: {
  children: string
  id?: string
  className?: string
  as?: 'h2' | 'h3'
}) {
  return (
    <Tag
      className={cn('type-h2 mt-12 border-b border-border pb-3', className)}
      id={id}
      lang={textLang(children)}
    >
      {children}
    </Tag>
  )
}
