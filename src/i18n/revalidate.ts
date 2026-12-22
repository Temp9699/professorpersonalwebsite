import { revalidatePath } from 'next/cache'

import { locales } from './locales'
import { localizePath } from './paths'

/**
 * Revalidate a site path (without locale) in BOTH languages. Use in every afterChange /
 * afterDelete hook instead of calling `revalidatePath` directly.
 *
 *   revalidateLocalized('/publications')      // /th/publications + /en/publications
 *   revalidateLocalized('/', 'layout')        // every page in both languages (globals)
 */
export const revalidateLocalized = (path: string, type: 'layout' | 'page' = 'page'): void => {
  // Next tags layouts by route pattern and individual pages by literal URL.
  if (type === 'layout') {
    revalidatePath('/(frontend)/[locale]' + (path === '/' ? '' : path), 'layout')
    return
  }
  for (const locale of locales) revalidatePath(localizePath(locale, path))
}
