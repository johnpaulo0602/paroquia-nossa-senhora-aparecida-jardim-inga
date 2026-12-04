import type { Payload, Where } from 'payload'

import { resolveCelebrationsForDate } from './schedule'

type Resolved = ReturnType<typeof resolveCelebrationsForDate>[number]
type Rules = Parameters<typeof resolveCelebrationsForDate>[0]
type Exceptions = Parameters<typeof resolveCelebrationsForDate>[1]

export type CelebrationOccurrence = Resolved & { date: string }

/**
 * Loads the weekly rules and the day exceptions that matter between two dates (inclusive),
 * already shaped for `resolveCelebrationsForDate`. Shared by the home ("next celebration")
 * and the agenda ("masses of the day"), so both apply the same exceptions as /horarios.
 */
export async function loadCelebrationRules(
  payload: Payload,
  { from, to, community }: { from: string; to: string; community?: string | null },
): Promise<{ rules: Rules; exceptions: Exceptions }> {
  const ruleConditions: Where[] = [
    { active: { not_equals: false } },
    { or: [{ validTo: { greater_than_equal: from } }, { validTo: { exists: false } }] },
  ]
  const exceptionConditions: Where[] = [
    { date: { greater_than_equal: `${from}T00:00:00.000Z` } },
    { date: { less_than_equal: `${to}T23:59:59.999Z` } },
  ]
  if (community) {
    ruleConditions.push({ 'community.slug': { equals: community } })
    exceptionConditions.push({ 'community.slug': { equals: community } })
  }

  const [rules, exceptions] = await Promise.all([
    payload.find({
      collection: 'celebrations',
      where: { and: ruleConditions },
      sort: 'time',
      limit: 500,
      depth: 1,
      draft: false,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'celebration-exceptions',
      where: { and: exceptionConditions },
      limit: 500,
      depth: 1,
      draft: false,
      overrideAccess: false,
    }),
  ])

  return {
    rules: rules.docs.map((rule) => ({ ...rule, celebrationType: rule.celebrationType || 'other' })),
    exceptions: exceptions.docs.flatMap((exception) =>
      exception.exceptionType ? [{ ...exception, exceptionType: exception.exceptionType }] : [],
    ),
  }
}

/** Resolves rules and exceptions for each date, keyed by date. */
export function resolveCelebrationsForDates(rules: Rules, exceptions: Exceptions, dates: string[]) {
  return new Map<string, CelebrationOccurrence[]>(
    dates.map((date) => [
      date,
      resolveCelebrationsForDate(rules, exceptions, date).map((item) => ({ ...item, date })),
    ]),
  )
}

type CommunityLike = { name?: string | null; type?: string | null }

const communityOf = (relation: unknown): CommunityLike | null =>
  relation && typeof relation === 'object' ? (relation as CommunityLike) : null

const hour = (time: string) => {
  const [h, m] = time.split(':')
  return `${Number(h)}h${m && m !== '00' ? m : ''}`
}

const joinTimes = (times: string[]) =>
  times.length > 1 ? `${times.slice(0, -1).join(', ')} e ${times.at(-1)}` : (times[0] ?? '')

/**
 * The masses of one day in one line: "7h e 19h na Matriz · 19h30 em São Miguel Arcanjo".
 * Confessions and adoration stay on /horarios; extra celebrations count as masses.
 */
export function summarizeMasses(occurrences: Pick<Resolved, 'celebrationType' | 'community' | 'time' | 'exception'>[]) {
  const masses = occurrences.filter(
    (item) => item.celebrationType === 'mass' || item.exception?.exceptionType === 'extra',
  )
  const byPlace = new Map<string, string[]>()
  for (const item of [...masses].sort((a, b) => a.time.localeCompare(b.time))) {
    const community = communityOf(item.community)
    const place = community?.type === 'matrix' ? 'na Matriz' : community?.name ? `em ${community.name}` : ''
    const times = byPlace.get(place) ?? []
    if (!times.includes(hour(item.time))) times.push(hour(item.time))
    byPlace.set(place, times)
  }
  return [...byPlace.entries()].map(([place, times]) => `${joinTimes(times)}${place ? ` ${place}` : ''}`).join(' · ')
}
