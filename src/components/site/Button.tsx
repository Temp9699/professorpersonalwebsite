import type { ComponentProps, ReactNode } from 'react'

import { Link } from '@/i18n/navigation'
import { cn } from '@/utilities/ui'

const styles =
  'type-nav inline-flex items-center gap-3 rounded-(--radius-token) bg-accent px-4 py-2.5 text-ink hover:bg-accent-strong hover:text-bg'

/** Accent button. With `href` renders a locale-aware link (e.g. `<Button href="/about" arrow>`). */
export function Button({
  children,
  href,
  arrow,
  className,
  ...rest
}: {
  children: ReactNode
  /** Path without locale; omit for a `<button>`. */
  href?: string
  /** Append the → glyph (decorative). */
  arrow?: boolean
  className?: string
} & Omit<ComponentProps<'button'>, 'children' | 'className'>) {
  const content = (
    <>
      {children}
      {arrow && <span aria-hidden="true">→</span>}
    </>
  )
  if (href) {
    return (
      <Link className={cn(styles, className)} href={href}>
        {content}
      </Link>
    )
  }
  return (
    <button className={cn(styles, className)} type="button" {...rest}>
      {content}
    </button>
  )
}
