import { previewSession } from '@/utilities/previewSession'
import { getTranslations } from 'next-intl/server'

import RichText from '@/components/RichText'
import { EmptyState, MediaFigure, PageHeader } from '@/components/site'
import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { textLang } from '@/i18n/textLang'
import { hasRichText } from '@/utilities/fallbackNote'
import { websitePages } from '@/utilities/websitePages'
import { getGlobalLocalized } from '@/utilities/getGlobalLocalized'
import { getPageTexts, pageMetadata } from '@/utilities/pageMetadata'

export const generateMetadata = ({ params }: { params: LocaleParams }) =>
  pageMetadata('hopefullyhope', params)

export default async function HopefullyHopePage({ params }: { params: LocaleParams }) {
  const locale = await resolveLocale(params)
  const { isEnabled: draft } = await previewSession()
  const pages = await websitePages(locale, draft)
  const [texts, project, t] = await Promise.all([
    getPageTexts('hopefullyhope', locale, draft),
    pages ? pages.get('hopefullyhope') : getGlobalLocalized('hopefullyhope', locale, draft),
    getTranslations('EmptyState'),
  ])
  const hasBody = hasRichText(project?.body)
  const images = (project?.images ?? []).map((row) => row.image)

  return (
    <>
      <PageHeader {...texts} />
      {!hasBody && images.length === 0 ? (
        <EmptyState message={t('hopefullyhope')} />
      ) : (
        <div className="max-w-content">
          {hasBody && project?.body && (
            <div className="mt-8" lang={textLang(JSON.stringify(project.body), locale)}>
              <RichText
                className="richtext type-body"
                data={project.body}
                enableGutter={false}
                enableProse={false}
              />
            </div>
          )}
          {images.length > 0 && (
            <div className="mt-8 flex flex-col gap-8">
              {images.map((image, index) => (
                <MediaFigure
                  image={image}
                  key={typeof image === 'object' ? image.id : `${image}-${index}`}
                  sizes="(min-width: 1024px) 730px, 100vw"
                />
              ))}
            </div>
          )}
        </div>
      )}
    </>
  )
}
