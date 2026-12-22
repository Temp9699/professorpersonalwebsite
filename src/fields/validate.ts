import type {
  CollectionSlug,
  FieldHook,
  NumberFieldSingleValidation,
  PayloadRequest,
  TextFieldSingleValidation,
} from 'payload'
import { number, text } from 'payload/shared'

/**
 * Field validators with bilingual messages. Each runs Payload's default check first (required,
 * min/max, length) — a custom `validate` replaces the default, so never skip that step.
 */

/** Pick the message in the admin language of the person editing. */
const say = (req: PayloadRequest, en: string, th: string) => (req.i18n?.language === 'th' ? th : en)

/** Highest allowed year: this year + `ahead` (evaluated when the server starts). */
export const maxYear = (ahead: number) => new Date().getFullYear() + ahead

/** Earliest year accepted anywhere on the site. */
export const MIN_YEAR = 1950

/** End year: normal number checks, then not before the sibling `startYear`. */
export const validateEndYear: NumberFieldSingleValidation = (value, args) => {
  const base = number(value, args)
  if (base !== true) return base
  const start = (args.siblingData as { startYear?: number | null } | undefined)?.startYear
  if (typeof value === 'number' && typeof start === 'number' && value < start) {
    return say(
      args.req,
      'The end year is earlier than the start year. Please check both years — the end year should be the same as or later than the start year.',
      'ปีที่สิ้นสุดอยู่ก่อนปีที่เริ่มต้น กรุณาตรวจสอบปีทั้งสองช่อง ปีที่สิ้นสุดต้องเป็นปีเดียวกับหรือหลังปีที่เริ่มต้น',
    )
  }
  return true
}

export const DOI_PATTERN = /^10\.\d{4,9}\/\S+$/

/** DOI such as `10.1007/s43621-026-01421-9` (validated after `normalizeDoi`). */
export const validateDoi: TextFieldSingleValidation = (value, args) => {
  const base = text(value, args)
  if (base !== true || !value) return base
  return DOI_PATTERN.test(value)
    ? true
    : say(
        args.req,
        'This does not look like a DOI. It should start with "10." — for example 10.1007/s43621-026-01421-9.',
        'รูปแบบ DOI ไม่ถูกต้อง ต้องขึ้นต้นด้วย "10." เช่น 10.1007/s43621-026-01421-9',
      )
}

/** Accepts a pasted DOI link (`https://doi.org/10.…`, `doi: 10.…`) and keeps only `10.…`. */
export const normalizeDoi: FieldHook = ({ value }) =>
  typeof value === 'string'
    ? value
        .trim()
        .replace(/^(https?:\/\/(dx\.)?doi\.org\/|doi:\s*)/i, '')
        .trim() || null
    : value

const hasProtocol = (value: string, protocols: string[]) => {
  try {
    return protocols.includes(new URL(value).protocol)
  } catch {
    return false
  }
}

/** A web address starting with http:// or https://. */
export const validateUrl: TextFieldSingleValidation = (value, args) => {
  const base = text(value, args)
  if (base !== true || !value) return base
  return hasProtocol(value, ['http:', 'https:'])
    ? true
    : say(
        args.req,
        'Enter a full web address starting with https:// (copy it from the browser address bar).',
        'กรุณาใส่ที่อยู่เว็บแบบเต็ม ขึ้นต้นด้วย https:// (คัดลอกจากแถบที่อยู่ของเบราว์เซอร์)',
      )
}

/** A contact link: https://…, mailto:… or tel:…. */
export const validateContactUrl: TextFieldSingleValidation = (value, args) => {
  const base = text(value, args)
  if (base !== true || !value) return base
  return hasProtocol(value, ['http:', 'https:', 'mailto:', 'tel:'])
    ? true
    : say(
        args.req,
        'Start the link with https://, mailto: (email) or tel: (phone).',
        'ลิงก์ต้องขึ้นต้นด้วย https:// หรือ mailto: (อีเมล) หรือ tel: (โทรศัพท์)',
      )
}

const hasText = (value: unknown): boolean => typeof value === 'string' && value.trim() !== ''

/**
 * A localized text field that must exist in at least ONE language (ADR-025). A plain
 * `required: true` on a localized field also blocks saving in a language where it is empty, so an
 * English-only item could not be published from the Thai tab. Order: the incoming value, then the
 * other language already stored on the document. The field stays `localized`.
 */
export const validateInAnyLocale =
  (
    collection: CollectionSlug,
    field: string,
    what: { en: string; th: string },
  ): TextFieldSingleValidation =>
  async (value, args) => {
    const base = text(value, args)
    if (base !== true) return base
    if (hasText(value)) return true
    const { id, req } = args
    if (id !== undefined && id !== null && req?.payload) {
      try {
        const stored = (await req.payload.findByID({
          collection,
          id,
          locale: 'all',
          depth: 0,
          draft: true,trash:true,
          req,
        })) as unknown as Record<string, unknown>
        const all = stored?.[field]
        if (all && typeof all === 'object' && Object.values(all).some(hasText)) return true
      } catch {
        // Not found (e.g. being created): fall through to the message below.
      }
    }
    return say(
      args.req,
      `Please enter ${what.en} in Thai or English (one language is enough).`,
      `กรุณากรอก${what.th}เป็นภาษาไทยหรือภาษาอังกฤษ (อย่างใดอย่างหนึ่งก็เพียงพอ)`,
    )
  }

export const validateTitleInAnyLocale = (collection: CollectionSlug) =>
  validateInAnyLocale(collection, 'title', { en: 'a title', th: 'ชื่อ' })
