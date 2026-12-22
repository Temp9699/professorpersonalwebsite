import RichText from '@/components/RichText'
import type { WebsitePage } from '@/payload-types'
import { textLang } from '@/i18n/textLang'
import { EmptyState } from './EmptyState'

function hasContent(node: unknown): boolean {
  if (!node || typeof node !== 'object') return false
  const { type, text, children } = node as { type: string; text?: string; children?: unknown[] }
  return type === 'upload' || Boolean(text?.trim()) || Boolean(children?.some(hasContent))
}

export function DetailBody({ body, empty }: { body: WebsitePage['body']; empty: string }) {
  if (!body || !hasContent(body.root)) return <EmptyState message={empty} />
  return (
    <RichText
      className="richtext type-article-body mt-6 break-words"
      lang={textLang(JSON.stringify(body))}
      data={body}
      enableGutter={false}
      enableProse={false}
    />
  )
}
