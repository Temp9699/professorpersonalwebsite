import { revalidatePath } from 'next/cache'
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
  PayloadRequest,
} from 'payload'

import { revalidateLocalized } from '@/i18n/revalidate'
import type { Section } from '@/payload-types'
import { pagePath, type SectionPageKey } from '@/utilities/pages'

/** Site paths (without locale) a document appears on. Called for the new AND the previous version. */
type PathsOf<T> = (doc: T, req: PayloadRequest) => string[] | Promise<string[]>

type Options = { sitemap?: boolean }

type Status = { _status?: 'draft' | 'published' | null } | null | undefined

/**
 * Only changes that can affect the public site revalidate: anything without drafts, published
 * documents, and documents that were published before (unpublish, draft over a published doc).
 * Never-published drafts are skipped — this also matters because the admin creates the first
 * draft of an autosave collection while rendering the "create" page, where `revalidatePath`
 * throws.
 */
const affectsSite = (hasDrafts: boolean, doc: Status, previousDoc?: Status) =>
  !hasDrafts || doc?._status === 'published' || previousDoc?._status === 'published'

const run = async (paths: string[], { sitemap }: Options) => {
  for (const path of new Set(paths)) revalidateLocalized(path)
  if (sitemap) revalidatePath('/sitemap.xml')
}

/**
 * `afterChange` + `afterDelete` hooks that revalidate every page a document appears on, in both
 * languages (content-model.md → "Live preview & revalidation"). Spread into `hooks`:
 *
 *   hooks: { ...revalidateCollection<Publication>(() => ['/publications', '/']) }
 *
 * Skipped when `context.disableRevalidate` is set (seed scripts, tests without Next.js) and for
 * never-published drafts (see `affectsSite`).
 */
export const revalidateCollection = <T>(pathsOf: PathsOf<T>, options: Options = {}) => {
  const afterChange: CollectionAfterChangeHook<T & { id: number | string }> = async ({
    collection,
    doc,
    previousDoc,
    req,
  }) => {
    const hasDrafts = Boolean(collection.versions?.drafts)
    if (
      req.context.disableRevalidate ||
      !affectsSite(hasDrafts, doc as Status, previousDoc as Status)
    ) {
      return doc
    }
    const paths = [...(await pathsOf(doc, req))]
    // The previous version may sit on another page (section or slug changed).
    if (previousDoc && 'id' in previousDoc) paths.push(...(await pathsOf(previousDoc, req)))
    await run(paths, options)
    return doc
  }

  const afterDelete: CollectionAfterDeleteHook<T & { id: number | string }> = async ({
    collection,
    doc,
    req,
  }) => {
    const hasDrafts = Boolean(collection.versions?.drafts)
    if (req.context.disableRevalidate || !affectsSite(hasDrafts, doc as Status)) return doc
    await run(await pathsOf(doc, req), options)
    return doc
  }

  return { afterChange: [afterChange], afterDelete: [afterDelete] }
}

/**
 * `afterChange` hook for a global. Globals shown on every page (profile, page texts, settings)
 * pass `'layout'`, which revalidates all pages under `/th` and `/en`.
 */
export const revalidateGlobal =
  (path: string, type: 'layout' | 'page' = 'page'): GlobalAfterChangeHook =>
  ({ doc, global, previousDoc, req }) => {
    const hasDrafts = Boolean(global.versions?.drafts)
    if (!req.context.disableRevalidate && affectsSite(hasDrafts, doc, previousDoc)) {
      revalidateLocalized(path, type)
    }
    return doc
  }

/** Paths for a section page: the page itself, Home (selected work) and the Creative Projects overview. */
export const sectionPagePaths = (page: SectionPageKey | null | undefined): string[] => {
  if (!page) return []
  const paths = [pagePath(page), '/']
  if (page === 'literature' || page === 'curating') paths.push(pagePath('creative-projects'))
  return paths
}

/** The page key of a `section` relationship value (populated object or ID). */
export const pageOfSection = async (
  section: number | Section | null | undefined,
  req: PayloadRequest,
): Promise<SectionPageKey | null> => {
  if (!section) return null
  if (typeof section === 'object') return section.page
  const found = await req.payload
    .findByID({ collection: 'sections', id: section, depth: 0, req, select: { page: true } })
    .catch(() => null)
  return found?.page ?? null
}
