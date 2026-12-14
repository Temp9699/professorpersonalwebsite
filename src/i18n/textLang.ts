import type { Locale } from './locales'

const THAI_SCRIPT = /[\u0E00-\u0E7F]/

/**
 * The language a piece of CMS text is actually written in, for the `lang` attribute (ADR-023).
 * Thai script → `th`, otherwise `en`. Covers fallback content (an English title shown in the Thai
 * view) and English headings the professor typed into the Thai field, without extra queries.
 *
 *   <h3 lang={textLang(item.title)}>{item.title}</h3>
 *   // Lexical rich text: textLang(JSON.stringify(activity.body)) — the JSON keys are ASCII.
 *
 * Empty text returns `fallback` (usually the page locale).
 */
export const textLang = (text: string | null | undefined, fallback: Locale = 'en'): Locale => {
  if (!text) return fallback
  return THAI_SCRIPT.test(text) ? 'th' : 'en'
}
