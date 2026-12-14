import { useTranslations } from 'next-intl'

import { Media } from '@/components/Media'
import type { Media as MediaDoc } from '@/payload-types'
import { textLang } from '@/i18n/textLang'
import { cn } from '@/utilities/ui'

/**
 * `<figure>` for a Media item: image (real `alt` from the Media library), caption and credit.
 * Renders nothing when the upload is not populated (deleted / unpublished media).
 */
export function MediaFigure({
  image,
  sizes,
  priority,
  className,
}: {
  image: MediaDoc | number | string | null | undefined
  sizes: string
  priority?: boolean
  className?: string
}) {
  const t = useTranslations('Media')
  if (!image || typeof image !== 'object') return null
  const caption = image.caption?.trim()
  const credit = image.credit?.trim()

  return (
    <figure className={cn('min-w-0', className)}>
      <Media imgClassName="block h-auto w-full" priority={priority} resource={image} size={sizes} />
      {(caption || credit) && (
        <figcaption className="type-meta mt-2 break-words">
          {caption && <span lang={textLang(caption)}>{caption}</span>}
          {caption && credit && <br />}
          {credit && <span lang={textLang(credit)}>{t('credit', { credit })}</span>}
        </figcaption>
      )}
    </figure>
  )
}
