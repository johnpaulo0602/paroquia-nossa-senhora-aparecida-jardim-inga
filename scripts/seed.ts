/**
 * Fills a database with the site's real content, from the snapshot in scripts/seed-data
 * (`npm run seed:snapshot` takes a new one from the published site).
 *
 *   npm run seed
 *
 * Used by CI (test:int, test:e2e and build) and to start a local database. Running it again
 * updates what it created: documents with a slug are found by slug, the rest by a `seed:` marker
 * in their internal notes. It never deletes anything.
 */
import 'dotenv/config'

import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { getPayload } from 'payload'
import type { CollectionSlug, GlobalSlug, Payload, Where } from 'payload'

import config from '../src/payload.config'

const DATA = path.join(path.dirname(fileURLToPath(import.meta.url)), 'seed-data')

type Doc = Record<string, unknown>
type Snapshot = {
  source: string
  takenAt: string
  media: Array<{ key: string; file: string; data: Doc }>
  collections: Record<string, Array<{ key: string; data: Doc }>>
  globals: Record<string, Doc>
}

const REF = /^@([a-z-]+):(\d+)$/

/** New ids by snapshot reference (`media:12` → 3). */
const ids = new Map<string, number>()

/** Swaps `@collection:id` references for the new ids; missing ones become null or drop out. */
function resolve(value: unknown, missing: string[]): unknown {
  if (typeof value === 'string') {
    const match = REF.exec(value)
    if (!match) return value
    const id = ids.get(`${match[1]}:${match[2]}`)
    if (id === undefined) missing.push(value)
    return id ?? null
  }
  if (Array.isArray(value)) {
    const items = value.map((item) => resolve(item, missing))
    // A hasMany relationship drops what isn't there yet; other arrays keep their rows.
    return value.some((item) => typeof item === 'string' && REF.test(item))
      ? items.filter((item) => item !== null)
      : items
  }
  if (typeof value !== 'object' || value === null) return value
  return Object.fromEntries(
    Object.entries(value as Doc).map(([key, item]) => [key, resolve(item, missing)]),
  )
}

async function upsert(payload: Payload, collection: CollectionSlug, key: string, data: Doc) {
  const marker = `seed:${collection}:${key}`
  const where: Where =
    typeof data.slug === 'string'
      ? { slug: { equals: data.slug } }
      : { internalNotes: { equals: marker } }
  const existing = await payload.find({
    collection,
    where,
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const body = { ...data, internalNotes: marker } as never

  const doc = existing.docs[0]
    ? await payload.update({
        collection,
        id: existing.docs[0].id,
        data: body,
        depth: 0,
        overrideAccess: true,
      })
    : await payload.create({ collection, data: body, depth: 0, overrideAccess: true })
  ids.set(`${collection}:${key}`, doc.id as number)
}

async function seedMedia(payload: Payload, media: Snapshot['media']) {
  for (const item of media) {
    const marker = `seed:media:${item.key}`
    const existing = await payload.find({
      collection: 'media',
      where: { internalNotes: { equals: marker } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    const data = { ...item.data, internalNotes: marker } as never
    const doc = existing.docs[0]
      ? await payload.update({
          collection: 'media',
          id: existing.docs[0].id,
          data,
          depth: 0,
          overrideAccess: true,
        })
      : await payload.create({
          collection: 'media',
          data,
          filePath: path.join(DATA, item.file),
          depth: 0,
          overrideAccess: true,
        })
    ids.set(`media:${item.key}`, doc.id)
  }
}

async function ensureInitialAdmin(payload: Payload) {
  const users = await payload.find({
    collection: 'users',
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  if (users.totalDocs > 0) return

  const email = process.env.PAYLOAD_ADMIN_EMAIL?.trim()
  const password = process.env.PAYLOAD_ADMIN_PASSWORD
  if (!email || !password) {
    console.info(
      '[seed] Nenhum usuário existe. Defina PAYLOAD_ADMIN_EMAIL e PAYLOAD_ADMIN_PASSWORD no ambiente e execute o seed novamente para criar o admin; nenhuma credencial previsível foi gerada.',
    )
    return
  }

  await payload.create({
    collection: 'users',
    data: { name: 'Administrador técnico', email, password, role: 'admin' },
    depth: 0,
    overrideAccess: true,
  })
  console.info(`[seed] Admin inicial criado para ${email}.`)
}

async function main() {
  const snapshot = JSON.parse(readFileSync(path.join(DATA, 'content.json'), 'utf8')) as Snapshot
  const payload = await getPayload({ config })

  try {
    await ensureInitialAdmin(payload)
    await seedMedia(payload, snapshot.media)

    // Collections come in dependency order; what points ahead (a post's related posts) is
    // filled in a second pass, once everything exists.
    const pending: Array<{ collection: CollectionSlug; key: string; data: Doc }> = []
    for (const [collection, docs] of Object.entries(snapshot.collections)) {
      for (const { key, data } of docs) {
        const missing: string[] = []
        await upsert(payload, collection as CollectionSlug, key, resolve(data, missing) as Doc)
        if (missing.length) pending.push({ collection: collection as CollectionSlug, key, data })
      }
    }
    for (const { collection, key, data } of pending) {
      const missing: string[] = []
      const resolved = resolve(data, missing) as Doc
      if (missing.length) throw new Error(`${collection} ${key}: sem destino para ${missing}`)
      await upsert(payload, collection, key, resolved)
    }

    for (const [slug, data] of Object.entries(snapshot.globals)) {
      const missing: string[] = []
      const resolved = resolve(data, missing)
      if (missing.length) throw new Error(`global ${slug}: sem destino para ${missing}`)
      await payload.updateGlobal({
        slug: slug as GlobalSlug,
        data: resolved as never,
        depth: 0,
        overrideAccess: true,
      })
    }

    const counts = Object.entries(snapshot.collections)
      .filter(([, docs]) => docs.length)
      .map(([name, docs]) => `${docs.length} ${name}`)
    console.info(
      `[seed] Conteúdo de ${snapshot.source} (${snapshot.takenAt.slice(0, 10)}): ${snapshot.media.length} mídias, ${counts.join(', ')}.`,
    )
  } finally {
    await payload.db.destroy?.()
  }
}

main()
  .then(() => {
    process.exit(0)
  })
  .catch((error: unknown) => {
    console.error('[seed] Falha ao sincronizar o conteúdo.', error)
    process.exitCode = 1
    process.exit(1)
  })
