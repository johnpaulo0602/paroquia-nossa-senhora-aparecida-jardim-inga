'use server'

import { headers } from 'next/headers'

import { allowReport, type ContentReportState, parseContentReport } from '@/lib/content-report'
import { getSiteURL } from '@/lib/deploy-env'
import { getCMS } from '@/lib/payload'

/**
 * "Avise a paróquia": saves a reader's notice about an article in `content-reports`.
 * The collection refuses public creation, so this action is the only way in.
 */
export async function submitContentReport(
  _previous: ContentReportState,
  form: FormData,
): Promise<ContentReportState> {
  const input = parseContentReport(form)
  if (input === 'spam') return { status: 'success' }
  if (!input) return { status: 'error' }

  const requestHeaders = await headers()
  const ip =
    requestHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    requestHeaders.get('x-real-ip')?.trim() ||
    'unknown'
  if (!allowReport(ip.slice(0, 200))) return { status: 'error' }

  try {
    const payload = await getCMS()
    // Only a published post a visitor can read; its address comes from the CMS, not the form.
    const { docs } = await payload.find({
      collection: 'posts',
      where: { id: { equals: input.postId } },
      limit: 1,
      depth: 0,
      draft: false,
      overrideAccess: false,
      select: { slug: true },
    })
    const post = docs[0]
    if (!post) return { status: 'error' }

    await payload.create({
      collection: 'content-reports',
      overrideAccess: true,
      data: {
        post: post.id,
        pageUrl: `${getSiteURL()}/comunicacao/${encodeURIComponent(post.slug)}`,
        reason: input.reason,
        details: input.details,
        contact: input.contact,
        status: 'new',
      },
    })
    // TODO: notify the secretariat by e-mail once Payload has an e-mail adapter configured
    // (none today: payload.config.ts has no `email`).
    return { status: 'success' }
  } catch {
    return { status: 'error' }
  }
}
