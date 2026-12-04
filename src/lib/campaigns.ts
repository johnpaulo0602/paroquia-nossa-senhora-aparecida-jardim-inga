import type { Payload, Where } from 'payload'

import { getCMS } from '@/lib/payload'
import type { Project } from '@/payload-types'

/** How many campaigns /contribuir shows at most. */
export const MAX_ACTIVE_CAMPAIGNS = 3

type CampaignLike = Pick<Project, 'isCampaign' | 'startsAt' | 'endsAt' | 'active' | '_status'>

const time = (value: string | null | undefined): number =>
  value ? new Date(value).getTime() : Number.NaN

/**
 * A campaign is active when it is a published project marked as campaign, shown on the
 * site, and `startsAt <= now <= endsAt`. Both dates are required.
 */
export function isActiveCampaign(doc: CampaignLike, now: Date): boolean {
  if (!doc.isCampaign || doc.active === false) return false
  if (doc._status && doc._status !== 'published') return false
  const start = time(doc.startsAt)
  const end = time(doc.endsAt)
  if (Number.isNaN(start) || Number.isNaN(end)) return false
  return start <= now.getTime() && now.getTime() <= end
}

/** Active campaigns, the ones ending soonest first, at most three. */
export function selectActiveCampaigns<T extends CampaignLike>(docs: T[], now: Date): T[] {
  return docs
    .filter((doc) => isActiveCampaign(doc, now))
    .sort((a, b) => time(a.endsAt) - time(b.endsAt))
    .slice(0, MAX_ACTIVE_CAMPAIGNS)
}

/** The same rule as a Payload query, so the database does most of the filtering. */
export const activeCampaignsWhere = (now: Date): Where => ({
  and: [
    { isCampaign: { equals: true } },
    { active: { not_equals: false } },
    { startsAt: { less_than_equal: now.toISOString() } },
    { endsAt: { greater_than_equal: now.toISOString() } },
  ],
})

/** Active campaigns for /contribuir, read with public access (published only). */
export async function getActiveCampaigns(now: Date = new Date(), payload?: Payload) {
  const cms = payload ?? (await getCMS())
  const result = await cms.find({
    collection: 'projects',
    where: activeCampaignsWhere(now),
    sort: 'endsAt',
    limit: MAX_ACTIVE_CAMPAIGNS,
    depth: 1,
    draft: false,
    overrideAccess: false,
  })
  return selectActiveCampaigns(result.docs, now)
}
