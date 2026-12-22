import { textLang } from '@/i18n/textLang'
import { cn } from '@/utilities/ui'

/** Page title (h1) + optional intro line. `lang` follows the text (English titles in the Thai view). */
export function PageHeader({
  title,
  headingStyle,
  intro,
  className,
}: {
  headingStyle?: 'heading' | 'section' | null
  title: string
  intro?: string | null
  className?: string
}) {
  return (
    <header className={cn('max-w-content', className)}>
      <h1 className={headingStyle === 'section' ? 'type-h2' : 'type-h1'} lang={textLang(title)}>
        {title}
      </h1>
      {intro && (
        <p className="type-body mt-3" lang={textLang(intro)}>
          {intro}
        </p>
      )}
    </header>
  )
}
