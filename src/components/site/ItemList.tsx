import { Download } from 'lucide-react'
import { useTranslations } from 'next-intl'
import type { ReactNode } from 'react'

import { Link } from '@/i18n/navigation'
import { textLang } from '@/i18n/textLang'
import { cn } from '@/utilities/ui'

/** `<ul>` of `ListItem`s with 24px between items. */
export function ItemList({ children, className }: { children: ReactNode; className?: string }) {
  return <ul className={cn('flex flex-col gap-6 pt-4', className)}>{children}</ul>
}

/** Anything with a scheme (`https:`, `mailto:`, `tel:`) or `//` is not a site path. */
const isExternal = (href: string) => /^([a-z][a-z0-9+.-]*:|\/\/)/i.test(href)
/** Only web links open in a new tab; `mailto:` / `tel:` stay in the same tab. */
const opensNewTab = (href: string) => /^(https?:)?\/\//i.test(href)

/**
 * date line · title · meta · optional → arrow. With `href` the whole row is clickable (title is the
 * link). Internal paths go through the locale-aware Link (pass `/activities/slug`, no locale);
 * `http(s)` URLs open in a new tab with `rel="noopener noreferrer"`.
 */
export function ListItem({
  id,
  file,
  title,
  dateLine,
  meta,
  href,
  className,
}: {
  /** Document id → `id="item-{id}"` for anchors; pass `{kind}-{docId}` (see `itemAnchorId`). */
  file?: string | null
  id?: string
  title: string
  dateLine?: string | null
  meta?: string | null
  href?: string | null
  className?: string
}) {
  const t = useTranslations('Shell')
  const external = href ? isExternal(href) : false
  const titleNode = <span lang={textLang(title)}>{title}</span>

  return (
    <li
      className={cn('relative flex scroll-mt-8 items-start justify-between gap-4', className)}
      id={id !== undefined ? `item-${id}` : undefined}
    >
      <div className="min-w-0">
        {dateLine && (
          <p className="type-eyebrow mb-2" lang={textLang(dateLine)}>
            {dateLine}
          </p>
        )}
        <p className="type-item-title break-words">
          {href ? (
            external ? (
              <a
                className="hover:underline"
                href={href}
                {...(opensNewTab(href) ? { rel: 'noopener noreferrer', target: '_blank' } : {})}
              >
                {titleNode}
                {opensNewTab(href) && <span className="sr-only"> {t('opensInNewTab')}</span>}
              </a>
            ) : (
              <Link className="hover:underline" href={href}>
                {titleNode}
              </Link>
            )
          ) : (
            titleNode
          )}
        </p>
        {meta && (
          <p className="type-meta mt-1 break-words" lang={textLang(meta)}>
            {meta}
          </p>
        )}
      </div>
      {file ? (
        <a
          className="type-meta shrink-0 p-3"
          download
          href={file}
          aria-label={t('download', { title })}
        >
          <Download size={20} />
        </a>
      ) : (
        href && (
          <span aria-hidden="true" className="type-meta shrink-0 pt-6">
            →
          </span>
        )
      )}
    </li>
  )
}
