import type { Payload, Where } from 'payload'

import type { Event } from '@/payload-types'

import { addDays, parishDayStart } from './agenda'
import { normalizeSchedule, occurrencesBetween } from './recurrence'

/**
 * One date of an event. A one-time event has a single occurrence (itself); a recurring event
 * has one per date, each a copy of the event with that date's `startsAt`/`endsAt`, so the
 * agenda components keep working with plain events.
 */
export type EventOccurrence = Event & {
  /** `YYYY-MM-DD`, the parish day this occurrence starts. */
  occurrenceDate: string
  recurring: boolean
}

export const isRecurring = (event: Pick<Event, 'repeat' | 'startDate' | 'startTime' | 'endTime'>) =>
  Boolean(event.repeat && event.repeat !== 'none' && normalizeSchedule(event))

const isOccurrence = (event: Event): event is EventOccurrence => 'occurrenceDate' in event

/** `/eventos/slug`, pointing at the date for a recurring event (`?data=2026-12-08`). */
export const eventHref = (event: Event) => {
  const base = `/eventos/${encodeURIComponent(event.slug)}`
  return isOccurrence(event) && event.recurring ? `${base}?data=${event.occurrenceDate}` : base
}

/** A stable React key, unique even when a series shows several dates in one list. */
export const occurrenceKey = (event: Event) =>
  isOccurrence(event) ? `${event.id}-${event.occurrenceDate}` : String(event.id)

const parishKeyOf = (value: string) => new Date(new Date(value).getTime() - 3 * 3_600_000).toISOString().slice(0, 10)

/** The occurrences of one event that overlap the parish days [from, to]. */
export function expandEvent(event: Event, from: string, to: string): EventOccurrence[] {
  if (isRecurring(event)) {
    return occurrencesBetween(event, from, to).map((occurrence) => ({
      ...event,
      startsAt: occurrence.startsAt,
      endsAt: occurrence.endsAt,
      occurrenceDate: occurrence.date,
      recurring: true,
    }))
  }
  if (!event.startsAt || !event.endsAt) return []
  const overlaps =
    new Date(event.startsAt).getTime() < parishDayStart(addDays(to, 1)).getTime() &&
    new Date(event.endsAt).getTime() > parishDayStart(from).getTime()
  return overlaps ? [{ ...event, occurrenceDate: parishKeyOf(event.startsAt), recurring: false }] : []
}

/** Events (one-time or series) with at least one date in the parish days [from, to]. */
export const seriesOverlapping = (from: string, to: string): Where[] => [
  { startsAt: { less_than: parishDayStart(addDays(to, 1)).toISOString() } },
  // Rows saved before recurrence have no `seriesEndsAt`; their end is `endsAt`.
  {
    or: [
      { seriesEndsAt: { greater_than: parishDayStart(from).toISOString() } },
      {
        and: [{ seriesEndsAt: { exists: false } }, { endsAt: { greater_than: parishDayStart(from).toISOString() } }],
      },
    ],
  },
]

const byStart = (a: Event, b: Event) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()

/**
 * Every occurrence between the parish days `from` and `to` (inclusive) of the published events
 * that match `filters`, sorted by start (`order: 'desc'` for the archive).
 */
export async function findEventOccurrences(
  payload: Payload,
  {
    filters = [],
    from,
    to,
    depth = 1,
    order = 'asc',
  }: { filters?: Where[]; from: string; to: string; depth?: number; order?: 'asc' | 'desc' },
): Promise<EventOccurrence[]> {
  const result = await payload.find({
    collection: 'events',
    where: {
      and: [...filters, ...seriesOverlapping(from, to)],
    },
    sort: order === 'asc' ? 'startsAt' : '-startsAt',
    limit: 1000,
    depth,
    draft: false,
    overrideAccess: false,
  })

  const occurrences = result.docs.flatMap((event) => expandEvent(event, from, to)).sort(byStart)
  return order === 'asc' ? occurrences : occurrences.reverse()
}

/** One entry per event (its next date), for places that list events rather than dates. */
export const firstOfEach = <T extends Event>(occurrences: T[]) => {
  const seen = new Set<number>()
  return occurrences.filter((occurrence) => {
    if (seen.has(occurrence.id)) return false
    seen.add(occurrence.id)
    return true
  })
}
