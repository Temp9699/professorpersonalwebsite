import { otherLocale, type Locale } from '@/i18n/locales'

type LexicalNode = { type?: string; text?: string; children?: LexicalNode[] }

/** Node types that are content even without text. */
const CONTENT_NODES = new Set(['upload', 'block', 'horizontalrule', 'relationship'])

const hasContent = (node: LexicalNode | null | undefined): boolean => {
  if (!node) return false
  if (typeof node.text === 'string' && node.text.trim() !== '') return true
  if (node.type && CONTENT_NODES.has(node.type)) return true
  return (node.children ?? []).some(hasContent)
}

/** `true` when a Lexical value holds any text or embedded content (empty paragraphs do not count). */
export const hasRichText = (value: unknown): boolean =>
  hasContent((value as { root?: LexicalNode } | null | undefined)?.root)

/**
 * The language the body shown on the activity page is written in, when that is NOT the page
 * language (ADR-016) — i.e. the language to name in the "Available in … only" note. `null` when
 * the body is in the page language or there is no body.
 *
 *   fallbackBodySource('en', ownBodyInEnglish, shownBody) // → 'th' when only Thai exists
 */
export const fallbackBodySource = (
  locale: Locale,
  ownBody: unknown,
  shownBody: unknown,
): Locale | null => {
  if (!hasRichText(shownBody) || hasRichText(ownBody)) return null
  return otherLocale(locale)
}
