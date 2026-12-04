import type { Payload } from 'payload'

import type { Community, SiteSetting } from '@/payload-types'

import { addDays } from './agenda'
import {
  getCelebrationsForDay,
  type CelebrationException,
  type CelebrationRule,
  type DayCelebration,
} from './schedule'

export type ScheduleData = {
  rules: CelebrationRule[]
  exceptions: CelebrationException[]
  communities: Community[]
}

/**
 * Every active weekly rule that is still valid on `from` or later (all types), the exceptions
 * between `from` and `to`, and the active communities in their list order.
 */
export async function loadScheduleData(payload: Payload, { from, to }: { from: string; to: string }): Promise<ScheduleData> {
  const [rules, exceptions, communities] = await Promise.all([
    payload.find({
      collection: 'celebrations',
      where: {
        and: [
          { active: { not_equals: false } },
          { or: [{ validTo: { greater_than_equal: from } }, { validTo: { exists: false } }] },
        ],
      },
      sort: 'time',
      limit: 500,
      depth: 1,
      draft: false,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'celebration-exceptions',
      where: {
        and: [
          { date: { greater_than_equal: `${from}T00:00:00.000Z` } },
          { date: { less_than_equal: `${to}T23:59:59.999Z` } },
        ],
      },
      sort: 'date',
      limit: 500,
      depth: 1,
      draft: false,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'communities',
      where: { active: { not_equals: false } },
      sort: 'order',
      limit: 100,
      depth: 0,
      draft: false,
      overrideAccess: false,
    }),
  ])

  return {
    rules: rules.docs.map((rule) => ({ ...rule, celebrationType: rule.celebrationType || 'other' })),
    exceptions: exceptions.docs.flatMap((exception) =>
      exception.exceptionType ? [{ ...exception, exceptionType: exception.exceptionType }] : [],
    ),
    communities: communities.docs,
  }
}

export type FoundCelebration =
  | { mode: 'day'; item: DayCelebration; rule: CelebrationRule | null }
  | { mode: 'week'; rule: CelebrationRule }

/**
 * The celebration a `?missa=<id>&data=<date>` link points to: that date's occurrence (with its
 * exceptions), or the weekly rule when there is no date. Null when it doesn't exist.
 */
export function findCelebration(data: ScheduleData, id: string, date: string | null): FoundCelebration | null {
  const rule = data.rules.find((item) => String(item.id) === id) ?? null
  if (date) {
    const item = getCelebrationsForDay(date, data).find((occurrence) => occurrence.id === id)
    if (item) return { mode: 'day', item, rule }
  }
  return rule ? { mode: 'week', rule } : null
}

/** The window of exceptions a page needs: today to two weeks ahead, plus any chosen date. */
export const scheduleWindow = (today: string, ...dates: (string | null)[]) => {
  const keys = [today, ...dates.filter((date): date is string => Boolean(date))].sort()
  return { from: keys[0], to: addDays(keys.at(-1)!, 15) }
}

export const communityByID = (communities: Community[], relation: CelebrationRule['community']) => {
  const id = typeof relation === 'object' ? relation.id : relation
  return communities.find((community) => String(community.id) === String(id)) ?? (typeof relation === 'object' ? (relation as Community) : null)
}

/** Address shown and written into calendar entries: the community's, else its name. */
export const communityLocation = (community: Community | null) =>
  [community?.name, community?.address?.replace(/\s*\n\s*/g, ', ')].filter(Boolean).join(' · ')

/** "Como chegar": the map link saved in the CMS, else a Google Maps search for the address. */
export const directionsURL = (community: Community | null) => {
  if (community?.mapUrl) return community.mapUrl
  const query = community?.address || (community?.name ? `${community.name}, Jardim Ingá, Luziânia` : null)
  return query ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}` : null
}

/** Embedded map for the address (the short links saved in the CMS can't be embedded). */
export const mapEmbedURL = (community: Community | null) =>
  community?.address ? `https://www.google.com/maps?q=${encodeURIComponent(community.address)}&output=embed` : null

/** Phone for "Ligar": the community's own, else the secretariat's. */
export const contactPhone = (community: Community | null, settings: Pick<SiteSetting, 'phone'>) =>
  community?.publicPhone
    ? { number: community.publicPhone, label: 'Ligar para a comunidade' }
    : settings.phone
      ? { number: settings.phone, label: 'Ligar para a secretaria' }
      : null
