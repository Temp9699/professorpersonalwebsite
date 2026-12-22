import type { LivePreviewConfig, GeneratePreviewURL, PayloadRequest } from 'payload'

import { generatePreviewPath } from '@/i18n/paths'

/** Site path (without locale) that shows a document; may look up related documents via `req`. */
type PathOf = (data: Record<string, unknown>, req: PayloadRequest) => string | Promise<string>

/**
 * `admin.livePreview` + `admin.preview` for a collection or global, with the locale prefix
 * (content-model.md → "Live preview & revalidation"). Spread into `admin`:
 *
 *   admin: { ...localizedPreview(() => '/publications'), useAsTitle: 'title' }
 *
 * Payload passes the locale as `{ code }` to live preview and as a string to preview.
 */
export const localizedPreview = (
  pathOf: PathOf,
  source?: string,
): { livePreview: LivePreviewConfig; preview: GeneratePreviewURL } => ({
  livePreview: {
    openByDefault: true,
    url: async ({ data, locale, req, collectionConfig, globalConfig }) => {
      const target = generatePreviewPath({ locale: locale.code, path: await pathOf(data, req) })
      const scope = source || globalConfig?.slug || collectionConfig?.slug
      return scope
        ? target + '&record=' + scope + (collectionConfig && data.id ? '-' + data.id : '')
        : target
    },
  },
  preview: async (doc, { locale, req }) =>
    generatePreviewPath({ locale, path: await pathOf(doc, req) }) +
    (source ? '&record=' + source + (doc.id ? '-' + doc.id : '') : ''),
})
