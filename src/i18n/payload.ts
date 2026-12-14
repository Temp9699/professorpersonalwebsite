import type { Config } from 'payload'
import { en } from 'payload/i18n/en'
import { th } from 'payload/i18n/th'

import { defaultLocale } from './locales'

/**
 * Content localization (what the professor edits). Shared by `payload.config.ts` and the
 * integration-test fixture so tests exercise the real settings.
 */
export const localization: Config['localization'] = {
  locales: [
    { code: 'th', label: 'ไทย' },
    { code: 'en', label: 'English' },
  ],
  defaultLocale,
  fallback: true,
  // Per-locale publishing (ADR-012, ADR-019): the main admin button is "Publish in <current
  // language>"; "Publish all locales" is in the button's menu.
  defaultLocalePublishOption: 'active',
}

/** Admin UI language (what the admin panel itself is written in). */
export const i18n: Config['i18n'] = {
  supportedLanguages: { en, th },
  fallbackLanguage: 'en',
}
