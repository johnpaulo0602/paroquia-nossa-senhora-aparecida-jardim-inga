/**
 * /agenda state, URLs and date helpers. Pure functions only (no Payload, no React), so the
 * page, the components and the tests share one source of truth.
 *
 * Every date key is `YYYY-MM-DD` in the parish time zone (America/Sao_Paulo, UTC−3 all year).
 */
import { getParishDateParts } from './dates'
import { isEventCategory, type EventCategory } from './event-categories'

export type AgendaView = 'lista' | 'calendario'

export type AgendaState = {
  /** `YYYY-MM`. Null: the list starts today and the calendar shows the current month. */
  month: string | null
  /** `YYYY-MM-DD`, the highlighted day. */
  day: string | null
  view: AgendaView
  community: string | null
  category: EventCategory | null
  masses: boolean
  past: boolean
  page: number
}

export const defaultAgendaState: AgendaState = {
  month: null,
  day: null,
  view: 'lista',
  community: null,
  category: null,
  masses: false,
  past: false,
  page: 1,
}

type Query = Record<string, string | string[] | undefined>

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)

const monthPattern = /^\d{4}-(?:0[1-9]|1[0-2])$/
const slugPattern = /^[a-z0-9][a-z0-9-]{0,120}$/

export const isMonthKey = (value: unknown): value is string =>
  typeof value === 'string' && monthPattern.test(value)

export const isDateKey = (value: unknown): value is string => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T12:00:00.000Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

/**
 * Reads the agenda state from the query string. URLs from the old page (`periodo`,
 * `visualizacao`) come back with `redirect`: the same view at its new address, to be sent
 * with a permanent redirect so shared links keep working.
 */
export function parseAgendaQuery(query: Query, now = new Date()): { state: AgendaState; redirect: string | null } {
  const month = first(query.mes)
  const day = first(query.dia)
  const community = first(query.comunidade)?.trim().toLowerCase()
  const category = first(query.tipo)
  const page = Number(first(query.pagina))

  const state: AgendaState = {
    month: isMonthKey(month) ? month : null,
    day: isDateKey(day) ? day : null,
    view: first(query.ver) === 'calendario' ? 'calendario' : 'lista',
    community: community && slugPattern.test(community) ? community : null,
    category: isEventCategory(category) ? category : null,
    masses: first(query.missas) === '1',
    past: first(query.anteriores) === '1',
    page: Number.isInteger(page) && page > 1 && page <= 50 ? page : 1,
  }

  const period = first(query.periodo)
  const legacyView = first(query.visualizacao)
  if (period === undefined && legacyView === undefined) return { state, redirect: null }

  if (period === 'arquivo') {
    state.past = true
    state.month = null
  } else if (period === 'mes') {
    state.month = state.month ?? currentMonthKey(now)
  } else if (period === 'proximos') {
    state.month = null
  }
  if (legacyView === 'calendario') state.view = 'calendario'

  return { state, redirect: agendaHref(state) }
}

/** The canonical `/agenda` URL for a state: defaults are left out, keys in a fixed order. */
export function agendaHref(state: AgendaState, changes: Partial<AgendaState> = {}, hash?: string) {
  const next = { ...state, ...changes }
  const params = new URLSearchParams()
  if (next.month) params.set('mes', next.month)
  if (next.day) params.set('dia', next.day)
  if (next.view === 'calendario') params.set('ver', 'calendario')
  if (next.community) params.set('comunidade', next.community)
  if (next.category) params.set('tipo', next.category)
  if (next.masses) params.set('missas', '1')
  if (next.past) params.set('anteriores', '1')
  if (next.page > 1) params.set('pagina', String(next.page))
  const query = params.toString()
  return `/agenda${query ? `?${query}` : ''}${hash ? `#${hash}` : ''}`
}

/** Number of filters a visitor chose (shown on the mobile "Filtros" button). */
export const activeFilterCount = (state: AgendaState) =>
  [state.community, state.category, state.masses].filter(Boolean).length

// ── Dates ────────────────────────────────────────────────────────────────────

const pad = (value: number) => String(value).padStart(2, '0')
const noon = (key: string) => new Date(`${key}T12:00:00.000Z`)

export const parishDateKey = (value: Date | string) => {
  const parts = getParishDateParts(value)
  return `${parts.year}-${pad(parts.month)}-${pad(parts.day)}`
}

export const currentMonthKey = (now = new Date()) => parishDateKey(now).slice(0, 7)

export const addDays = (key: string, amount: number) => {
  const date = noon(key)
  date.setUTCDate(date.getUTCDate() + amount)
  return date.toISOString().slice(0, 10)
}

export const shiftMonthKey = (month: string, amount: number) => {
  const [year, monthNumber] = month.split('-').map(Number)
  return new Date(Date.UTC(year, monthNumber - 1 + amount, 1, 12)).toISOString().slice(0, 7)
}

/** 0 = Sunday. */
export const weekdayOf = (key: string) => noon(key).getUTCDay()

/** Midnight at the start of a parish day, as an instant. */
export const parishDayStart = (key: string) => new Date(`${key}T00:00:00.000-03:00`)

export const monthStart = (month: string) => `${month}-01`
export const monthEnd = (month: string) => addDays(`${shiftMonthKey(month, 1)}-01`, -1)

export type GridDay = { key: string; day: number; inMonth: boolean }

/** The month as full Sunday-to-Saturday weeks, with the neighbouring months' days around it. */
export function monthGrid(month: string): GridDay[][] {
  const firstDay = monthStart(month)
  const lastDay = monthEnd(month)
  const weeks: GridDay[][] = []
  let cursor = addDays(firstDay, -weekdayOf(firstDay))
  while (cursor <= lastDay) {
    const week: GridDay[] = []
    for (let index = 0; index < 7; index++) {
      week.push({ key: cursor, day: Number(cursor.slice(8)), inMonth: cursor.slice(0, 7) === month })
      cursor = addDays(cursor, 1)
    }
    weeks.push(week)
  }
  return weeks
}

/** The Sunday-to-Saturday week that holds `key`. */
export const weekOf = (key: string) => {
  const sunday = addDays(key, -weekdayOf(key))
  return Array.from({ length: 7 }, (_, index) => addDays(sunday, index))
}

// ── Labels (pt-BR) ───────────────────────────────────────────────────────────

export const weekdayNames = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado']
export const weekdayShort = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
export const monthNames = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']

const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)

/** "dezembro" */
export const monthName = (month: string) => monthNames[Number(month.slice(5, 7)) - 1]
/** "Dezembro 2026" */
export const monthTitle = (month: string) => `${capitalize(monthName(month))} ${month.slice(0, 4)}`
/** "8 de dezembro" */
export const dayAndMonth = (key: string) => `${Number(key.slice(8))} de ${monthName(key.slice(0, 7))}`
/** "24/12" */
export const shortDate = (key: string) => `${key.slice(8)}/${key.slice(5, 7)}`
/** "Terça-feira, 8 de dezembro" */
export const dayHeading = (key: string) => `${weekdayNames[weekdayOf(key)]}, ${dayAndMonth(key)}`
/** "hoje" | "amanhã" | null */
export const relativeDay = (key: string, today: string) =>
  key === today ? 'hoje' : key === addDays(today, 1) ? 'amanhã' : null

/** "19:30" → "19h30", "07:00" → "7h" */
export const formatHour = (time: string) => {
  const [hour, minute] = time.split(':')
  return `${Number(hour)}h${minute && minute !== '00' ? minute : ''}`
}

/** An instant's parish time as "19h30". */
export const parishHour = (value: Date | string) => {
  const parts = getParishDateParts(value)
  return formatHour(`${pad(parts.hour)}:${pad(parts.minute)}`)
}

/** Accessible name of a day link: "8 de dezembro, hoje, com eventos". */
export const dayLabel = (key: string, { today, hasEvents }: { today: string; hasEvents: boolean }) =>
  [dayAndMonth(key), key === today ? 'hoje' : null, hasEvents ? 'com eventos' : null].filter(Boolean).join(', ')

// ── Events by day ────────────────────────────────────────────────────────────

export type DatedEvent = { startsAt: string; endsAt?: string | null }

/** Every parish day an event covers, start to end (capped at 62 days). */
const TWELVE_HOURS = 12 * 60 * 60 * 1000

export const eventDays = (event: DatedEvent) => {
  const start = parishDateKey(event.startsAt)
  const endsAt = event.endsAt ? new Date(event.endsAt).getTime() : null
  // A short event that crosses midnight (22h–0h30) still belongs to the day it starts.
  const short = endsAt === null || endsAt - new Date(event.startsAt).getTime() < TWELVE_HOURS
  const end = short ? start : parishDateKey(new Date(endsAt - 1))
  const days = [start]
  while (days.length < 62 && days.at(-1)! < end) days.push(addDays(days.at(-1)!, 1))
  return days
}

/** Days in [from, to] with at least one event. */
export function daysWithEvents(events: DatedEvent[], from: string, to: string) {
  const days = new Set<string>()
  for (const event of events) {
    for (const day of eventDays(event)) if (day >= from && day <= to) days.add(day)
  }
  return days
}

/**
 * Groups events under the parish day they start on, in order. An event that began before
 * `from` (still running) is listed under `from`.
 */
export function groupEventsByDay<T extends DatedEvent>(events: T[], from?: string) {
  const groups: { date: string; events: T[] }[] = []
  const byDate = new Map<string, T[]>()
  for (const event of events) {
    const start = parishDateKey(event.startsAt)
    const date = from && start < from ? from : start
    const list = byDate.get(date)
    if (list) list.push(event)
    else {
      const created = [event]
      byDate.set(date, created)
      groups.push({ date, events: created })
    }
  }
  return groups.sort((a, b) => a.date.localeCompare(b.date))
}

/** Events that happen on one day (multi-day events included on each day they cover). */
export const eventsOnDay = <T extends DatedEvent>(events: T[], key: string) =>
  events.filter((event) => eventDays(event).includes(key))

/** Grouped by `date` descending, for the "earlier events" list. */
export const groupEventsByDayDescending = <T extends DatedEvent>(events: T[]) =>
  groupEventsByDay(events).reverse()

/** "até 21h" on the same day, "até 24/12" across days, null without an end. */
export function untilLabel(event: DatedEvent) {
  if (!event.endsAt) return null
  const days = eventDays(event)
  if (days.length > 1) return `até ${shortDate(days.at(-1)!)}`
  return `até ${parishHour(event.endsAt)}`
}
