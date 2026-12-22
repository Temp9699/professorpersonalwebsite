/**
 * Stable page keys of the site (docs/content-model.md → "Page keys"). Framework-free: used by
 * Payload config (section select, preview URLs, revalidation) and by the frontend.
 */

/** Pages whose content is a list of `sections` (and the items inside them). */
export const sectionPageKeys = [
  'education',
  'experience',
  'research',
  'consultancy',
  'publications',
  'literature',
  'curating',
  'awards',
] as const

export type SectionPageKey = (typeof sectionPageKeys)[number]

export type CreativePageKey = 'literature' | 'curating'

/** Every page that has a Page Texts entry (title + intro). */
export const textPageKeys = [
  'about',
  'education',
  'experience',
  'research',
  'consultancy',
  'publications',
  'creative-projects',
  'literature',
  'curating',
  'awards',
  'gallery',
  'hopefullyhope',
] as const

export type TextPageKey = (typeof textPageKeys)[number]

export type PageKey = 'home' | TextPageKey

/** Site path (without locale) of a page. Prefix with the locale via `Link` / `localizePath`. */
export const pagePath = (key: PageKey): string => {
  switch (key) {
    case 'home':
      return '/'
    case 'literature':
    case 'curating':
      return `/creative-projects/${key}`
    default:
      return `/${key}`
  }
}

/** Path of an activity detail page (its sidebar highlights `consultancy`). */
export const activityPath = (slug: string) => `/activities/${slug}`

/** Path of a Research & Projects detail page. */
export const researchProjectPath = (id: number | string) => `/research/projects/${id}`

/** Path of an Academic Publication detail page. */
export const publicationPath = (id: number | string) => `/publications/${id}`

/** Path of a Literature or Curating detail page. */
export const creativeProjectEntryPath = (page: CreativePageKey, id: number | string) =>
  `/creative-projects/${page}/${id}`

/** Selected Projects section sort order (stable seed convention). */
export const researchProjectSectionSortOrder = 20

/** Sections on these pages hold entries (all section pages except publications). */
export const entryPageKeys = sectionPageKeys.filter((key) => key !== 'publications')

/** Admin labels for the page keys (the admin UI is bilingual; the site navigation is English). */
export const pageLabels: Record<TextPageKey, { en: string; th: string }> = {
  about: { en: 'About Me', th: 'เกี่ยวกับฉัน' },
  education: { en: 'Education', th: 'การศึกษา' },
  experience: { en: 'Academic Experience', th: 'ประสบการณ์ทางวิชาการ' },
  research: { en: 'Research & Projects', th: 'งานวิจัยและโครงการ' },
  consultancy: { en: 'Consultancy & Public Lectures', th: 'งานที่ปรึกษาและการบรรยาย' },
  publications: { en: 'Academic Publications', th: 'ผลงานตีพิมพ์ทางวิชาการ' },
  'creative-projects': { en: 'Creative Projects', th: 'งานสร้างสรรค์' },
  literature: { en: 'Literature', th: 'วรรณกรรม' },
  curating: { en: 'Curating', th: 'งานภัณฑารักษ์' },
  awards: { en: 'Awards & Honors', th: 'รางวัลและเกียรติยศ' },
  gallery: { en: 'Gallery', th: 'แกลเลอรี' },
  hopefullyhope: { en: 'HopefullyHope Project', th: 'โครงการ HopefullyHope' },
}

/** Field name of a page inside the Page Texts global (`creative-projects` → `creativeProjects`). */
export const pageTextsField = (key: TextPageKey) =>
  key.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase()) as PageTextsFieldName

type CamelCase<S extends string> = S extends `${infer A}-${infer B}`
  ? `${A}${Capitalize<CamelCase<B>>}`
  : S
export type PageTextsFieldName = CamelCase<TextPageKey>

export function entryDetailPath(
  section: { page: SectionPageKey; sortOrder?: number | null },
  id: number | string,
) {
  if (section.page === 'research' && section.sortOrder === researchProjectSectionSortOrder)
    return researchProjectPath(id)
  if (section.page === 'literature' || section.page === 'curating')
    return creativeProjectEntryPath(section.page, id)
  return null
}
