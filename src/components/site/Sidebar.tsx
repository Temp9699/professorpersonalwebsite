import { Link } from '@/i18n/navigation'
import { textLang } from '@/i18n/textLang'
import { getTranslations } from 'next-intl/server'

import { NameWords } from './NameWords'
import { NavList } from './NavList'
import type { NavItem } from './nav'

/** Desktop (≥ 1024px) sticky left column: name, "Contents", navigation. */
export async function Sidebar({ name, items }: { name?: string | null; items: NavItem[] }) {
  const t = await getTranslations('Common')
  return (
    <aside className="sticky top-0 hidden h-screen w-sidebar shrink-0 overflow-y-auto pl-6 pt-[45px] pb-10 lg:block">
      {name && (
        <p className="type-name mb-8 pr-4" lang={textLang(name)}>
          <Link href="/">
            <NameWords name={name} />
          </Link>
        </p>
      )}
      <nav aria-label={t('contents')}>
        <p className="type-meta mb-3" id="contents-label">
          {t('contents')}
        </p>
        <NavList items={items} />
      </nav>
    </aside>
  )
}
