import { BUDDHIST_ERA_OFFSET, formatDate, formatYear, type Calendar } from '@/i18n/format'
import type { Locale } from '@/i18n/locales'
import type { Activity, Entry, Publication } from '@/payload-types'
import type { SectionItem } from '@/utilities/getSectionsWithItems'
import type { SelectedWorkItem } from '@/utilities/getSelectedWork'
import type { Media } from '@/payload-types'
export const downloadUrl = (file?: number | Media | null) =>
  file && typeof file === 'object' ? file.url : null
export function attachments(item: SectionItem) {
  return item.kind === 'publication'
    ? { href: item.doc.url || publicationHref(item.doc), file: downloadUrl(item.doc.pdf) }
    : { href: item.doc.link, file: downloadUrl(item.doc.attachment) }
}

/**
 * Pure formatters for list rows (docs/content-model.md → Rendering rules). No React, no I/O, so
 * they are unit-tested for both languages and both calendars (tests/int/itemFormat.int.spec.ts).
 */

export type FormatContext = {
  locale: Locale
  /** `site-settings.thaiCalendar` (only changes the Thai view). */
  calendar: Calendar
  /** `Common.since` bound to the UI language: `(year) => t('since', { year })`. */
  since: (year: string) => string
}

/**
 * Free-text dates ("2019–2021", "2010 and 2011") follow the Thai-calendar setting too: in the Thai
 * view with the Buddhist calendar, every standalone 4-digit year from 1900 to 2100 gets +543. Other
 * numbers (phone numbers, "20 hours", already-Buddhist years like 2562) are left alone.
 */
const YEAR_IN_TEXT = /(?<!\d)(19\d{2}|20\d{2}|2100)(?!\d)/g
export const convertYearsInText = (text: string, locale: Locale, calendar: Calendar): string =>
  locale === 'th' && calendar === 'buddhist'
    ? text.replace(YEAR_IN_TEXT, (year) => String(Number(year) + BUDDHIST_ERA_OFFSET))
    : text

/** dateText ‖ "Since {year}" (ongoing) ‖ "{start}–{end}" ‖ "{start}" ‖ "{end}". */
export const entryDateLine = (
  entry: Pick<Entry, 'dateText' | 'startYear' | 'endYear' | 'ongoing'>,
  { locale, calendar, since }: FormatContext,
): string => {
  const text = entry.dateText?.trim()
  if (text) return convertYearsInText(text, locale, calendar)
  const start = formatYear(entry.startYear, locale, calendar)
  const end = formatYear(entry.endYear, locale, calendar)
  if (entry.ongoing && start) return since(start)
  if (start && end && start !== end) return `${start}–${end}`
  return start || end
}

export const publicationDateLine = (
  publication: Pick<Publication, 'year'>,
  { locale, calendar }: FormatContext,
): string => formatYear(publication.year, locale, calendar)

export const activityDateLine = (
  activity: Pick<Activity, 'date'>,
  { locale, calendar }: FormatContext,
): string => formatDate(activity.date, locale, calendar)

/** "authors · citation" (long author lists wrap; the page must not overflow). */
export const publicationMeta = (publication: Pick<Publication, 'authors' | 'citation'>): string =>
  [publication.authors, publication.citation].filter(Boolean).join(' · ')

/** DOI wins over the plain URL. The DOI is stored bare (`10.…`) but a full link is tolerated. */
export const publicationHref = (publication: Pick<Publication, 'doi' | 'url'>): string | null => {
  const doi = publication.doi?.trim()
  if (doi) return /^https?:\/\//i.test(doi) ? doi : `https://doi.org/${doi}`
  return publication.url?.trim() || null
}

/** Anchor key for a list row. Ids are per-table, so the kind keeps entry 5 and activity 5 apart. */
export const itemAnchorKey = (kind: 'entry' | 'publication' | 'activity', id: number | string) =>
  `${kind}-${id}`

export type ItemView = {
  /** Namespaced anchor key `{kind}-{docId}` → rendered as `id="item-{kind}-{docId}"`. */
  id: string
  title: string
  dateLine: string | null
  meta: string | null
  /** Path without locale (activities) or an external URL; `null` → no arrow. */
  href: string | null
}

/** Everything `<ListItem>` needs for one row of a section page. */
export const sectionItemView = (item: SectionItem, ctx: FormatContext): ItemView => {
  switch (item.kind) {
    case 'entry':
      return {
        id: itemAnchorKey(item.kind, item.doc.id),
        title: item.doc.title ?? '',
        dateLine: entryDateLine(item.doc, ctx) || null,
        meta: item.doc.details || null,
        href: item.doc.link?.trim() || null,
      }
    case 'publication':
      return {
        id: itemAnchorKey(item.kind, item.doc.id),
        title: item.doc.title ?? '',
        dateLine: entryDateLine({ ...item.doc, startYear: item.doc.year }, ctx) || null,
        meta: publicationMeta(item.doc) || null,
        href: publicationHref(item.doc),
      }
    case 'activity':
      return {
        id: itemAnchorKey(item.kind, item.doc.id),
        title: item.doc.title ?? '',
        dateLine:
          item.doc.ongoing || item.doc.endYear || item.doc.startYear
            ? entryDateLine(
                {
                  ...item.doc,
                  startYear:
                    item.doc.startYear ??
                    (item.doc.date ? new Date(item.doc.date).getUTCFullYear() : null),
                },
                ctx,
              )
            : activityDateLine(item.doc, ctx) || null,
        meta: item.doc.summary || null,
        href: item.doc.link || null,
      }
  }
}

/** Home → Selected Work grey line: the professor's override, else "<kind> · <detail>". */
export const selectedWorkMeta = (
  item: SelectedWorkItem,
  kindLabels: Record<SelectedWorkItem['kind'], string>,
): string => {
  if (item.label) return item.label
  const detail =
    item.kind === 'publication'
      ? item.doc.citation
      : item.kind === 'entry'
        ? item.doc.details
        : item.doc.summary
  return [kindLabels[item.kind], detail].filter(Boolean).join(' · ')
}
