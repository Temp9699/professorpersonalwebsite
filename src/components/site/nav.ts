import type { PageText } from '@/payload-types'
import {
  pageLabels,
  pagePath,
  pageTextsField,
  type PageKey,
  type TextPageKey,
} from '@/utilities/pages'

/** Sidebar order (docs/content-model.md). `children` are the indented sub-items. */
export const navConfig: { key: PageKey; children?: TextPageKey[] }[] = [
  { key: 'home' },
  { key: 'about' },
  { key: 'education' },
  { key: 'experience' },
  { key: 'research' },
  { key: 'consultancy' },
  { key: 'publications' },
  { key: 'creative-projects', children: ['literature', 'curating'] },
  { key: 'awards' },
  { key: 'gallery' },
  { key: 'hopefullyhope' },
]

export type NavItem = {
  key: PageKey
  href: string
  label: string
  /** 0 = top level, 1 = indented sub-item */
  level: 0 | 1
}

/**
 * Resolves the menu: labels from the Page Texts global (English defaults when it is unpublished
 * or a title is empty), `showInMenu === false` hides an item. `homeLabel` is the UI string.
 */
export const buildNavItems = (pageTexts: PageText | null, homeLabel: string): NavItem[] => {
  const items: NavItem[] = []
  const push = (key: PageKey, level: 0 | 1) => {
    if (key === 'home') {
      items.push({ key, href: pagePath(key), label: homeLabel, level })
      return
    }
    const texts = pageTexts?.[pageTextsField(key)]
    if (texts?.showInMenu === false) return
    items.push({
      key,
      href: pagePath(key),
      label: texts?.title?.trim() || pageLabels[key].en,
      level,
    })
  }
  for (const { key, children } of navConfig) {
    push(key, 0)
    children?.forEach((child) => push(child, 1))
  }
  return items
}

/**
 * Which menu item is current for a path WITHOUT locale. `current` gets `aria-current="page"`;
 * `parent` is the section the current page lives in (kept visibly in context, not "current").
 * Activity detail pages belong to Consultancy.
 */
export const getActiveKeys = (
  pathname: string,
): { current: PageKey | null; parent: PageKey | null } => {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/') return { current: 'home', parent: null }
  if (path.startsWith('/activities/')) return { current: 'consultancy', parent: null }
  if (path === '/creative-projects/literature')
    return { current: 'literature', parent: 'creative-projects' }
  if (path === '/creative-projects/curating')
    return { current: 'curating', parent: 'creative-projects' }
  const match = navConfig.find(({ key }) => key !== 'home' && pagePath(key) === path)
  return { current: match?.key ?? null, parent: null }
}
