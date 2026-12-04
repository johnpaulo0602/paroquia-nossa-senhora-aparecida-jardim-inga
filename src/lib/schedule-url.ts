/**
 * /horarios state and URLs. Pure functions (no Payload, no React), shared by the page, the
 * components and the tests.
 */
import { addDays, isDateKey } from './agenda'
import { nextDateOnWeekday, type CelebrationType } from './schedule'

export type ScheduleTab = 'missas' | 'confissoes' | 'adoracao'
export type ScheduleView = 'dia' | 'capela'

export type ScheduleState = {
  /** `YYYY-MM-DD`; null = today. */
  day: string | null
  tab: ScheduleTab
  /** Phone layout: day by day or chapel by chapel. */
  view: ScheduleView
  /** Chapel open in the "Por capela" list. */
  chapel: string | null
  /** Celebration shown in the details dialog: a rule id or `extra-<id>`. */
  celebration: string | null
  /** Date of that celebration; null = the weekly rule ("toda sexta"). */
  date: string | null
}

export const defaultScheduleState: ScheduleState = {
  day: null,
  tab: 'missas',
  view: 'dia',
  chapel: null,
  celebration: null,
  date: null,
}

export const tabTypes: Record<ScheduleTab, CelebrationType> = {
  missas: 'mass',
  confissoes: 'confession',
  adoracao: 'adoration',
}

export const tabLabels: Record<ScheduleTab, string> = {
  missas: 'Missas',
  confissoes: 'Confissões',
  adoracao: 'Adoração',
}

export const scheduleTabs = Object.keys(tabLabels) as ScheduleTab[]

type Query = Record<string, string | string[] | undefined>

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)
const slugPattern = /^[a-z0-9][a-z0-9-]{0,120}$/
const celebrationPattern = /^(?:extra-)?\d{1,12}$/

/** A date the page accepts: up to a year back or ahead of today. */
const withinRange = (key: string, today: string) => key >= addDays(today, -366) && key <= addDays(today, 366)

/**
 * Reads the state from the query string. Links to the old page (`?comunidade=`, `?dia=sunday`,
 * `?periodo=`) come back with `redirect`: the same content at its new address, to be sent with
 * a permanent redirect so shared links keep working.
 */
export function parseScheduleQuery(query: Query, today: string): { state: ScheduleState; redirect: string | null } {
  const day = first(query.dia)
  const tab = first(query.tipo)
  const chapel = first(query.capela)?.trim().toLowerCase()
  const celebration = first(query.missa)
  const date = first(query.data)

  const state: ScheduleState = {
    day: isDateKey(day) && withinRange(day, today) ? day : null,
    tab: scheduleTabs.includes(tab as ScheduleTab) ? (tab as ScheduleTab) : 'missas',
    view: first(query.ver) === 'capela' ? 'capela' : 'dia',
    chapel: chapel && slugPattern.test(chapel) ? chapel : null,
    celebration: celebration && celebrationPattern.test(celebration) ? celebration : null,
    date: isDateKey(date) && withinRange(date, today) ? date : null,
  }
  if (!state.celebration) state.date = null
  if (state.day === today) state.day = null

  const legacyCommunity = first(query.comunidade)?.trim().toLowerCase()
  const legacyWeekday = day && !isDateKey(day) ? nextDateOnWeekday(today, day) : null
  const legacyPeriod = first(query.periodo)
  if (legacyCommunity === undefined && !legacyWeekday && legacyPeriod === undefined) {
    return { state, redirect: null }
  }

  if (legacyCommunity && slugPattern.test(legacyCommunity)) {
    state.view = 'capela'
    state.chapel = legacyCommunity
  }
  if (legacyWeekday) state.day = legacyWeekday === today ? null : legacyWeekday

  return { state, redirect: scheduleHref(state) }
}

/** The canonical `/horarios` URL for a state: defaults left out, keys in a fixed order. */
export function scheduleHref(state: ScheduleState, changes: Partial<ScheduleState> = {}, hash?: string) {
  const next = { ...state, ...changes }
  const params = new URLSearchParams()
  if (next.day) params.set('dia', next.day)
  if (next.tab !== 'missas') params.set('tipo', next.tab)
  if (next.view === 'capela') params.set('ver', 'capela')
  if (next.chapel) params.set('capela', next.chapel)
  if (next.celebration) {
    params.set('missa', next.celebration)
    if (next.date) params.set('data', next.date)
  }
  const search = params.toString()
  return `/horarios${search ? `?${search}` : ''}${hash ? `#${hash}` : ''}`
}

/** The details dialog's URL for one celebration (on a date, or the weekly rule). */
export const celebrationHref = (state: ScheduleState, celebration: string, date: string | null) =>
  scheduleHref(state, { celebration, date })

/** The page without the dialog. */
export const closeDialogHref = (state: ScheduleState) => scheduleHref(state, { celebration: null, date: null })

/** `/horarios/ics?missa=…&data=…` */
export const celebrationICSHref = (celebration: string, date: string | null) =>
  `/horarios/ics?missa=${encodeURIComponent(celebration)}${date ? `&data=${date}` : ''}`
