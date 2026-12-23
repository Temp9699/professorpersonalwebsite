import { type DefaultTypedEditorState } from '@payloadcms/richtext-lexical'
import { RichText as ConvertRichText } from '@payloadcms/richtext-lexical/react'

import type { Media } from '@/payload-types'
import { MediaFigure } from '@/components/site/MediaFigure'
import { cn } from '@/utilities/ui'

type Props = {
  data: DefaultTypedEditorState
  enableGutter?: boolean
  enableProse?: boolean
} & React.HTMLAttributes<HTMLDivElement>

/** Renders Lexical rich text (activity body, HopefullyHope). Links are external only. */
export default function RichText(props: Props) {
  const { className, enableProse = true, enableGutter = true, ...rest } = props
  return (
    <ConvertRichText
      converters={({ defaultConverters }) => ({
        ...defaultConverters,
        upload: ({ node }) => {
          const file = node.value as Media
          if (!file || typeof file !== 'object' || !file.url) return null
          return file.mimeType === 'application/pdf' ? (
            <a href={file.url}>{file.alt || file.filename}</a>
          ) : (
            <MediaFigure image={file} sizes="(max-width:768px) 100vw, 730px" />
          )
        },
      })}
      className={cn(
        'payload-richtext',
        {
          container: enableGutter,
          'max-w-none': !enableGutter,
          'mx-auto prose md:prose-md dark:prose-invert': enableProse,
        },
        className,
      )}
      {...rest}
    />
  )
}
