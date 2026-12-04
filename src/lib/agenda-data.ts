import type { Payload, Where } from 'payload'

import type { Community, Event, Notice } from '@/payload-types'

import {
  addDays,
  currentMonthKey,
  daysWithEvents,
  eventDays,
  groupEventsByDay,
  monthEnd,
  monthGrid,
  monthStart,
  parishDateKey,
  parishDayStart,
  type AgendaState,
} from './agenda'
import { loadCelebrationRules, resolveCelebrationsForDates, summarizeMasses } from './celebrations'
import type { EventCategory } from './event-categories'
import { activeDuring } from './payload'

/** Page size of the list; "Mostrar mais" grows it by this many. */
export const AGENDA_PAGE_SIZE = 30

/** Published (via access + `draft: false`), not hidden, and matching the visitor's filters. */
export const agendaEventFilters = ({
  community,
  category,
}: {
  community?: string | null
  category?: EventCategory | null
}): Where[] => [
  { archived: { not_equals: true } },
  ...(community ? [{ 'community.slug': { equals: community } }] : []),
  ...(category ? [{ category: { equals: category } }] : []),
]

/** Events that overlap [from, to] (parish days, inclusive). */
const overlapping = (from: string, to: string): Where[] => [
  { startsAt: { less_than: parishDayStart(addDays(to, 1)).toISOString() } },
  { endsAt: { greater_than: parishDayStart(from).toISOString() } },
]

export type AgendaDay = { date: string; events: Event[]; masses: string | null }

export type AgendaData = Awaited<ReturnType<typeof loadAgenda>>

export async function loadAgenda(payload: Payload, state: AgendaState, now = new Date()) {
  const today = parishDateKey(now)
  const thisMonth = currentMonthKey(now)

  // The day the week strip and the month views revolve around.
  const dayInMonth = state.day && (!state.month || state.day.startsWith(state.month)) ? state.day : null
  const anchor = dayInMonth ?? (state.month ? (state.month === thisMonth ? today : monthStart(state.month)) : today)
  const displayMonth = anchor.slice(0, 7)
  const grid = monthGrid(displayMonth)
  const gridFrom = grid[0][0].key
  const gridTo = grid.at(-1)!.at(-1)!.key

  const filters = agendaEventFilters(state)
  const calendar = state.view === 'calendario'
  const listFrom = state.day && state.day < today ? state.day : today
  const visibleLimit = AGENDA_PAGE_SIZE * state.page

  const listQuery = (): Promise<{ docs: Event[]; totalDocs: number }> => {
    if (state.past) {
      return payload.find({
        collection: 'events',
        where: { and: [...filters, { startsAt: { less_than: parishDayStart(today).toISOString() } }] },
        sort: '-startsAt',
        limit: visibleLimit,
        depth: 1,
        draft: false,
        overrideAccess: false,
      })
    }
    if (state.month) {
      return payload.find({
        collection: 'events',
        where: { and: [...filters, ...overlapping(monthStart(state.month), monthEnd(state.month))] },
        sort: 'startsAt',
        limit: 500,
        depth: 1,
        draft: false,
        overrideAccess: false,
      })
    }
    return payload.find({
      collection: 'events',
      where: { and: [...filters, { endsAt: { greater_than: parishDayStart(listFrom).toISOString() } }] },
      sort: 'startsAt',
      limit: visibleLimit,
      depth: 1,
      draft: false,
      overrideAccess: false,
    })
  }

  const [communities, notices, gridEvents, list] = await Promise.all([
    payload.find({
      collection: 'communities',
      where: { active: { not_equals: false } },
      sort: 'order',
      limit: 100,
      depth: 0,
      draft: false,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'notices',
      where: { and: [{ contexts: { contains: 'agenda' } }, ...activeDuring(now).and] },
      sort: 'order',
      limit: 5,
      depth: 0,
      draft: false,
      overrideAccess: false,
    }),
    // Everything on the visible month grid: dots, the calendar cells and the month count.
    payload.find({
      collection: 'events',
      where: { and: [...filters, ...overlapping(gridFrom, gridTo)] },
      sort: 'startsAt',
      limit: 1000,
      depth: calendar ? 1 : 0,
      draft: false,
      overrideAccess: false,
    }) as Promise<{ docs: Event[] }>,
    calendar ? Promise.resolve(null) : listQuery(),
  ])

  const eventDayKeys = daysWithEvents(gridEvents.docs, gridFrom, gridTo)
  const monthEvents = gridEvents.docs.filter((event) =>
    eventDays(event).some((day) => day.startsWith(displayMonth)),
  )

  // Calendar: the selected day falls back to today, then the first day with events.
  const selectedDay = calendar
    ? (dayInMonth ??
      (today.startsWith(displayMonth)
        ? today
        : ([...eventDayKeys].sort().find((day) => day.startsWith(displayMonth)) ?? monthStart(displayMonth))))
    : state.day

  const listEvents = list?.docs ?? []
  const groups = list
    ? state.past
      ? groupEventsByDay(listEvents).reverse()
      : groupEventsByDay(listEvents, state.month ? undefined : listFrom)
    : []
  // A chosen day without events still gets its place in the list, so the link lands somewhere.
  const listIsComplete = !list || state.month !== null || list.totalDocs <= listEvents.length
  if (list && !state.past && state.day && !groups.some((group) => group.date === state.day)) {
    const lastShown = groups.at(-1)?.date
    const inRange = state.month ? state.day.startsWith(state.month) : state.day >= listFrom
    if (inRange && (listIsComplete || (lastShown && state.day < lastShown))) {
      groups.push({ date: state.day, events: [] })
      groups.sort((a, b) => a.date.localeCompare(b.date))
    }
  }

  // Masses: always for the selected day of the calendar; per listed day when the switch is on.
  const massDates = new Set<string>()
  if (calendar && selectedDay) massDates.add(selectedDay)
  if (!calendar && state.masses && !state.past) groups.forEach((group) => massDates.add(group.date))
  const massesByDate = new Map<string, string>()
  if (massDates.size > 0) {
    const sorted = [...massDates].sort()
    const { rules, exceptions } = await loadCelebrationRules(payload, {
      from: sorted[0],
      to: sorted.at(-1)!,
      community: state.community,
    })
    for (const [date, items] of resolveCelebrationsForDates(rules, exceptions, sorted)) {
      const summary = summarizeMasses(items)
      if (summary) massesByDate.set(date, summary)
    }
  }

  const days: AgendaDay[] = groups.map((group) => ({
    ...group,
    masses: massesByDate.get(group.date) ?? null,
  }))

  const empty = calendar ? monthEvents.length === 0 : listEvents.length === 0
  const nextEvent = empty
    ? (
        await payload.find({
          collection: 'events',
          where: { and: [{ archived: { not_equals: true } }, { startsAt: { greater_than_equal: now.toISOString() } }] },
          sort: 'startsAt',
          limit: 1,
          depth: 1,
          draft: false,
          overrideAccess: false,
        })
      ).docs[0] ?? null
    : null

  const selectedCommunity: Pick<Community, 'name' | 'slug' | 'type'> | null = state.community
    ? (communities.docs.find((item) => item.slug === state.community) ?? {
        name: state.community,
        slug: state.community,
        type: null,
      })
    : null

  // "10 eventos em dezembro": upcoming events of the month on the list, the month otherwise.
  const upcomingThisMonth = gridEvents.docs.filter((event) => {
    const start = parishDateKey(event.startsAt)
    return start.startsWith(thisMonth) && (start >= today || eventDays(event).includes(today))
  }).length
  const count = state.past
    ? { total: list?.totalDocs ?? 0, scope: 'past' as const }
    : calendar
      ? { total: monthEvents.length, scope: 'month' as const, month: displayMonth }
      : state.month
        ? { total: list?.totalDocs ?? 0, scope: 'month' as const, month: state.month }
        : displayMonth === thisMonth
          ? { total: upcomingThisMonth, scope: 'month' as const, month: thisMonth }
          : { total: list?.totalDocs ?? 0, scope: 'upcoming' as const }

  return {
    today,
    anchor,
    displayMonth,
    grid,
    eventDayKeys,
    monthEvents,
    selectedDay,
    selectedDayEvents: selectedDay ? monthEvents.filter((event) => eventDays(event).includes(selectedDay)) : [],
    selectedDayMasses: selectedDay ? (massesByDate.get(selectedDay) ?? null) : null,
    days,
    shown: listEvents.length,
    remaining: list && !state.month ? Math.max(0, list.totalDocs - listEvents.length) : 0,
    count,
    empty,
    nextEvent,
    communities: communities.docs as Community[],
    selectedCommunity,
    notices: notices.docs as Notice[],
    todayHasEvents: eventDayKeys.has(today),
  }
}
