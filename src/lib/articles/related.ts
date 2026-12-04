import type { Payload, Where } from 'payload'

import type { Post } from '@/payload-types'

const inCommunication: Where = { editorialAreas: { contains: 'communication' } }

const idOf = (value: number | { id: number } | null | undefined) =>
  typeof value === 'object' && value ? value.id : value

/**
 * Up to `limit` posts for "Leia também", never the current one, in this order: the ones the
 * editor picked, then posts sharing a subject, then the same category, then the newest.
 */
export async function getRelatedPosts(payload: Payload, post: Post, limit = 3): Promise<Post[]> {
  const picked: Post[] = []
  const seen = new Set<number>([post.id])
  const add = (items: Post[]) => {
    for (const item of items) {
      if (picked.length >= limit) return
      if (seen.has(item.id)) continue
      seen.add(item.id)
      picked.push(item)
    }
  }

  // Manual picks arrive populated (depth ≥ 1) and only when the reader can see them.
  add(
    (post.relatedPosts || []).filter(
      (related): related is Post =>
        typeof related === 'object' && related.editorialAreas?.includes('communication'),
    ),
  )

  const tagIds = (post.tags || []).map(idOf).filter((id): id is number => typeof id === 'number')
  const steps: Where[] = [
    ...(tagIds.length ? [{ tags: { in: tagIds } }] : []),
    ...(post.category ? [{ category: { equals: post.category } }] : []),
    {},
  ]

  for (const step of steps) {
    if (picked.length >= limit) break
    const { docs } = await payload.find({
      collection: 'posts',
      where: { and: [inCommunication, { id: { not_in: [...seen] } }, step] },
      sort: '-publishedAt',
      limit: limit - picked.length,
      depth: 1,
      draft: false,
      overrideAccess: false,
    })
    add(docs)
  }

  return picked
}

/** The published posts just before and after this one, by publication date. */
export async function getAdjacentPosts(payload: Payload, post: Post) {
  if (!post.publishedAt) return { previous: null, next: null }
  const find = (direction: 'less_than' | 'greater_than') =>
    payload.find({
      collection: 'posts',
      where: {
        and: [
          inCommunication,
          { id: { not_equals: post.id } },
          { publishedAt: { [direction]: post.publishedAt } },
        ],
      },
      sort: direction === 'less_than' ? '-publishedAt' : 'publishedAt',
      limit: 1,
      depth: 0,
      draft: false,
      overrideAccess: false,
      select: { title: true, slug: true },
    })
  const [previous, next] = await Promise.all([find('less_than'), find('greater_than')])
  return { previous: previous.docs[0] ?? null, next: next.docs[0] ?? null }
}
