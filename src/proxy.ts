import { NextRequest } from 'next/server'
import createMiddleware from 'next-intl/middleware'

import { routing } from './i18n/routing'

/**
 * Next.js 16 request proxy (formerly middleware, ADR-018): adds the locale prefix and redirects
 * `/` by cookie → Accept-Language → `th`.
 */
const localize = createMiddleware(routing)
export default function proxy(request: NextRequest) {
  const headers = new Headers(request.headers)
  headers.delete('x-editor-scope')
  const scope = request.nextUrl.searchParams.get('edit')
  if (scope && /^[a-z-]+(?:-\d+)?$/.test(scope)) headers.set('x-editor-scope', scope)
  return localize(new NextRequest(request.url, { headers }))
}

export const config = {
  // Skip Payload (/admin, /api), preview routes (/next), Next internals (/_next, /_vercel),
  // /media and any path with a file extension (favicon.ico, sitemap.xml, robots.txt …).
  matcher: ['/((?!(?:admin|api|next|_next|_vercel|media)(?:/|$)|.*\\..*).*)'],
}
