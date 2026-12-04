type CalendarEvent = {
  id: number | string
  slug?: string | null
  title: string
  startsAt: Date | string
  endsAt: Date | string
  location?: string | null
  description?: string | null
  url?: string | null
  /**
   * For a recurring event: the first date in parish local time plus the RRULE/EXDATE values.
   * Written with `TZID=America/Sao_Paulo` so "toda terça às 19h30" stays on Tuesday evening.
   */
  recurrence?: {
    localStart: string
    localEnd: string
    rrule: string
    exdates: string[]
  } | null
}

const TZID = 'America/Sao_Paulo'

/** Brasília has been UTC−3 all year since 2019. */
const timezoneBlock = [
  'BEGIN:VTIMEZONE',
  `TZID:${TZID}`,
  'BEGIN:STANDARD',
  'DTSTART:19700101T000000',
  'TZOFFSETFROM:-0300',
  'TZOFFSETTO:-0300',
  'TZNAME:-03',
  'END:STANDARD',
  'END:VTIMEZONE',
]

const escapeICS = (value: string) =>
  value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')

const formatUTC = (value: Date | string) =>
  new Date(value).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')

const foldLine = (line: string) => {
  const chunks: string[] = []
  let current = ''

  for (const character of line) {
    if (Buffer.byteLength(current + character, 'utf8') > 73) {
      chunks.push(current)
      current = ` ${character}`
    } else {
      current += character
    }
  }

  if (current) chunks.push(current)
  return chunks.join('\r\n')
}

const eventLines = (event: CalendarEvent, now: Date) => {
  const startsAt = new Date(event.startsAt)
  const endsAt = new Date(event.endsAt)

  if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime()) || endsAt <= startsAt) {
    throw new Error('O evento precisa de datas válidas e término posterior ao início.')
  }

  const lines = [
    'BEGIN:VEVENT',
    `UID:${escapeICS(String(event.slug || event.id))}@paroquia-jardim-inga`,
    `DTSTAMP:${formatUTC(now)}`,
    ...(event.recurrence
      ? [
          `DTSTART;TZID=${TZID}:${event.recurrence.localStart}`,
          `DTEND;TZID=${TZID}:${event.recurrence.localEnd}`,
          `RRULE:${event.recurrence.rrule}`,
          ...(event.recurrence.exdates.length ? [`EXDATE;TZID=${TZID}:${event.recurrence.exdates.join(',')}`] : []),
        ]
      : [`DTSTART:${formatUTC(startsAt)}`, `DTEND:${formatUTC(endsAt)}`]),
    `SUMMARY:${escapeICS(event.title)}`,
    `LOCATION:${escapeICS(event.location || '')}`,
    `DESCRIPTION:${escapeICS(event.description || '')}`,
  ]

  if (event.url) lines.push(`URL:${escapeICS(event.url)}`)
  lines.push('END:VEVENT')
  return lines
}

const calendarHeader = [
  'BEGIN:VCALENDAR',
  'VERSION:2.0',
  'CALSCALE:GREGORIAN',
  'PRODID:-//Paroquia Nossa Senhora Aparecida//Agenda//PT-BR',
]

const serialize = (lines: string[]) => `${lines.map(foldLine).join('\r\n')}\r\n`

const timezoneFor = (events: CalendarEvent[]) => (events.some((event) => event.recurrence) ? timezoneBlock : [])

export const generateEventICS = (event: CalendarEvent, now = new Date()) =>
  serialize([...calendarHeader, ...timezoneFor([event]), ...eventLines(event, now), 'END:VCALENDAR'])

/**
 * A subscribable feed (calendar apps refresh it on their own). Events without valid dates
 * are skipped instead of breaking the whole feed.
 */
export const generateCalendarFeedICS = (
  events: CalendarEvent[],
  { name, now = new Date() }: { name: string; now?: Date },
) => {
  const body = events.flatMap((event) => {
    try {
      return eventLines(event, now)
    } catch {
      return []
    }
  })

  return serialize([
    ...calendarHeader,
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeICS(name)}`,
    'X-WR-TIMEZONE:America/Sao_Paulo',
    'REFRESH-INTERVAL;VALUE=DURATION:PT6H',
    'X-PUBLISHED-TTL:PT6H',
    ...timezoneFor(events),
    ...body,
    'END:VCALENDAR',
  ])
}
