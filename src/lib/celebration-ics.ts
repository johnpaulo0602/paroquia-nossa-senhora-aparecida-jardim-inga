/**
 * Calendar entries for /horarios: one celebration on one date, or a weekly rule as a repeating
 * entry. Both go through `generateEventICS`, the same writer the agenda uses.
 */
import { generateEventICS } from './calendar'
import { icsLocal, parishInstant } from './recurrence'
import {
  communityOf,
  isMonthly,
  nextDateForRule,
  weekdays,
  type CelebrationException,
  type CelebrationRule,
  type DayCelebration,
} from './schedule'

const icsWeekdays = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA']
const icsMonthPositions: Record<string, string> = { first: '1', second: '2', third: '3', fourth: '4', last: '-1' }

/** Without an end time a celebration is written as one hour long (capped at 23h59). */
const endOf = (time: string, endTime?: string | null) => {
  if (endTime) return endTime
  const [hour, minute] = time.split(':').map(Number)
  const total = Math.min(hour * 60 + minute + 60, 23 * 60 + 59)
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

type Details = { location: string; url: string; description?: string | null }

const summary = (title: string, community: CelebrationRule['community']) => {
  const name = communityOf(community)?.name
  return name ? `${title} · ${name}` : title
}

/** One celebration on its date (changed times already applied). */
export function occurrenceICS(item: DayCelebration, details: Details, now = new Date()) {
  return generateEventICS(
    {
      id: item.id,
      slug: `missa-${item.id}-${item.date}`,
      title: summary(item.title, item.community),
      startsAt: parishInstant(item.date, item.time),
      endsAt: parishInstant(item.date, endOf(item.time, item.endTime)),
      location: details.location,
      description: details.description ?? item.reason ?? item.celebration?.notes ?? '',
      url: details.url,
    },
    now,
  )
}

/**
 * A weekly rule as a repeating entry (`RRULE:FREQ=WEEKLY`, or `FREQ=MONTHLY;BYDAY=1SA` for a
 * monthly one), from today or its "Vale a partir de" until its "Vale até", in Brasília time. Dates cancelled ahead of time become EXDATEs.
 * Null when the rule has no date left.
 */
export function recurringICS(
  rule: CelebrationRule,
  { today, exceptions, ...details }: Details & { today: string; exceptions: CelebrationException[] },
  now = new Date(),
) {
  const from = rule.validFrom && rule.validFrom.slice(0, 10) > today ? rule.validFrom.slice(0, 10) : today
  const firstDate = nextDateForRule(from, rule)
  const until = rule.validTo?.slice(0, 10) ?? null
  if (!firstDate || (until && firstDate > until)) return null

  const end = endOf(rule.time, rule.endTime)
  const day = icsWeekdays[weekdays.indexOf(rule.weekday as (typeof weekdays)[number])]
  const monthPosition = icsMonthPositions[rule.monthWeek ?? ''] ?? ''
  const parts = isMonthly(rule) ? ['FREQ=MONTHLY', `BYDAY=${monthPosition}${day}`] : ['FREQ=WEEKLY', `BYDAY=${day}`]
  if (until) {
    // The end of "Vale até" in Brasília, written in UTC as RFC 5545 requires.
    const last = new Date(parishInstant(until, '23:59').getTime() + 59_000)
    parts.push(`UNTIL=${last.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`)
  }
  const exdates = exceptions
    .filter(
      (exception) =>
        exception.exceptionType === 'cancellation' &&
        String(typeof exception.celebration === 'object' ? exception.celebration?.id : exception.celebration) ===
          String(rule.id) &&
        exception.date.slice(0, 10) >= firstDate,
    )
    .map((exception) => icsLocal(exception.date.slice(0, 10), rule.time))
    .sort()

  return generateEventICS(
    {
      id: rule.id,
      slug: `missa-${rule.id}`,
      title: summary(rule.title, rule.community),
      startsAt: parishInstant(firstDate, rule.time),
      endsAt: parishInstant(firstDate, end),
      location: details.location,
      description: details.description ?? rule.notes ?? '',
      url: details.url,
      recurrence: {
        localStart: icsLocal(firstDate, rule.time),
        localEnd: icsLocal(firstDate, end),
        rrule: parts.join(';'),
        exdates,
      },
    },
    now,
  )
}
