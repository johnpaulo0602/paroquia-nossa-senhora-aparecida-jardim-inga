/**
 * Weekly celebration rules (Celebrations) plus day exceptions (CelebrationExceptions), resolved
 * into what happens on each day. Pure functions only: /horarios, the home, the agenda, the
 * .ics routes and the tests share them.
 *
 * Dates are `YYYY-MM-DD` and times `HH:mm`, both in the parish time zone (America/Sao_Paulo).
 */
import { addDays, dayAndMonth, weekdayNames, weekdayOf, weekdayShort } from './agenda'

export const weekdays = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const

export type CelebrationType = 'mass' | 'confession' | 'adoration' | 'other'
export type CelebrationStatus = 'regular' | 'extra' | 'changed' | 'cancelled'
type Origin = 'official' | 'research' | 'archive' | 'demonstration' | null

export type CommunityLike = {
  id: number | string
  name?: string | null
  slug?: string | null
  type?: string | null
  region?: string | null
}
type Relation = number | string | CommunityLike

export type CelebrationRule = {
  id: number | string
  title: string
  celebrationType?: CelebrationType | null
  community: Relation
  weekday: string
  /** 'every' (or empty) for every week; 'first'…'fourth' or 'last' for once a month. */
  monthWeek?: string | null
  time: string
  endTime?: string | null
  validFrom?: string | null
  validTo?: string | null
  active?: boolean | null
  notes?: string | null
  origin?: Origin
}

export type CelebrationException = {
  id: number | string
  title: string
  celebration?: number | string | { id: number | string } | null
  community: Relation
  date: string
  exceptionType: 'cancellation' | 'change' | 'extra' | 'feast'
  newTime?: string | null
  reason?: string | null
  feastName?: string | null
  origin?: Origin
}

export type DayCelebration = {
  /** Stable id for URLs (`?missa=`): the rule id, or `extra-<id>` for an extra celebration. */
  id: string
  date: string
  time: string
  endTime: string | null
  /** The usual time, when this day's time changed. */
  previousTime: string | null
  status: CelebrationStatus
  feastName: string | null
  /** The rule's title, or the extra celebration's own title ("Missa solene"). */
  title: string
  celebrationType: CelebrationType
  community: Relation
  /** The weekly rule behind it (null for an extra celebration). */
  celebration: CelebrationRule | null
  /** The exception that changed it, if any (the feast exception when only a feast applies). */
  exception: CelebrationException | null
  /** The explanation for the faithful written on the exception. */
  reason: string | null
  origin: Origin
}

export const celebrationTypeLabels: Record<CelebrationType, string> = {
  mass: 'Santa Missa',
  confession: 'Confissão',
  adoration: 'Adoração',
  other: 'Celebração',
}

const relationID = (relation: Relation | CelebrationException['celebration'] | null | undefined) =>
  relation && typeof relation === 'object' ? relation.id : relation

const sameID = (a: unknown, b: unknown) => a !== null && a !== undefined && String(a) === String(b)

export const communityOf = (relation: Relation | null | undefined): CommunityLike | null =>
  relation && typeof relation === 'object' ? relation : null

const dateOnly = (value: string) => value.slice(0, 10)

export const ruleValidOn = (rule: CelebrationRule, date: string) =>
  rule.active !== false &&
  (!rule.validFrom || dateOnly(rule.validFrom) <= date) &&
  (!rule.validTo || dateOnly(rule.validTo) >= date)

const monthWeeks = ['first', 'second', 'third', 'fourth'] as const

/** The rule repeats once a month (its weekday in one week of the month), not every week. */
export const isMonthly = (rule: Pick<CelebrationRule, 'monthWeek'>) =>
  rule.monthWeek === 'last' || monthWeeks.includes(rule.monthWeek as (typeof monthWeeks)[number])

/** The rule takes place on this date: its weekday and, for a monthly rule, its week of the month. */
export const ruleFallsOn = (rule: Pick<CelebrationRule, 'weekday' | 'monthWeek'>, date: string) => {
  if (rule.weekday !== weekdays[weekdayOf(date)]) return false
  if (rule.monthWeek === 'last') return addDays(date, 7).slice(0, 7) !== date.slice(0, 7)
  const week = monthWeeks.indexOf(rule.monthWeek as (typeof monthWeeks)[number])
  return week < 0 || Math.ceil(Number(date.slice(8, 10)) / 7) === week + 1
}

const ordinalWords = { first: 'primeiro', second: 'segundo', third: 'terceiro', fourth: 'quarto', last: 'último' } as const
const ordinalShort = { first: '1º', second: '2º', third: '3º', fourth: '4º', last: 'último' } as const
const feminine = (word: string) => word.replace(/o$/, 'a')

/** "todo sábado", or "todo primeiro sábado do mês" / "toda última sexta do mês" for a monthly rule. */
export const everyRule = (rule: Pick<CelebrationRule, 'weekday' | 'monthWeek'>) => {
  const index = weekdays.indexOf(rule.weekday as (typeof weekdays)[number])
  if (!isMonthly(rule)) return everyWeekday(index)
  const masculine = index === 0 || index === 6
  const ordinal = ordinalWords[rule.monthWeek as keyof typeof ordinalWords]
  return `${masculine ? 'todo' : 'toda'} ${masculine ? ordinal : feminine(ordinal)} ${weekdayWords[index]} do mês`
}

/** Short tag for a monthly rule on the weekly grid ("1º do mês", "último do mês"), else null. */
export const monthWeekTag = (rule: Pick<CelebrationRule, 'weekday' | 'monthWeek'>) => {
  if (!isMonthly(rule)) return null
  const masculine = rule.weekday === 'sunday' || rule.weekday === 'saturday'
  const short = ordinalShort[rule.monthWeek as keyof typeof ordinalShort]
  return `${masculine ? short : short.replace('º', 'ª').replace(/o$/, 'a')} do mês`
}

const minutes = (time: string) => {
  const [hour, minute] = time.split(':').map(Number)
  return hour * 60 + minute
}

const fromMinutes = (total: number) => {
  const clamped = Math.max(0, Math.min(total, 23 * 60 + 59))
  return `${String(Math.floor(clamped / 60)).padStart(2, '0')}:${String(clamped % 60).padStart(2, '0')}`
}

const matchesType = (type: CelebrationType, wanted?: CelebrationType | null) => !wanted || type === wanted

/**
 * Everything that happens on one day, exceptions applied: regular celebrations, changed
 * times (with the usual one in `previousTime`), extra celebrations, feasts and cancellations.
 * Cancelled celebrations stay in the list with `status: 'cancelled'` so the page can say so.
 */
export function getCelebrationsForDay(
  date: string,
  {
    rules,
    exceptions,
    type,
  }: { rules: CelebrationRule[]; exceptions: CelebrationException[]; type?: CelebrationType | null },
): DayCelebration[] {
  const daily = exceptions.filter((exception) => dateOnly(exception.date) === date)

  const regular = rules
    .filter((rule) => ruleFallsOn(rule, date) && ruleValidOn(rule, date))
    .filter((rule) => matchesType(rule.celebrationType || 'other', type))
    .map((rule): DayCelebration => {
      const own = daily.filter(
        (item) => item.exceptionType !== 'extra' && sameID(relationID(item.celebration), rule.id),
      )
      const cancellation = own.find((item) => item.exceptionType === 'cancellation')
      const change = own.find((item) => item.exceptionType === 'change' && item.newTime)
      // A feast without a chosen time applies to every celebration of its community that day.
      const communityFeast = daily.find(
        (item) =>
          item.exceptionType === 'feast' &&
          !relationID(item.celebration) &&
          sameID(relationID(item.community), relationID(rule.community)),
      )
      const feastSource = own.find((item) => item.feastName?.trim()) ?? communityFeast
      const main = cancellation ?? change ?? own.find((item) => item.exceptionType === 'feast') ?? communityFeast

      const changed = !cancellation && change?.newTime && change.newTime !== rule.time ? change.newTime : null
      const shift = changed ? minutes(changed) - minutes(rule.time) : 0

      return {
        id: String(rule.id),
        date,
        time: changed ?? rule.time,
        endTime: rule.endTime ? fromMinutes(minutes(rule.endTime) + shift) : null,
        previousTime: changed ? rule.time : null,
        status: cancellation ? 'cancelled' : changed ? 'changed' : 'regular',
        feastName: feastSource?.feastName?.trim() || null,
        title: rule.title,
        celebrationType: rule.celebrationType || 'other',
        community: rule.community,
        celebration: rule,
        exception: main ?? null,
        reason: main?.reason?.trim() || null,
        origin: rule.origin ?? null,
      }
    })

  // An extra celebration has no type of its own: it counts as a mass.
  const extras = matchesType('mass', type)
    ? daily
        .filter((exception) => exception.exceptionType === 'extra' && exception.newTime)
        .map(
          (exception): DayCelebration => ({
            id: `extra-${exception.id}`,
            date,
            time: exception.newTime!,
            endTime: null,
            previousTime: null,
            status: 'extra',
            feastName: exception.feastName?.trim() || null,
            title: exception.title,
            celebrationType: 'mass',
            community: exception.community,
            celebration: null,
            exception,
            reason: exception.reason?.trim() || null,
            origin: exception.origin ?? null,
          }),
        )
    : []

  return [...regular, ...extras].sort((a, b) => a.time.localeCompare(b.time) || a.id.localeCompare(b.id))
}

/**
 * The celebrations that take place on a day, in the shape the home and the agenda use
 * (cancelled ones left out).
 */
export const resolveCelebrationsForDate = (
  rules: CelebrationRule[],
  exceptions: CelebrationException[],
  date: string,
) =>
  getCelebrationsForDay(date, { rules, exceptions })
    .filter((item) => item.status !== 'cancelled')
    .map((item) => ({
      id: item.id,
      title: item.title,
      celebrationType: item.celebrationType,
      community: item.community,
      time: item.time,
      exception: item.exception,
      origin: item.origin,
    }))

/** The first day after `date` (up to `horizon` days ahead) with something that takes place. */
export function nextDayWithCelebrations(
  date: string,
  options: { rules: CelebrationRule[]; exceptions: CelebrationException[]; type?: CelebrationType | null },
  horizon = 14,
) {
  for (let offset = 1; offset <= horizon; offset++) {
    const day = addDays(date, offset)
    const items = getCelebrationsForDay(day, options).filter((item) => item.status !== 'cancelled')
    if (items.length) return { date: day, items }
  }
  return null
}

// ── Formatting (pt-BR) ───────────────────────────────────────────────────────

/** "07:30" → "07h30" */
export const formatTime = (time: string) => time.replace(':', 'h')

/** "15h00 às 17h00", or just "15h00" without an end. */
export const formatTimeRange = (time: string, endTime?: string | null) =>
  endTime ? `${formatTime(time)} às ${formatTime(endTime)}` : formatTime(time)

const lower = (value: string) => value.charAt(0).toLowerCase() + value.slice(1)

/** "sexta-feira, 4 de dezembro" */
export const longDate = (date: string) => `${lower(weekdayNames[weekdayOf(date)])}, ${dayAndMonth(date)}`

/** Short weekday names without "-feira": "domingo", "segunda", … */
export const weekdayWords = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']

/** "toda sexta", "todo sábado", "todo domingo" */
export const everyWeekday = (index: number) => `${index === 0 || index === 6 ? 'todo' : 'toda'} ${weekdayWords[index]}`

/** "1 missa", "3 missas", "2 horários" */
export const countLabel = (count: number, type: CelebrationType) => {
  if (type === 'mass') return count === 1 ? '1 missa' : `${count} missas`
  return count === 1 ? '1 horário' : `${count} horários`
}

// ── Week ─────────────────────────────────────────────────────────────────────

export type WeeklySlot = {
  rule: CelebrationRule
  time: string
  endTime: string | null
  /** "1º do mês" for a monthly rule, else null. */
  tag: string | null
}

/** "07h00", or "07h00 (1º do mês)" for a monthly slot. */
const slotTime = (slot: WeeklySlot, time: string) => (slot.tag ? `${time} (${slot.tag})` : time)

/**
 * The regular weekly schedule, community by community: for each weekday (0 = Sunday), the
 * rules valid on the next date that falls on it, counting from `from`. Exceptions are left out
 * on purpose: the week shows what holds every week. A monthly rule is listed on its weekday
 * with a `tag` ("1º do mês"), so it stays visible in weeks it doesn't fall on.
 */
export function weeklySchedule(
  rules: CelebrationRule[],
  { from, type }: { from: string; type?: CelebrationType | null },
) {
  const byCommunity = new Map<string, WeeklySlot[][]>()
  for (let offset = 0; offset < 7; offset++) {
    const date = addDays(from, offset)
    const index = weekdayOf(date)
    for (const rule of rules) {
      if (rule.weekday !== weekdays[index] || !ruleValidOn(rule, date)) continue
      if (!matchesType(rule.celebrationType || 'other', type)) continue
      const key = String(relationID(rule.community))
      const week = byCommunity.get(key) ?? Array.from({ length: 7 }, () => [] as WeeklySlot[])
      week[index].push({ rule, time: rule.time, endTime: rule.endTime ?? null, tag: monthWeekTag(rule) })
      byCommunity.set(key, week)
    }
  }
  for (const week of byCommunity.values()) for (const day of week) day.sort((a, b) => a.time.localeCompare(b.time))
  return byCommunity
}

/** "Dom 07h30 e 19h00 · Qui 19h00 · Sex 19h00" (null without any slot). */
export function weeklySummary(week: WeeklySlot[][] | undefined) {
  if (!week) return null
  const parts = week.flatMap((slots, index) => {
    if (!slots.length) return []
    const times = slots.map((slot) => slotTime(slot, formatTimeRange(slot.time, slot.endTime)))
    const joined = times.length > 1 ? `${times.slice(0, -1).join(', ')} e ${times.at(-1)}` : times[0]
    return [`${weekdayShort[index]} ${joined}`]
  })
  return parts.length ? parts.join(' · ') : null
}

/**
 * The same week in fewer words, for cards: days with the same times are joined, so
 * "Dom 07h30 e 19h00 · Qui e Sex 19h00" (null without any slot).
 */
export function compactWeeklySummary(week: WeeklySlot[][] | undefined) {
  if (!week) return null
  const groups: { days: number[]; times: string }[] = []
  week.forEach((slots, index) => {
    if (!slots.length) return
    const list = slots.map((slot) => slotTime(slot, formatTime(slot.time)))
    const times = list.length > 1 ? `${list.slice(0, -1).join(', ')} e ${list.at(-1)}` : list[0]
    const group = groups.find((item) => item.times === times)
    if (group) group.days.push(index)
    else groups.push({ days: [index], times })
  })
  if (!groups.length) return null
  return groups
    .map(({ days, times }) => {
      const names = days.map((day) => weekdayShort[day])
      const joined = names.length > 1 ? `${names.slice(0, -1).join(', ')} e ${names.at(-1)}` : names[0]
      return `${joined} ${times}`
    })
    .join(' · ')
}

// ── Day of the week for old links ────────────────────────────────────────────

/** The first date from `from` (inclusive) the rule falls on (its week of the month, if monthly). */
export const nextDateForRule = (from: string, rule: Pick<CelebrationRule, 'weekday' | 'monthWeek'>) => {
  const first = nextDateOnWeekday(from, rule.weekday)
  if (!first) return null
  for (let week = 0; week < 6; week++) {
    const date = addDays(first, week * 7)
    if (ruleFallsOn(rule, date)) return date
  }
  return null
}

/** The first date from `from` (inclusive) that falls on `weekday` ("sunday"…). */
export const nextDateOnWeekday = (from: string, weekday: string) => {
  const index = weekdays.indexOf(weekday as (typeof weekdays)[number])
  if (index < 0) return null
  return addDays(from, (index - weekdayOf(from) + 7) % 7)
}
