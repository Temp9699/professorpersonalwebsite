import { createNavigation } from 'next-intl/navigation'

import { routing } from './routing'

/**
 * Locale-aware replacements for `next/link` and `next/navigation`. Pass paths WITHOUT the
 * locale: `<Link href="/about">` renders `/th/about` or `/en/about`.
 * `usePathname()` returns the path without the locale.
 */
export const { Link, getPathname, permanentRedirect, redirect, usePathname, useRouter } =
  createNavigation(routing)
