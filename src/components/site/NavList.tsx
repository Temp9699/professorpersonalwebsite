'use client'

import { Link, usePathname } from '@/i18n/navigation'
import { textLang } from '@/i18n/textLang'
import { cn } from '@/utilities/ui'

import { getActiveKeys, type NavItem } from './nav'

/** The Contents list (sidebar and drawer). Client component only for the active state. */
export function NavList({ items, onNavigate }: { items: NavItem[]; onNavigate?: () => void }) {
  const pathname = usePathname()
  const { current, parent } = getActiveKeys(pathname)

  return (
    <ul className="flex flex-col gap-0.5">
      {items.map((item) => {
        const isCurrent = item.key === current
        const isParent = item.key === parent
        return (
          <li key={item.key}>
            <Link
              aria-current={isCurrent ? 'page' : undefined}
              className={cn(
                'type-nav block rounded-(--radius-token) border-l-[3px] border-transparent py-[14px] pr-3 text-fg hover:text-ink',
                item.level === 0 ? 'pl-[11px]' : 'pl-[27px]',
                isCurrent && 'border-accent-strong bg-accent text-ink',
                isParent && 'font-semibold text-ink',
              )}
              href={item.href}
              lang={textLang(item.label)}
              onClick={onNavigate}
            >
              {item.label}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
