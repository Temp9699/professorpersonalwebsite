import createMiddleware from 'next-intl/middleware'

import { routing } from './i18n/routing'

/**
 * Next.js 16 request proxy (formerly middleware, ADR-018): adds the locale prefix and redirects
 * `/` by cookie → Accept-Language → `th`.
 */
export default createMiddleware(routing)

export const config = {
  // Skip Payload (/admin, /api), preview routes (/next), Next internals (/_next, /_vercel),
  // /media and any path with a file extension (favicon.ico, sitemap.xml, robots.txt …).
  matcher: ['/((?!(?:admin|api|next|_next|_vercel|media)(?:/|$)|.*\\..*).*)'],
}
