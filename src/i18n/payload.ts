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
  // Plainer wording for the publish buttons (T-031): Payload's own Thai calls a language a
  // "สถานที่" (place) and the English "locales" is jargon. {{locale}} is the language name.
  translations: {
    en: {
      general: { allLocales: 'Both languages' },
      version: {
        publishIn: 'Publish {{locale}} version only',
        publishAllLocales: 'Publish both languages',
        unpublishIn: 'Unpublish {{locale}} version only',
        aboutToUnpublishIn:
          'You are about to unpublish the {{locale}} version only. The other language stays as it is. Are you sure?',
      },
    },
    th: {
      general: { allLocales: 'ทั้งสองภาษา', locale: 'ภาษา' },
      localization: {
        copyToLocale: 'คัดลอกไปยังภาษา',
        localeToPublish: 'เผยแพร่ในภาษา',
        selectedLocales: 'ภาษาที่เลือก',
        selectLocaleToCopy: 'เลือกภาษาที่จะคัดลอกไป',
        cannotCopySameLocale: 'ไม่สามารถคัดลอกไปยังภาษาเดียวกันได้',
      },
      version: {
        publishIn: 'เผยแพร่เฉพาะฉบับ {{locale}}',
        publishAllLocales: 'เผยแพร่ทั้งสองภาษา',
        unpublishIn: 'ยกเลิกการเผยแพร่เฉพาะฉบับ {{locale}}',
        aboutToUnpublishIn:
          'คุณกำลังจะยกเลิกการเผยแพร่เฉพาะฉบับ {{locale}} ภาษาอื่นจะไม่เปลี่ยนแปลง คุณแน่ใจไหม?',
      },
    },
  },
}
