import { textLang } from '@/i18n/textLang'
import { cn } from '@/utilities/ui'

/** Page title (h1) + optional intro line. `lang` follows the text (English titles in the Thai view). */
export function PageHeader({
  title,
  headingStyle,
  headingSize,
  introSize,
  introStyle,
  intro,
  className,
}: {
  headingStyle?: 'heading' | 'section' | null
  headingSize?: number | null
  introSize?: number | null
  introStyle?: 'body' | 'lede' | 'meta' | null
  title: string
  intro?: string | null
  className?: string
}) {
  return (
    <header className={cn('max-w-content', className)}>
      <h1
        style={
          headingSize && headingSize !== 100
            ? {
                fontSize:
                  'calc(var(--fs-' +
                  (headingStyle === 'section' ? 'h2' : 'h1') +
                  ') * ' +
                  headingSize / 100 +
                  ')',
              }
            : undefined
        }
        className={headingStyle === 'section' ? 'type-h2' : 'type-h1'}
        lang={textLang(title)}
      >
        {title}
      </h1>
      {intro && (
        <p
          className={cn(
            introStyle === 'lede' ? 'type-lede' : introStyle === 'meta' ? 'type-meta' : 'type-body',
            'mt-3',
          )}
          style={
            introSize && introSize !== 100
              ? {
                  fontSize:
                    'calc(var(--fs-' + (introStyle || 'body') + ') * ' + introSize / 100 + ')',
                }
              : undefined
          }
          lang={textLang(intro)}
        >
          {intro}
        </p>
      )}
    </header>
  )
}
