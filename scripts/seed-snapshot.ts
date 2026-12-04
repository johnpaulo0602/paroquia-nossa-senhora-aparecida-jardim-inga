/**
 * Takes a snapshot of the site's published content, the source of `npm run seed`.
 *
 *   npm run seed:snapshot [-- --from https://www.aparecidajardiminga.com]
 *
 * Reads only the public REST API (what any visitor can see), so drafts, internal notes, users and
 * form submissions never leave the database. Relationship ids become `@collection:id` references
 * that the seed resolves to the new ids. Images are saved reduced (WebP, at most 1200px wide) to
 * keep the repository light.
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import sharp from 'sharp'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(ROOT, 'scripts', 'seed-data')
const fromIndex = process.argv.indexOf('--from')
const SOURCE = (
  fromIndex > 0 ? process.argv[fromIndex + 1] : 'https://www.aparecidajardiminga.com'
).replace(/\/+$/, '')

type Doc = Record<string, unknown>

/** Relationship and upload fields per collection, in creation order (dependencies first). */
export const relations = {
  communities: { cover: 'media' },
  people: { photo: 'media' },
  celebrations: { community: 'communities' },
  pastorals: { coordinators: 'people', cover: 'media', communities: 'communities' },
  'sacrament-guides': {},
  projects: { cover: 'media' },
  sponsors: { logo: 'media', project: 'projects' },
  posts: {
    cover: 'media',
    'gallery.image': 'media',
    author: 'people',
    communities: 'communities',
    pastorals: 'pastorals',
    relatedPosts: 'posts',
  },
  events: { community: 'communities', pastoral: 'pastorals', cover: 'media' },
  'celebration-exceptions': { celebration: 'celebrations', community: 'communities' },
  notices: {},
  highlights: {
    image: 'media',
    artDesktop: 'media',
    artMobile: 'media',
    post: 'posts',
    event: 'events',
  },
} as const

const globalRelations = {
  'site-settings': { logo: 'media' },
  'home-page': { participationImage: 'media' },
  'secretariat-page': { specialCelebrationsImage: 'media' },
  'contact-page': {},
} as const

const dropped = new Set(['id', 'createdAt', 'updatedAt', 'globalType'])
const usedMedia = new Set<number>()

const ref = (collection: string, value: unknown) => {
  const id = typeof value === 'object' && value !== null ? (value as Doc).id : value
  if (typeof id !== 'number') return id ?? null
  if (collection === 'media') usedMedia.add(id)
  return `@${collection}:${id}`
}

/** Rich text: images inside the text point at media too. */
const isRichText = (value: unknown): value is { root: unknown } =>
  typeof value === 'object' && value !== null && 'root' in value

function refRichText(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(refRichText)
  if (typeof node !== 'object' || node === null) return node
  const entries = Object.entries(node as Doc).map(([key, value]) => [key, refRichText(value)])
  const copy = Object.fromEntries(entries) as Doc
  if (copy.type === 'upload' && typeof copy.relationTo === 'string') {
    copy.value = ref(copy.relationTo, copy.value)
  }
  return copy
}

/** Drops ids and timestamps (array rows included); rich text is kept as it is. */
function clean(value: unknown): unknown {
  if (isRichText(value)) return refRichText(value)
  if (Array.isArray(value)) return value.map(clean)
  if (typeof value !== 'object' || value === null) return value
  return Object.fromEntries(
    Object.entries(value as Doc)
      .filter(([key]) => !dropped.has(key))
      .map(([key, item]) => [key, clean(item)]),
  )
}

function withRefs(doc: Doc, fields: Record<string, string>): Doc {
  const copy = clean(doc) as Doc
  for (const [field, collection] of Object.entries(fields)) {
    const [name, nested] = field.split('.')
    const value = copy[name]
    if (nested) {
      if (Array.isArray(value)) {
        for (const row of value as Doc[]) row[nested] = ref(collection, row[nested])
      }
    } else {
      copy[name] = Array.isArray(value)
        ? value.map((item) => ref(collection, item))
        : ref(collection, value)
    }
  }
  if ('generateSlug' in copy) copy.generateSlug = false
  return copy
}

async function getJson(pathname: string) {
  const response = await fetch(`${SOURCE}${pathname}`)
  if (!response.ok) throw new Error(`${pathname}: HTTP ${response.status}`)
  return response.json() as Promise<Doc>
}

async function main() {
  const collections: Record<string, Array<{ key: string; data: Doc }>> = {}
  for (const [collection, fields] of Object.entries(relations)) {
    const { docs } = (await getJson(`/api/${collection}?limit=500&depth=0&sort=id`)) as {
      docs: Doc[]
    }
    collections[collection] = docs.map((doc) => ({
      key: String(doc.id),
      data: withRefs(doc, fields),
    }))
  }

  const globals: Record<string, Doc> = {}
  for (const [slug, fields] of Object.entries(globalRelations)) {
    globals[slug] = withRefs(await getJson(`/api/globals/${slug}?depth=0`), fields)
  }

  rmSync(path.join(OUT, 'media'), { recursive: true, force: true })
  mkdirSync(path.join(OUT, 'media'), { recursive: true })

  const media = []
  for (const id of [...usedMedia].sort((a, b) => a - b)) {
    const doc = await getJson(`/api/media/${id}?depth=0`)
    const original = await fetch(String(doc.url))
    if (!original.ok) throw new Error(`mídia ${id}: HTTP ${original.status}`)
    const base = String(doc.filename)
      .replace(/\.[^.]+$/, '')
      .replace(/[^\w-]+/g, '-')
    const file = `media/${id}-${base}.webp`
    await sharp(Buffer.from(await original.arrayBuffer()))
      .resize({ width: 1200, withoutEnlargement: true })
      .webp({ quality: 72 })
      .toFile(path.join(OUT, file))
    media.push({
      key: String(id),
      file,
      data: {
        alt: doc.alt,
        caption: doc.caption ?? null,
        credit: doc.credit ?? null,
        mediaType: doc.mediaType,
        source: doc.source ?? null,
        recordedAt: doc.recordedAt ?? null,
        usageAuthorized: doc.usageAuthorized ?? false,
        focalX: doc.focalX ?? null,
        focalY: doc.focalY ?? null,
      },
    })
  }

  writeFileSync(
    path.join(OUT, 'content.json'),
    `${JSON.stringify({ source: SOURCE, takenAt: new Date().toISOString(), media, collections, globals }, null, 2)}\n`,
  )
  const counts = Object.entries(collections).map(([name, docs]) => `${docs.length} ${name}`)
  console.info(`[seed:snapshot] ${media.length} mídias, ${counts.join(', ')}.`)
}

main().catch((error: unknown) => {
  console.error('[seed:snapshot] Falha ao gerar o snapshot.', error)
  process.exit(1)
})
