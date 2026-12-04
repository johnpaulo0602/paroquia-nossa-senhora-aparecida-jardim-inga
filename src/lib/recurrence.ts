/**
 * Recurring events: the rule an editor fills in the CMS ("toda terça, das 19h30 às 21h")
 * and every date it produces. Pure functions only (no Payload, no React), so the CMS hooks,
 * the admin preview, the agenda, the event page and the .ics share one source of truth.
 *
 * Date keys are `YYYY-MM-DD` and times `HH:mm`, both in the parish time zone
 * (America/Sao_Paulo, UTC−3 all year, no daylight saving since 2019).
 */

export const weekdayValues = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const
export type Weekday = (typeof weekdayValues)[number]

export const repeatValues = ['none', 'daily', 'weekly', 'biweekly', 'monthly'] as const
export type RepeatFrequency = (typeof repeatValues)[number]

export const monthlyModeValues = ['dayOfMonth', 'weekdayOfMonth', 'lastWeekdayOfMonth'] as const
export type MonthlyMode = (typeof monthlyModeValues)[number]

export type EventSchedule = {
  /** First day (`YYYY-MM-DD` or an ISO date from the CMS). */
  startDate?: string | null
  startTime?: string | null
  endTime?: string | null
  /** The event lasts more than one day (retreat, festival). */
  multiDay?: boolean | null
  /** Last day of the first occurrence, when `multiDay`. */
  endDate?: string | null
  repeat?: RepeatFrequency | null
  weekdays?: Weekday[] | null
  monthlyMode?: MonthlyMode | null
  repeatUntil?: string | null
  skipDates?: { date?: string | null }[] | null
}

/** Never generate more than this many dates for one event in one call. */
const MAX_OCCURRENCES = 1500
/** A series without "Repetir até" is stored as ending here, so range queries stay simple. */
export const OPEN_ENDED = '2100-01-01T00:00:00.000Z'

const noon = (key: string) => new Date(`${key}T12:00:00.000Z`)

/** `YYYY-MM-DD` from a date key or a CMS date (stored as an ISO instant around noon). */
export const dateOnly = (value: string | null | undefined) =>
  typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value) ? value.slice(0, 10) : null

export const isTime = (value: unknown): value is string =>
  typeof value === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)

const addDays = (key: string, amount: number) => {
  const date = noon(key)
  date.setUTCDate(date.getUTCDate() + amount)
  return date.toISOString().slice(0, 10)
}

const daysBetween = (from: string, to: string) => Math.round((noon(to).getTime() - noon(from).getTime()) / 86_400_000)

const weekdayIndex = (key: string) => noon(key).getUTCDay()
const weekdayOf = (key: string): Weekday => weekdayValues[weekdayIndex(key)]

/** The parish day of an instant (UTC−3). */
const parishKey = (now: Date) => new Date(now.getTime() - 3 * 3_600_000).toISOString().slice(0, 10)

/** The instant of a parish date and time. */
export const parishInstant = (key: string, time: string) => new Date(`${key}T${time}:00.000-03:00`)

/** Which week of the month a day falls in: 1 for days 1–7, 2 for 8–14… */
export const weekOfMonth = (key: string) => Math.ceil(Number(key.slice(8, 10)) / 7)

/** The day is the last of its weekday in the month (no same weekday 7 days later). */
export const isLastWeekdayOfMonth = (key: string) => addDays(key, 7).slice(0, 7) !== key.slice(0, 7)

/** Normalised rule, or null when the date or the times are missing. */
export function normalizeSchedule(schedule: EventSchedule) {
  const startDate = dateOnly(schedule.startDate)
  if (!startDate || !isTime(schedule.startTime) || !isTime(schedule.endTime)) return null
  const endDate = schedule.multiDay ? dateOnly(schedule.endDate) : null
  const repeat: RepeatFrequency = repeatValues.includes(schedule.repeat as RepeatFrequency)
    ? (schedule.repeat as RepeatFrequency)
    : 'none'
  const chosenWeekdays = (schedule.weekdays ?? []).filter((day): day is Weekday => weekdayValues.includes(day))
  return {
    startDate,
    startTime: schedule.startTime,
    endTime: schedule.endTime,
    /** Days from an occurrence's first day to its last (0 for a same-day event). */
    spanDays: endDate && endDate > startDate ? daysBetween(startDate, endDate) : 0,
    repeat,
    weekdays: chosenWeekdays.length ? weekdayValues.filter((day) => chosenWeekdays.includes(day)) : [weekdayOf(startDate)],
    monthlyMode: (monthlyModeValues.includes(schedule.monthlyMode as MonthlyMode)
      ? schedule.monthlyMode
      : 'weekdayOfMonth') as MonthlyMode,
    repeatUntil: repeat === 'none' ? null : dateOnly(schedule.repeatUntil),
    skip: new Set((schedule.skipDates ?? []).map((item) => dateOnly(item?.date)).filter(Boolean) as string[]),
  }
}

type Normalized = NonNullable<ReturnType<typeof normalizeSchedule>>

const matchesMonthly = (rule: Normalized, key: string) => {
  const anchor = rule.startDate
  if (rule.monthlyMode === 'dayOfMonth') return key.slice(8, 10) === anchor.slice(8, 10)
  if (weekdayIndex(key) !== weekdayIndex(anchor)) return false
  if (rule.monthlyMode === 'lastWeekdayOfMonth') return isLastWeekdayOfMonth(key)
  return weekOfMonth(key) === weekOfMonth(anchor)
}

const matches = (rule: Normalized, key: string) => {
  switch (rule.repeat) {
    case 'none':
      return key === rule.startDate
    case 'daily':
      return true
    case 'weekly':
      return rule.weekdays.includes(weekdayOf(key))
    case 'biweekly': {
      // Weeks run Sunday to Saturday; every other week, counting from the week of the first day.
      const firstSunday = addDays(rule.startDate, -weekdayIndex(rule.startDate))
      const weeks = Math.floor(daysBetween(firstSunday, key) / 7)
      return weeks % 2 === 0 && rule.weekdays.includes(weekdayOf(key))
    }
    case 'monthly':
      return matchesMonthly(rule, key)
  }
}

/**
 * The first day of every occurrence that starts in [from, to] (inclusive), in order.
 * Skipped days and days after "Repetir até" are left out.
 */
export function occurrenceDates(schedule: EventSchedule, from: string, to: string): string[] {
  const rule = normalizeSchedule(schedule)
  if (!rule) return []
  const start = from > rule.startDate ? from : rule.startDate
  const end = rule.repeatUntil && rule.repeatUntil < to ? rule.repeatUntil : to
  if (rule.repeat === 'none') return start === rule.startDate && rule.startDate <= end && !rule.skip.has(rule.startDate) ? [rule.startDate] : []

  const dates: string[] = []
  for (let key = start; key <= end && dates.length < MAX_OCCURRENCES; key = addDays(key, 1)) {
    if (matches(rule, key) && !rule.skip.has(key)) dates.push(key)
  }
  return dates
}

export type OccurrenceTimes = { date: string; startsAt: string; endsAt: string }

/** Start and end instants of the occurrence that begins on `date`. */
export function occurrenceTimes(schedule: EventSchedule, date: string): OccurrenceTimes | null {
  const rule = normalizeSchedule(schedule)
  if (!rule) return null
  return {
    date,
    startsAt: parishInstant(date, rule.startTime).toISOString(),
    endsAt: parishInstant(addDays(date, rule.spanDays), rule.endTime).toISOString(),
  }
}

/** Occurrences that overlap the parish days [from, to] (an occurrence still running on `from` counts). */
export function occurrencesBetween(schedule: EventSchedule, from: string, to: string): OccurrenceTimes[] {
  const rule = normalizeSchedule(schedule)
  if (!rule) return []
  const rangeStart = parishInstant(from, '00:00').getTime()
  return occurrenceDates(schedule, addDays(from, -rule.spanDays), to)
    .map((date) => occurrenceTimes(schedule, date)!)
    .filter((occurrence) => new Date(occurrence.endsAt).getTime() > rangeStart)
}

/** The next `count` occurrences that have not ended by `now`. */
export function upcomingOccurrences(schedule: EventSchedule, now: Date, count: number, horizonDays = 800) {
  const today = parishKey(now)
  return occurrencesBetween(schedule, today, addDays(today, horizonDays))
    .filter((occurrence) => new Date(occurrence.endsAt).getTime() > now.getTime())
    .slice(0, count)
}


/**
 * The values stored on the event for querying: the first occurrence (`startsAt`/`endsAt`) and
 * when the last one ends (`seriesEndsAt`, far in the future when the series has no end).
 */
export function seriesBounds(schedule: EventSchedule) {
  const rule = normalizeSchedule(schedule)
  if (!rule) return null
  const firstDay = occurrenceDates(schedule, rule.startDate, addDays(rule.startDate, 800))[0]
  if (!firstDay) return null
  const first = occurrenceTimes(schedule, firstDay)!
  if (rule.repeat === 'none') return { startsAt: first.startsAt, endsAt: first.endsAt, seriesEndsAt: first.endsAt }
  if (!rule.repeatUntil) return { startsAt: first.startsAt, endsAt: first.endsAt, seriesEndsAt: OPEN_ENDED }
  const lastDay = occurrenceDates(schedule, rule.startDate, rule.repeatUntil).at(-1) ?? firstDay
  return { startsAt: first.startsAt, endsAt: first.endsAt, seriesEndsAt: occurrenceTimes(schedule, lastDay)!.endsAt }
}

/** Problems with the rule, in words an editor understands (empty when it is fine). */
export function scheduleErrors(schedule: EventSchedule): string[] {
  const errors: string[] = []
  const startDate = dateOnly(schedule.startDate)
  const endDate = dateOnly(schedule.endDate)
  const multiDay = Boolean(schedule.multiDay)
  if (!startDate) errors.push('Escolha o dia do evento.')
  if (!isTime(schedule.startTime)) errors.push('Escolha o horário de início.')
  if (!isTime(schedule.endTime)) errors.push('Escolha o horário de término.')
  if (errors.length) return errors

  if (multiDay) {
    if (!endDate) errors.push('Escolha o último dia do evento.')
    else if (endDate <= startDate!) errors.push('O último dia precisa ser depois do primeiro. Se o evento acaba no mesmo dia, desmarque "Dura mais de um dia".')
  } else if (schedule.endTime! <= schedule.startTime!) {
    errors.push('O horário de término precisa ser depois do início. Se o evento passa da meia-noite, marque "Dura mais de um dia".')
  }

  const repeat = schedule.repeat ?? 'none'
  const until = dateOnly(schedule.repeatUntil)
  if (repeat !== 'none' && until && until < startDate!) errors.push('"Repetir até" precisa ser depois do primeiro dia.')

  const span = multiDay && endDate && endDate > startDate! ? daysBetween(startDate!, endDate) : 0
  const gap = { none: Infinity, daily: 1, weekly: 7, biweekly: 7, monthly: 28 }[repeat]
  const weekdays = schedule.weekdays?.length ?? 0
  const tightGap = (repeat === 'weekly' || repeat === 'biweekly') && weekdays > 1 ? 1 : gap
  if (span >= tightGap) errors.push('Um evento de vários dias não pode se repetir antes de terminar. Diminua a duração ou escolha uma repetição mais espaçada.')

  if (repeat !== 'none' && errors.length === 0 && !seriesBounds(schedule)) {
    errors.push('Com essa repetição o evento não acontece em nenhum dia. Confira os dias escolhidos.')
  }
  return errors
}

// ── Words (pt-BR) ────────────────────────────────────────────────────────────

const weekdayNames: Record<Weekday, string> = {
  sunday: 'domingo',
  monday: 'segunda-feira',
  tuesday: 'terça-feira',
  wednesday: 'quarta-feira',
  thursday: 'quinta-feira',
  friday: 'sexta-feira',
  saturday: 'sábado',
}
const weekdayShortNames: Record<Weekday, string> = {
  sunday: 'domingo',
  monday: 'segunda',
  tuesday: 'terça',
  wednesday: 'quarta',
  thursday: 'quinta',
  friday: 'sexta',
  saturday: 'sábado',
}
const ordinals = ['1º', '2º', '3º', '4º', '5º']
const ordinalsFeminine = ['1ª', '2ª', '3ª', '4ª', '5ª']

const isMasculine = (day: Weekday) => day === 'sunday' || day === 'saturday'
/** "toda terça-feira", "todo sábado" */
const every = (day: Weekday) => `${isMasculine(day) ? 'todo' : 'toda'} ${weekdayNames[day]}`

const joinWords = (items: string[]) =>
  items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} e ${items.at(-1)}`

/** "19:30" → "19h30", "07:00" → "7h" */
export const hourLabel = (time: string) => {
  const [hour, minute] = time.split(':')
  return `${Number(hour)}h${minute && minute !== '00' ? minute : ''}`
}

/** "08/12/2026" */
export const shortDateLabel = (key: string) => `${key.slice(8, 10)}/${key.slice(5, 7)}/${key.slice(0, 4)}`

/** "ter., 8/12" */
export const occurrenceLabel = (key: string) =>
  `${weekdayShortNames[weekdayOf(key)].slice(0, 3)}, ${Number(key.slice(8, 10))}/${key.slice(5, 7)}`

const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)

/** How often it repeats, or null for a one-time event: "Toda terça-feira", "Todo 1º sábado do mês". */
export function repeatLabel(schedule: EventSchedule): string | null {
  const rule = normalizeSchedule(schedule)
  if (!rule || rule.repeat === 'none') return null
  const day = weekdayOf(rule.startDate)
  switch (rule.repeat) {
    case 'daily':
      return 'Todos os dias'
    case 'weekly':
      return rule.weekdays.length === 1
        ? capitalize(every(rule.weekdays[0]))
        : `Toda semana: ${joinWords(rule.weekdays.map((item) => weekdayShortNames[item]))}`
    case 'biweekly':
      return `A cada 15 dias: ${joinWords(rule.weekdays.map((item) => weekdayShortNames[item]))}`
    case 'monthly':
      if (rule.monthlyMode === 'dayOfMonth') return `Todo dia ${Number(rule.startDate.slice(8, 10))} do mês`
      if (rule.monthlyMode === 'lastWeekdayOfMonth') return `${isMasculine(day) ? 'Todo último' : 'Toda última'} ${weekdayNames[day]} do mês`
      return `${isMasculine(day) ? 'Todo' : 'Toda'} ${(isMasculine(day) ? ordinals : ordinalsFeminine)[weekOfMonth(rule.startDate) - 1]} ${weekdayNames[day]} do mês`
  }
}

/** "das 19h30 às 21h" or, across days, "das 19h do primeiro dia às 12h do último". */
export function timeRangeLabel(schedule: EventSchedule) {
  const rule = normalizeSchedule(schedule)
  if (!rule) return null
  if (rule.spanDays === 0) return `das ${hourLabel(rule.startTime)} às ${hourLabel(rule.endTime)}`
  return `das ${hourLabel(rule.startTime)} do primeiro dia às ${hourLabel(rule.endTime)} do último`
}

/**
 * One line that says everything, used in the CMS list and the event page:
 * "Toda terça-feira, das 19h30 às 21h · a partir de 08/12/2026, até 30/06/2027".
 */
export function scheduleSummary(schedule: EventSchedule): string | null {
  const rule = normalizeSchedule(schedule)
  if (!rule) return null
  const time = timeRangeLabel(schedule)
  const repeat = repeatLabel(schedule)
  if (!repeat) {
    const end = rule.spanDays ? ` a ${shortDateLabel(addDays(rule.startDate, rule.spanDays))}` : ''
    return `${shortDateLabel(rule.startDate)}${end}, ${time}`
  }
  const span = rule.spanDays ? ` (${rule.spanDays + 1} dias)` : ''
  const bounds = [`a partir de ${shortDateLabel(rule.startDate)}`]
  if (rule.repeatUntil) bounds.push(`até ${shortDateLabel(rule.repeatUntil)}`)
  return `${repeat}${span}, ${time} · ${bounds.join(', ')}`
}

// ── iCalendar ───────────────────────────────────────────────────────────────

const icsWeekdays: Record<Weekday, string> = {
  sunday: 'SU',
  monday: 'MO',
  tuesday: 'TU',
  wednesday: 'WE',
  thursday: 'TH',
  friday: 'FR',
  saturday: 'SA',
}

/** Local date-time for `DTSTART;TZID=America/Sao_Paulo:` — "20261208T193000". */
export const icsLocal = (key: string, time: string) => `${key.replace(/-/g, '')}T${time.replace(':', '')}00`

/** RRULE and EXDATE values for a recurring event, or null for a one-time event. */
export function icsRecurrence(schedule: EventSchedule) {
  const rule = normalizeSchedule(schedule)
  if (!rule || rule.repeat === 'none') return null
  const byDay = rule.weekdays.map((day) => icsWeekdays[day]).join(',')
  const anchorDay = icsWeekdays[weekdayOf(rule.startDate)]
  const parts = {
    daily: ['FREQ=DAILY'],
    weekly: ['FREQ=WEEKLY', `BYDAY=${byDay}`],
    biweekly: ['FREQ=WEEKLY', 'INTERVAL=2', 'WKST=SU', `BYDAY=${byDay}`],
    monthly:
      rule.monthlyMode === 'dayOfMonth'
        ? ['FREQ=MONTHLY', `BYMONTHDAY=${Number(rule.startDate.slice(8, 10))}`]
        : rule.monthlyMode === 'lastWeekdayOfMonth'
          ? ['FREQ=MONTHLY', `BYDAY=-1${anchorDay}`]
          : ['FREQ=MONTHLY', `BYDAY=${weekOfMonth(rule.startDate)}${anchorDay}`],
  }[rule.repeat]
  if (rule.repeatUntil) {
    // The end of "Repetir até" in Brasília, written in UTC as RFC 5545 requires.
    const until = parishInstant(addDays(rule.repeatUntil, 1), '00:00').getTime() - 1000
    parts.push(`UNTIL=${new Date(until).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`)
  }
  return {
    rrule: parts.join(';'),
    exdates: [...rule.skip].sort((a, b) => a.localeCompare(b)).map((key) => icsLocal(key, rule.startTime)),
  }
}
