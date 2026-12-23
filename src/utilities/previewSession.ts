import { draftMode, headers } from 'next/headers'
import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'

// Draft cookies outlive an iframe. Require both a scoped preview URL and a current admin session.
export const previewSession = cache(async () => {
  if (!(await draftMode()).isEnabled) return { isEnabled: false }
  const requestHeaders = await headers()
  const scope = requestHeaders.get('x-editor-scope')
  if (!scope) return { isEnabled: false }
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: requestHeaders })
  return user ? { isEnabled: true, scope } : { isEnabled: false }
})

// Local API tests can exercise explicit draft reads outside of an HTTP request.
export async function previewScope(draft: boolean) {
  if (!draft || process.env.VITEST) return undefined
  return (await previewSession()).scope
}
