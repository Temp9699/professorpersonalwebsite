// Fails (exit 1) when the next-intl message files do not have identical keys, or when an ICU
// placeholder like {year} exists in one language but not the other. No dependencies.
// Usage: npm run i18n:check   (optional: node scripts/i18n-check.mjs <messages-dir>)
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const dir =
  process.argv[2] ??
  path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/i18n/messages')
const files = readdirSync(dir).filter((f) => f.endsWith('.json'))

/** Flatten nested messages to { 'A.b.c': 'text' }. */
const flatten = (obj, prefix = '') =>
  Object.entries(obj).reduce((acc, [key, value]) => {
    const id = prefix ? `${prefix}.${key}` : key
    if (value && typeof value === 'object') return { ...acc, ...flatten(value, id) }
    acc[id] = String(value)
    return acc
  }, {})

const placeholders = (text) =>
  [...text.matchAll(/\{(\w+)/g)]
    .map((m) => m[1])
    .sort()
    .join(',')

const catalogs = Object.fromEntries(
  files.map((f) => [f, flatten(JSON.parse(readFileSync(path.join(dir, f), 'utf8')))]),
)
const allKeys = [...new Set(Object.values(catalogs).flatMap(Object.keys))].sort()
const errors = []

for (const key of allKeys) {
  const present = files.filter((f) => key in catalogs[f])
  if (present.length !== files.length) {
    const missing = files.filter((f) => !present.includes(f))
    errors.push(`"${key}" missing in ${missing.join(', ')}`)
    continue
  }
  const shapes = new Set(files.map((f) => placeholders(catalogs[f][key])))
  if (shapes.size > 1) errors.push(`"${key}" has different {placeholders} across files`)
  for (const f of files) if (!catalogs[f][key].trim()) errors.push(`"${key}" is empty in ${f}`)
}

if (files.length < 2)
  errors.push(`expected at least 2 message files in ${dir}, found ${files.length}`)

if (errors.length) {
  console.error(`i18n:check failed (${errors.length}):\n  - ${errors.join('\n  - ')}`)
  process.exit(1)
}
console.log(`i18n:check ok — ${allKeys.length} keys in ${files.join(', ')}`)
