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
  for (const locale of locales) {
    revalidatePath(localizePath(locale, path), type)
  }
}
