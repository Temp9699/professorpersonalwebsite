import { Media } from '@/components/Media'
import type { Media as MediaDoc } from '@/payload-types'
import { cn } from '@/utilities/ui'

/** Photo in the 6px accent frame (Profile.portrait). Renders nothing without an image. */
export function Portrait({
  image,
  priority,
  className,
  sizes = '(min-width: 1024px) 232px, 40vw',
}: {
  image?: MediaDoc | number | string | null
  priority?: boolean
  className?: string
  sizes?: string
}) {
  if (!image) return null
  return (
    <div className={cn('border-[6px] border-accent', className)}>
      <Media imgClassName="block h-auto w-full" priority={priority} resource={image} size={sizes} />
    </div>
  )
}
