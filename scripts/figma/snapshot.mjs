#!/usr/bin/env node
/**
 * One-time Figma snapshot for a free (Starter) Figma plan — see ADR-013 / task T-029.
 *
 * The Starter plan allows only ~6–20 REST calls per month, so this script makes at most TWO:
 *   1. GET /v1/files/:key   → design/figma/file.json   (skipped if the file already exists)
 *   2. GET /v1/images/:key  → PNG URLs for every top-level frame (cached in images.cache.json)
 * PNG downloads come from Figma's CDN and do not count against the limit.
 * On HTTP 429 it stops immediately instead of retrying.
 *
 * Usage (PowerShell):  $env:FIGMA_TOKEN="figd_..."; node scripts/figma/snapshot.mjs
 * Options: --refresh   re-download file.json and images (uses 2 calls again)
 *          --no-images only fetch file.json (1 call)
 * Env:     FIGMA_TOKEN (required, never commit it), FIGMA_FILE_KEY (optional)
 */
import fs from 'node:fs'
import path from 'node:path'

const FILE_KEY = process.env.FIGMA_FILE_KEY || 'oiyfDC3f6bRzg5bX1EeZRi'
const TOKEN = process.env.FIGMA_TOKEN
const OUT = path.resolve('design/figma')
const FRAMES_DIR = path.join(OUT, 'frames')
const args = new Set(process.argv.slice(2))
const refresh = args.has('--refresh')
const withImages = !args.has('--no-images')

const FRAME_TYPES = new Set(['FRAME', 'COMPONENT', 'COMPONENT_SET'])

async function figma(endpoint) {
  if (!TOKEN) {
    console.error('FIGMA_TOKEN is not set. Create a personal access token in Figma (Settings → Security →')
    console.error('Personal access tokens, scope "File content: read-only") and set it in this shell only.')
    process.exit(1)
  }
  const res = await fetch(`https://api.figma.com/v1/${endpoint}`, {
    headers: { 'X-Figma-Token': TOKEN },
  })
  if (res.status === 429) {
    console.error(`Rate limited by Figma (429). Retry-After: ${res.headers.get('retry-after')}s.`)
    console.error(`Plan tier: ${res.headers.get('x-figma-plan-tier')}, limit type: ${res.headers.get('x-figma-rate-limit-type')}`)
    console.error('Not retrying, to protect the monthly budget. Use the manual PNG export fallback (T-029).')
    process.exit(2)
  }
  if (!res.ok) {
    console.error(`Figma API error ${res.status}: ${await res.text()}`)
    process.exit(3)
  }
  return res.json()
}

const slug = (s) =>
  s
    .normalize('NFKD')
    .replace(/[^\w-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase()

const nodeLink = (id) => `https://www.figma.com/design/${FILE_KEY}/?node-id=${id.replace(':', '-')}`

/** Top-level frames per page; frames inside a SECTION count as top-level too. */
function collectFrames(doc) {
  const pages = []
  for (const page of doc.children ?? []) {
    const frames = []
    const visit = (node, section) => {
      if (FRAME_TYPES.has(node.type)) frames.push({ node, section })
      else if (node.type === 'SECTION') for (const child of node.children ?? []) visit(child, node.name)
    }
    for (const child of page.children ?? []) visit(child, null)
    pages.push({ page, frames })
  }
  return pages
}

const toHex = ({ r, g, b }, a = 1) => {
  const h = (v) => Math.round(v * 255).toString(16).padStart(2, '0')
  return `#${h(r)}${h(g)}${h(b)}${a < 1 ? h(a) : ''}`
}

/** Count solid colors and text styles across the whole file (raw material for design-tokens.md). */
function summarizeTokens(file) {
  const colors = new Map()
  const texts = new Map()
  const styleNames = file.styles ?? {}
  const walk = (node) => {
    if (node.visible === false) return
    for (const fill of node.fills ?? []) {
      if (fill.type !== 'SOLID' || fill.visible === false) continue
      const hex = toHex(fill.color, (fill.opacity ?? 1) * (fill.color.a ?? 1))
      const named = node.styles?.fill ? styleNames[node.styles.fill]?.name : undefined
      const entry = colors.get(hex) ?? { count: 0, names: new Set() }
      entry.count++
      if (named) entry.names.add(named)
      colors.set(hex, entry)
    }
    if (node.type === 'TEXT' && node.style) {
      const s = node.style
      const lh = s.lineHeightPx ? `${Math.round(s.lineHeightPx * 10) / 10}px` : 'auto'
      const key = `${s.fontFamily} | ${s.fontWeight} | ${s.fontSize}px | lh ${lh} | ls ${s.letterSpacing ?? 0}`
      const named = node.styles?.text ? styleNames[node.styles.text]?.name : undefined
      const entry = texts.get(key) ?? { count: 0, names: new Set(), sample: '' }
      entry.count++
      if (named) entry.names.add(named)
      if (!entry.sample && node.characters) entry.sample = node.characters.slice(0, 40).replace(/\s+/g, ' ')
      texts.set(key, entry)
    }
    for (const child of node.children ?? []) walk(child)
  }
  walk(file.document)
  const rows = (map) => [...map.entries()].sort((a, b) => b[1].count - a[1].count)
  let md = '# Figma token summary (generated — raw material for docs/design-tokens.md)\n\n'
  md += '## Solid colors\n| Color | Uses | Style names |\n|---|---|---|\n'
  for (const [hex, e] of rows(colors)) md += `| \`${hex}\` | ${e.count} | ${[...e.names].join(', ')} |\n`
  md += '\n## Text styles\n| Family · weight · size · line-height · letter-spacing | Uses | Style names | Sample |\n|---|---|---|---|\n'
  for (const [key, e] of rows(texts))
    md += `| ${key.replace(/\|/g, '·')} | ${e.count} | ${[...e.names].join(', ')} | ${e.sample.replace(/\|/g, '/')} |\n`
  return md
}

async function main() {
  fs.mkdirSync(FRAMES_DIR, { recursive: true })
  const filePath = path.join(OUT, 'file.json')

  let file
  if (fs.existsSync(filePath) && !refresh) {
    console.log('Using cached design/figma/file.json (no API call). Pass --refresh to re-download.')
    file = JSON.parse(fs.readFileSync(filePath, 'utf8'))
  } else {
    console.log('API call 1/2: GET file …')
    file = await figma(`files/${FILE_KEY}`)
    fs.writeFileSync(filePath, JSON.stringify(file))
  }

  const pages = collectFrames(file.document)
  const allFrames = pages.flatMap((p) => p.frames)
  const pngName = ({ node }, pageName) =>
    path.join(slug(pageName) || 'page', `${slug(node.name) || 'frame'}__${node.id.replace(/[:;]/g, '-')}.png`)

  if (withImages && allFrames.length) {
    const cachePath = path.join(OUT, 'images.cache.json')
    let images
    if (fs.existsSync(cachePath) && !refresh) {
      images = JSON.parse(fs.readFileSync(cachePath, 'utf8'))
    } else {
      console.log(`API call 2/2: GET images for ${allFrames.length} frames …`)
      const ids = allFrames.map((f) => f.node.id).join(',')
      const res = await figma(`images/${FILE_KEY}?ids=${encodeURIComponent(ids)}&format=png&scale=1`)
      if (res.err) console.warn('Figma reported:', res.err)
      images = res.images ?? {}
      fs.writeFileSync(cachePath, JSON.stringify(images, null, 2))
    }
    for (const { page, frames } of pages) {
      for (const frame of frames) {
        const url = images[frame.node.id]
        const dest = path.join(FRAMES_DIR, pngName(frame, page.name))
        if (!url || fs.existsSync(dest)) continue
        const res = await fetch(url) // CDN download — not rate limited
        if (!res.ok) {
          console.warn(`Could not download ${frame.node.name} (${res.status}); image URLs expire after ~30 days.`)
          continue
        }
        fs.mkdirSync(path.dirname(dest), { recursive: true })
        fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()))
      }
    }
  }

  let index = `# Figma snapshot — ${file.name}\n\n`
  index += `- File key: \`${FILE_KEY}\` · Figma version ${file.version} · last modified ${file.lastModified}\n`
  index += `- Snapshot taken: ${new Date().toISOString()}\n`
  index += '- Exact values: search `file.json` for a node id. Tokens: `tokens.md`.\n\n'
  for (const { page, frames } of pages) {
    index += `## Page: ${page.name}\n| Frame | Section | Size | PNG | Figma |\n|---|---|---|---|---|\n`
    for (const frame of frames) {
      const box = frame.node.absoluteBoundingBox
      const size = box ? `${Math.round(box.width)}×${Math.round(box.height)}` : '?'
      const png = path.join('frames', pngName(frame, page.name)).replace(/\\/g, '/')
      const hasPng = fs.existsSync(path.join(OUT, png))
      index += `| ${frame.node.name} | ${frame.section ?? ''} | ${size} | ${hasPng ? `[png](${png})` : '—'} | [${frame.node.id}](${nodeLink(frame.node.id)}) |\n`
    }
    index += '\n'
  }
  fs.writeFileSync(path.join(OUT, 'index.md'), index)
  fs.writeFileSync(path.join(OUT, 'tokens.md'), summarizeTokens(file))
  console.log(`Done: ${pages.length} pages, ${allFrames.length} frames → design/figma/index.md, tokens.md`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
