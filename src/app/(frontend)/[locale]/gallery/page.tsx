import RichText from '@/components/RichText'
import { previewSession } from '@/utilities/previewSession'
import { getTranslations } from 'next-intl/server'

import { EmptyState, MediaFigure, PageHeader } from '@/components/site'
import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { websitePages } from '@/utilities/websitePages'
import { getGlobalLocalized } from '@/utilities/getGlobalLocalized'
import { getPageTexts, pageMetadata } from '@/utilities/pageMetadata'

export const generateMetadata = ({ params }: { params: LocaleParams }) =>
  pageMetadata('gallery', params)

export default async function GalleryPage({ params }: { params: LocaleParams }) {
  const locale = await resolveLocale(params)
  const { isEnabled: draft } = await previewSession()
  const pages = await websitePages(locale, draft)
  const [texts, gallery, t] = await Promise.all([
    getPageTexts('gallery', locale, draft),
    pages ? pages.get('gallery') : getGlobalLocalized('gallery', locale, draft),
    getTranslations('EmptyState'),
  ])
  const photos = (gallery?.photos ?? []).filter((row) => typeof row.image === 'object')

  return (
    <>
      <PageHeader {...texts} />
      {gallery && 'body' in gallery && gallery.body && (
        <RichText enableGutter={false} className="richtext type-body mt-8" data={gallery.body} />
      )}
      {photos.length === 0 ? (
        gallery && 'body' in gallery && gallery.body ? null : (
          <EmptyState message={t('gallery')} />
        )
      ) : (
        <ul className="mt-8 grid grid-cols-1 items-start gap-8 md:grid-cols-2 xl:grid-cols-3">
          {photos.map((row, index) => (
            <li className="min-w-0" key={row.id ?? index}>
              <MediaFigure
                image={row.image}
                sizes="(min-width: 1280px) 330px, (min-width: 768px) 45vw, 100vw"
              />
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
