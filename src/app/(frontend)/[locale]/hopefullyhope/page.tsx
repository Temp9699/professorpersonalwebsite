import { draftMode } from 'next/headers'
import { getTranslations } from 'next-intl/server'

import RichText from '@/components/RichText'
import { EmptyState, MediaFigure, PageHeader } from '@/components/site'
import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { textLang } from '@/i18n/textLang'
import { fallbackBodySource, hasRichText } from '@/utilities/fallbackNote'
import { getGlobalLocalized } from '@/utilities/getGlobalLocalized'
import { getPageTexts, pageMetadata } from '@/utilities/pageMetadata'

export const generateMetadata = ({ params }: { params: LocaleParams }) =>
  pageMetadata('hopefullyhope', params)

export default async function HopefullyHopePage({ params }: { params: LocaleParams }) {
  const locale = await resolveLocale(params)
  const { isEnabled: draft } = await draftMode()
  const [texts, project, t] = await Promise.all([
    getPageTexts('hopefullyhope', locale, draft),
    getGlobalLocalized('hopefullyhope', locale, draft),
    getTranslations('EmptyState'),
  ])
  const hasBody = hasRichText(project?.body)
  const images = (project?.images ?? []).map((row) => row.image)

  return (
    <>
      <PageHeader intro={texts.intro} title={texts.title} />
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
