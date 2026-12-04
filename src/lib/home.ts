/**
 * What the home page shows, worked out from CMS data. Pure functions only, so the choices
 * (which masses, which posts, which events) are covered by tests/int/home.int.spec.ts.
 */
import type { Post } from '@/payload-types'

import { addDays, parishDateKey, weekdayOf } from './agenda'
import { getParishDateParts } from './dates'
import type { EventOccurrence } from './event-occurrences'
import { repeatLabel } from './recurrence'
import {
  communityOf,
  compactWeeklySummary,
  everyWeekday,
  getCelebrationsForDay,
  nextDayWithCelebrations,
  weeklySchedule,
  type CelebrationException,
  type CelebrationRule,
  type CommunityLike,
  type DayCelebration,
} from './schedule'

const pad = (value: number) => String(value).padStart(2, '0')
const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)

/** "HH:mm" now, in the parish time zone. */
export const parishTimeNow = (now: Date) => {
  const parts = getParishDateParts(now)
  return `${pad(parts.hour)}:${pad(parts.minute)}`
}

// ── Masses ──────────────────────────────────────────────────────────────────

export type HomeMasses = {
  /** The day shown: today, or the next day with a mass when none is left today. */
  date: string
  isToday: boolean
  /** The next masses of that day, at most `shown`. */
  items: DayCelebration[]
  /** How many more masses that day has beyond `items`. */
  more: number
  /** The first mass after the day shown ("Amanhã: 19h00 · …"), if there is one. */
  following: DayCelebration | null
}

type ScheduleInput = { rules: CelebrationRule[]; exceptions: CelebrationException[] }

/**
 * The masses for the "Missas de hoje" card, exceptions applied (cancelled ones left out).
 * Today's masses that have not started yet; when there is none, the next day that has one.
 */
export function homeMasses(data: ScheduleInput, now: Date, shown = 2): HomeMasses | null {
  const today = parishDateKey(now)
  const time = parishTimeNow(now)
  const options = { ...data, type: 'mass' as const }

  const left = getCelebrationsForDay(today, options).filter(
    (item) => item.status !== 'cancelled' && item.time >= time,
  )
  const day = left.length ? { date: today, items: left } : nextDayWithCelebrations(today, options)
  if (!day) return null

  return {
    date: day.date,
    isToday: day.date === today,
    items: day.items.slice(0, shown),
    more: Math.max(0, day.items.length - shown),
    following: nextDayWithCelebrations(day.date, options)?.items[0] ?? null,
  }
}

/** Community name for tight lines: "Matriz", "N. Sra. da Assunção", "São Miguel Arcanjo". */
export function shortCommunityName(community: CommunityLike | null) {
  if (!community?.name) return null
  if (community.type === 'matrix') return 'Matriz'
  return community.name
    .replace(/^(Capela|Comunidade)\s+/i, '')
    .replace(/^Nossa Senhora\b/, 'N. Sra.')
}

/** The relation of a celebration, as a community (null when it was not populated). */
export const celebrationCommunity = (item: DayCelebration) => communityOf(item.community)

/** Each community's masses in one line, by community id ("Dom 07h30 e 19h00 · Qui e Sex 19h00"). */
export function massSummaries(rules: CelebrationRule[], today: string) {
  const week = weeklySchedule(rules, { from: today, type: 'mass' })
  const summaries = new Map<string, string>()
  for (const [id, days] of week) {
    const summary = compactWeeklySummary(days)
    if (summary) summaries.set(id, summary)
  }
  return summaries
}

// ── Posts ───────────────────────────────────────────────────────────────────

const postDate = (post: Pick<Post, 'publishedAt' | 'createdAt'>) => post.publishedAt || post.createdAt

/**
 * The featured post (the most recent) and the next `listCount` for the compact list. Posts are
 * sorted here by publication date, falling back to the creation date when it is empty.
 */
export function pickHomePosts<T extends Pick<Post, 'id' | 'publishedAt' | 'createdAt'>>(posts: T[], listCount = 4) {
  const sorted = [...posts].sort((a, b) => postDate(b).localeCompare(postDate(a)) || Number(b.id) - Number(a.id))
  return { featured: sorted[0] ?? null, list: sorted.slice(1, 1 + listCount) }
}

// ── Events ──────────────────────────────────────────────────────────────────

export type HomeEvent = {
  event: EventOccurrence
  /** "Toda segunda" for a weekly event, the series' own rule for other repeats, else null. */
  repeat: string | null
}

const communityKey = (event: EventOccurrence) => {
  const community = event.community
  if (community && typeof community === 'object') return `c${community.id}`
  if (community) return `c${community}`
  return `l${(event.locationText || '').trim().toLowerCase()}`
}

const sameMeetingKey = (event: EventOccurrence) =>
  [
    event.title.trim().toLowerCase(),
    communityKey(event),
    weekdayOf(event.occurrenceDate),
    parishTimeNow(new Date(event.startsAt)),
  ].join('|')

const weeklyLabel = (date: string) => capitalize(everyWeekday(weekdayOf(date)))

/**
 * The next `limit` different events from now. Occurrences of the same meeting (same title,
 * community, weekday and time) count once, on their next date, with "Toda segunda": a
 * recurring series, or separate entries repeated within `windowDays`.
 */
export function homeEvents(occurrences: EventOccurrence[], now: Date, { limit = 3, windowDays = 60 } = {}) {
  const nowISO = now.toISOString()
  const windowEnd = addDays(parishDateKey(now), windowDays)
  const groups = new Map<string, EventOccurrence[]>()

  for (const occurrence of occurrences) {
    if (new Date(occurrence.startsAt).toISOString() < nowISO) continue
    const key = sameMeetingKey(occurrence)
    groups.set(key, [...(groups.get(key) ?? []), occurrence])
  }

  const seenSeries = new Set<number>()
  const result: HomeEvent[] = []
  for (const group of groups.values()) {
    const [first] = group
    // A series on two weekdays forms two groups; it is still one event.
    if (first.recurring) {
      if (seenSeries.has(first.id)) continue
      seenSeries.add(first.id)
    }

    let repeat: string | null = null
    if (first.recurring) {
      const rule = first.repeat === 'weekly' && (first.weekdays?.length ?? 0) <= 1 ? weeklyLabel(first.occurrenceDate) : null
      repeat = rule ?? repeatLabel(first)
    } else if (group.filter((item) => item.occurrenceDate <= windowEnd).length > 1) {
      repeat = weeklyLabel(first.occurrenceDate)
    }

    result.push({ event: first, repeat })
    if (result.length === limit) break
  }
  return result
}
