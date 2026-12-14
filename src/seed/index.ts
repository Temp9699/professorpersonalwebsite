/**
 * Idempotent seed of the real CV content (T-006, ADR-017). `npm run seed` (see `scripts/seed.ts`)
 * and the integration test both call `seed()`.
 *
 * - Documents are matched by stable keys (section: page + English title; entry/publication/
 *   activity: title in its source language [+ section]), so a re-run updates instead of duplicating.
 * - Every write passes `locale` and `context.disableRevalidate` (no Next.js request here).
 * - Each document is written in its source language first (a required localized title must exist
 *   in the locale being written), then the other language; both are published. Works that exist
 *   in one language only (publications, Thai-only titles) are written in that locale and fall back
 *   in the other (ADR-016); see `upsert` for the one exception.
 * - Private details (emails, portrait, admin login) come from the gitignored
 *   `content-import/private.json`; placeholders are used when it is missing.
 */
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import type { CollectionSlug, GlobalSlug, Payload, Where } from 'payload'

import { pageTextsField, textPageKeys } from '@/utilities/pages'

import {
  activities,
  entries,
  profile,
  pageTexts,
  publications,
  sectionKey,
  sections,
  selectedWork,
  siteSettings,
  type Bi,
} from './content'

type Loc = 'en' | 'th'
const other = (l: Loc): Loc => (l === 'en' ? 'th' : 'en')
const context = { disableRevalidate: true }
const legacySectionTitles: Record<string, string> = {
  'awards:Awarded Literature': 'Literature',
}

type PrivateContact = { label: Required<Bi>; value: string; url?: string }
export type PrivateData = {
  portrait?: string
  footerEmail?: string
  contacts?: PrivateContact[]
  admin?: { email?: string; password?: string; name?: string }
}

export type SeedOptions = {
  /** Delete the seeded collections' documents first (never users). */
  reset?: boolean
  /** Path of private.json; `false` = do not read it (tests). Default `content-import/private.json`. */
  privateFile?: string | false
  log?: (message: string) => void
}

export type SeedResult = Record<string, number>

const PLACEHOLDER_PORTRAIT = 'portrait-placeholder.png'

const loadPrivate = (file: string | false | undefined, log: (m: string) => void) => {
  if (file === false) return null
  const target = path.resolve(file ?? 'content-import/private.json')
  if (!fs.existsSync(target)) {
    log(
      `Note: ${path.relative(process.cwd(), target)} not found. Using placeholder portrait and emails; ` +
        'no admin user is created unless SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD are set (ADR-017).',
    )
    return null
  }
  return JSON.parse(fs.readFileSync(target, 'utf8')) as PrivateData
}

/** A Lexical document with one paragraph per string. */
const lexicalBody = (paragraphs: string[]) => ({
  root: {
    type: 'root',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    children: paragraphs.map((text) => ({
      type: 'paragraph',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      textFormat: 0,
      textStyle: '',
      children: [
        { type: 'text', detail: 0, format: 0, mode: 'normal', style: '', text, version: 1 },
      ],
    })),
  },
})

const iso = (day: string) => `${day}T12:00:00.000Z`

type Fields = Record<string, unknown>

/**
 * Create or update one document in two languages. `matchLocale` is the language of the stable key
 * (the title) and is written first; the other language is written only when it has content.
 */
const upsert = async (
  payload: Payload,
  collection: CollectionSlug,
  args: {
    where: Where
    matchLocale: Loc
    shared?: Fields
    localized: Partial<Record<Loc, Fields>>
    drafts: boolean
  },
): Promise<{ id: number; created: boolean }> => {
  const { where, matchLocale, shared = {}, localized, drafts } = args
  const status = drafts ? { _status: 'published' } : {}

  const found = await payload.find({
    collection,
    where,
    locale: matchLocale,
    fallbackLocale: false,
    limit: 1,
    depth: 0,
    pagination: false,
  })
  const data = { ...shared, ...localized[matchLocale], ...status } as never
  const existing = found.docs[0] as { id: number } | undefined
  const doc = existing
    ? await payload.update({ collection, id: existing.id, locale: matchLocale, data, context })
    : await payload.create({ collection, locale: matchLocale, data, context })

  const second = other(matchLocale)
  if (localized[second]) {
    // A required localized `title` must exist in the locale being written, so a work whose title
    // exists in one language only also gets that title in the other language (it is what the
    // fallback would show anyway) whenever other-language text such as `details` is stored.
    const title = localized[matchLocale]?.title
    const fields = { ...(title !== undefined ? { title } : {}), ...localized[second] }
    await payload.update({
      collection,
      id: doc.id,
      locale: second,
      data: { ...fields, ...status } as never,
      context,
    })
  }
  return { id: doc.id as number, created: !existing }
}

const bi = (value: Bi | undefined, key: string): Partial<Record<Loc, Fields>> => ({
  en: value?.en !== undefined ? { [key]: value.en } : undefined,
  th: value?.th !== undefined ? { [key]: value.th } : undefined,
})

/** Merge several `bi()` results into one `{ en: {...}, th: {...} }`. */
const merge = (...parts: Partial<Record<Loc, Fields>>[]): Partial<Record<Loc, Fields>> => {
  const out: Partial<Record<Loc, Fields>> = {}
  for (const part of parts) {
    for (const l of ['en', 'th'] as const) {
      if (part[l]) out[l] = { ...out[l], ...part[l] }
    }
  }
  return out
}

const seedPortrait = async (
  payload: Payload,
  priv: PrivateData | null,
  log: (m: string) => void,
) => {
  let filePath: string | null = null
  if (priv?.portrait) {
    const resolved = path.resolve(priv.portrait)
    if (fs.existsSync(resolved)) filePath = resolved
    else log(`Note: portrait file ${priv.portrait} not found, using a placeholder image.`)
  }
  const filename = filePath ? path.basename(filePath) : PLACEHOLDER_PORTRAIT

  // Reuse the portrait the Profile already points at (a same-named file on disk would otherwise
  // get a numbered file name and make every re-run create another copy); else match the file name.
  const profileNow = await payload.findGlobal({ slug: 'profile', depth: 0, draft: true })
  const current = typeof profileNow.portrait === 'number' ? profileNow.portrait : undefined
  const found = await payload.find({
    collection: 'media',
    where: current ? { id: { equals: current } } : { filename: { equals: filename } },
    limit: 1,
    depth: 0,
    locale: 'th',
    fallbackLocale: false,
  })
  let id = found.docs[0]?.id
  if (id === undefined) {
    const file = filePath
      ? undefined
      : await sharp({
          create: { width: 600, height: 800, channels: 3, background: { r: 200, g: 214, b: 224 } },
        })
          .png()
          .toBuffer()
    const created = await payload.create({
      collection: 'media',
      locale: 'th',
      data: { alt: profile.portraitAlt.th },
      ...(filePath
        ? { filePath }
        : {
            file: {
              data: file!,
              mimetype: 'image/png',
              name: PLACEHOLDER_PORTRAIT,
              size: file!.length,
            },
          }),
      context,
    })
    id = created.id
  } else {
    await payload.update({
      collection: 'media',
      id,
      locale: 'th',
      data: { alt: profile.portraitAlt.th },
      context,
    })
  }
  await payload.update({
    collection: 'media',
    id,
    locale: 'en',
    data: { alt: profile.portraitAlt.en },
    context,
  })
  return { id, filename }
}

const writeGlobal = (payload: Payload, slug: GlobalSlug, locale: Loc, data: Fields) =>
  payload.updateGlobal({ slug, locale, data: data as never, context })

export const seed = async (payload: Payload, options: SeedOptions = {}): Promise<SeedResult> => {
  const log = options.log ?? ((m: string) => console.log(m))
  const priv = loadPrivate(options.privateFile, log)

  /* -------------------------------------------------------------- reset */
  if (options.reset) {
    log('Reset: deleting seeded documents (users are kept)…')
    for (const collection of ['activities', 'entries', 'publications', 'sections'] as const) {
      await payload.delete({ collection, where: { id: { greater_than: 0 } }, context })
    }
    await payload.delete({
      collection: 'media',
      where: {
        or: [
          { filename: { like: path.parse(PLACEHOLDER_PORTRAIT).name } },
          ...(priv?.portrait ? [{ filename: { like: path.parse(priv.portrait).name } }] : []),
        ],
      },
      // The reset replaces the portrait on purpose: skip the "file is in use" guard (ADR-025).
      context: { ...context, skipMediaInUseCheck: true },
    })
  }

  /* -------------------------------------------------------- admin user */
  const adminEmail = priv?.admin?.email ?? process.env.SEED_ADMIN_EMAIL
  const adminPassword = priv?.admin?.password ?? process.env.SEED_ADMIN_PASSWORD
  if (adminEmail && adminPassword) {
    const users = await payload.find({
      collection: 'users',
      where: { email: { equals: adminEmail } },
      limit: 1,
      depth: 0,
    })
    if (users.docs.length === 0) {
      await payload.create({
        collection: 'users',
        data: {
          email: adminEmail,
          password: adminPassword,
          name: priv?.admin?.name ?? process.env.SEED_ADMIN_NAME ?? 'Administrator',
        },
        context,
      })
      log('Admin user created.')
    } else {
      log('Admin user already exists (left unchanged).')
    }
  } else {
    log(
      'No admin user created: put "admin" in content-import/private.json or set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD, ' +
        'or create the first user at /admin.',
    )
  }

  /* ----------------------------------------------------------- sections */
  const sectionIds = new Map<string, number>()
  for (const s of sections) {
    const key = sectionKey(s.page, s.title)
    const legacyTitle = legacySectionTitles[key]
    if (legacyTitle) {
      const old = await payload.find({
        collection: 'sections',
        where: {
          and: [{ page: { equals: s.page } }, { title: { equals: legacyTitle } }],
        },
        locale: 'en',
        fallbackLocale: false,
        limit: 1,
        depth: 0,
        pagination: false,
      })
      const oldSection = old.docs[0]
      if (oldSection) {
        await payload.update({
          collection: 'sections',
          id: oldSection.id,
          locale: 'en',
          data: { title: s.title },
          context,
        })
        await payload.update({
          collection: 'sections',
          id: oldSection.id,
          locale: 'th',
          data: { title: s.title },
          context,
        })
      }
    }
    const { id } = await upsert(payload, 'sections', {
      where: { and: [{ page: { equals: s.page } }, { title: { equals: s.title } }] },
      matchLocale: 'en',
      shared: { page: s.page, sortOrder: s.sortOrder },
      // Headings are English in both languages (handoff note / ADR-016), stored explicitly.
      localized: { en: { title: s.title }, th: { title: s.title } },
      drafts: false,
    })
    sectionIds.set(key, id)
  }
  const sectionId = (key: string) => {
    const id = sectionIds.get(key)
    if (id === undefined) throw new Error(`Seed: unknown section "${key}"`)
    return id
  }

  /* ------------------------------------------------------------ entries */
  const entryIds = new Map<string, number>()
  for (const e of entries) {
    const matchLocale: Loc = e.title.en ? 'en' : 'th'
    const section = sectionId(e.section)
    const { id } = await upsert(payload, 'entries', {
      where: {
        and: [{ section: { equals: section } }, { title: { equals: e.title[matchLocale] } }],
      },
      matchLocale,
      shared: {
        section,
        startYear: e.startYear ?? null,
        endYear: e.endYear ?? null,
        ongoing: e.ongoing ?? false,
        sortOrder: e.sortOrder ?? null,
      },
      localized: merge(bi(e.title, 'title'), bi(e.details, 'details'), bi(e.dateText, 'dateText')),
      drafts: true,
    })
    entryIds.set(`${e.section}|${e.title[matchLocale]}`, id)
  }

  /* ------------------------------------------------------- publications */
  const publicationIds = new Map<string, number>()
  for (const p of publications) {
    const matchLocale: Loc = p.title.en ? 'en' : 'th'
    const { id } = await upsert(payload, 'publications', {
      where: { title: { equals: p.title[matchLocale] } },
      matchLocale,
      shared: {
        section: sectionId(sectionKey('publications', p.section)),
        year: p.year,
        language: p.language,
        indexing: p.indexing ?? null,
        sortOrder: p.sortOrder ?? null,
      },
      localized: merge(bi(p.title, 'title'), bi(p.authors, 'authors'), bi(p.citation, 'citation')),
      drafts: true,
    })
    publicationIds.set(p.title[matchLocale]!, id)
  }

  /* --------------------------------------------------------- activities */
  const lectures = sectionId(sectionKey('consultancy', 'Lectures & Workshops'))
  for (const a of activities) {
    const matchLocale: Loc = a.title.en ? 'en' : 'th'
    await upsert(payload, 'activities', {
      where: { slug: { equals: a.slug } },
      matchLocale,
      shared: {
        slug: a.slug,
        date: iso(a.date),
        // Home → Recent Activity sorts by this; the three Figma activities are the newest.
        publishedAt: iso(a.date),
        section: lectures,
      },
      localized: merge(bi(a.title, 'title'), bi(a.summary, 'summary'), bi(a.subtitle, 'subtitle'), {
        en: { body: lexicalBody(a.body.en) },
        th: { body: lexicalBody(a.body.th) },
      }),
      drafts: true,
    })
  }

  /* ------------------------------------------------------------ profile */
  const portrait = await seedPortrait(payload, priv, log)
  const contacts: PrivateContact[] =
    priv?.contacts && priv.contacts.length > 0
      ? priv.contacts
      : profile.placeholderContacts.map((c) => ({ ...c }))
  const footerEmail = priv?.footerEmail ?? profile.placeholderFooterEmail

  const profileTh = (await writeGlobal(payload, 'profile', 'th', {
    name: profile.name.th,
    honorific: profile.honorific.th,
    affiliation: profile.affiliation.th,
    tagline: profile.tagline.th,
    roleLine: profile.roleLine.th,
    portrait: portrait.id,
    footerEmail,
    biography: profile.biography.map((b) => ({ heading: b.heading.th, text: b.text.th })),
    contacts: contacts.map((c) => ({ label: c.label.th, value: c.value, url: c.url })),
    _status: 'published',
  })) as { biography?: { id?: string }[]; contacts?: { id?: string }[] }
  // The arrays are shared between languages; reuse the row IDs so the English text joins the same rows.
  await writeGlobal(payload, 'profile', 'en', {
    name: profile.name.en,
    honorific: profile.honorific.en,
    affiliation: profile.affiliation.en,
    tagline: profile.tagline.en,
    roleLine: profile.roleLine.en,
    biography: profile.biography.map((b, i) => ({
      id: profileTh.biography?.[i]?.id,
      heading: b.heading.en,
      text: b.text.en,
    })),
    contacts: contacts.map((c, i) => ({
      id: profileTh.contacts?.[i]?.id,
      label: c.label.en,
      value: c.value,
      url: c.url,
    })),
    _status: 'published',
  })

  /* --------------------------------------------------------- page texts */
  for (const l of ['th', 'en'] as const) {
    const data: Fields = {}
    for (const key of textPageKeys) {
      const t = pageTexts[key]
      data[pageTextsField(key)] = {
        title: t.title,
        ...(t.intro?.[l] ? { intro: t.intro[l] } : {}),
        showInMenu: true,
      }
    }
    await writeGlobal(payload, 'page-texts', l, { ...data, _status: 'published' })
  }

  /* ------------------------------------------------------ site settings */
  for (const l of ['th', 'en'] as const) {
    await writeGlobal(payload, 'site-settings', l, {
      siteTitle: siteSettings.siteTitle[l],
      siteDescription: siteSettings.siteDescription[l],
      thaiCalendar: 'gregorian',
    })
  }

  /* ---------------------------------------------------------- home page */
  const resolved = selectedWork.map((w) => {
    const id =
      w.kind === 'publication'
        ? publicationIds.get(w.title)
        : entryIds.get(`${w.section}|${w.title}`)
    if (id === undefined) throw new Error(`Seed: selected work "${w.title}" not found`)
    return {
      item: { relationTo: w.kind === 'publication' ? 'publications' : 'entries', value: id },
      label: w.label,
    }
  })
  const homeTh = (await writeGlobal(payload, 'home-page', 'th', {
    selectedWork: resolved.map((r) => ({ item: r.item, label: r.label.th })),
    recentActivityCount: 3,
    _status: 'published',
  })) as { selectedWork?: { id?: string }[] }
  await writeGlobal(payload, 'home-page', 'en', {
    selectedWork: resolved.map((r, i) => ({
      id: homeTh.selectedWork?.[i]?.id,
      item: r.item,
      label: r.label.en,
    })),
    recentActivityCount: 3,
    _status: 'published',
  })

  /* --------------------------------------- gallery & HopefullyHope (empty) */
  for (const slug of ['gallery', 'hopefullyhope'] as const) {
    for (const l of ['th', 'en'] as const) {
      await writeGlobal(payload, slug, l, { _status: 'published' })
    }
  }

  /* ------------------------------------------------------------- counts */
  const result: SeedResult = {}
  for (const collection of [
    'sections',
    'entries',
    'publications',
    'activities',
    'media',
    'users',
  ] as const) {
    result[collection] = (await payload.count({ collection })).totalDocs
  }
  log(
    'Seed done: ' +
      Object.entries(result)
        .map(([k, v]) => `${k} ${v}`)
        .join(', '),
  )
  return result
}
