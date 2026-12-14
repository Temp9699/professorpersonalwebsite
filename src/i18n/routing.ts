import { defineRouting } from 'next-intl/routing'

import { defaultLocale, locales } from './locales'

/**
 * Every public URL carries the locale (`/th/...`, `/en/...`). `/` redirects using the
 * `NEXT_LOCALE` cookie → `Accept-Language` → `th` (next-intl locale detection).
 */
export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: 'always',
})
