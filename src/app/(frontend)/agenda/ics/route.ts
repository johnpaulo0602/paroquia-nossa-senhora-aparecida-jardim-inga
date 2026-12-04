import { toCalendarEvent } from '@/components/events/content'
import { addDays, parishDateKey, parseAgendaQuery } from '@/lib/agenda'
import { agendaEventFilters } from '@/lib/agenda-data'
import { generateCalendarFeedICS } from '@/lib/calendar'
import { seriesOverlapping } from '@/lib/event-occurrences'
import { getCMS } from '@/lib/payload'

export const dynamic = 'force-dynamic'

/** How far ahead the subscribed calendar reaches. */
const FEED_DAYS = 183

/**
 * Subscribable agenda (/agenda/ics): published, visible events of the next six months.
 * Takes the page's `comunidade` and `tipo` filters. A recurring event goes in once, as a
 * repeating entry (RRULE). Recurring Masses are not included yet.
 */
export async function GET(request: Request) {
  const url = new URL(request.url)
  const { state } = parseAgendaQuery(Object.fromEntries(url.searchParams))
  const today = parishDateKey(new Date())
  const payload = await getCMS()

  const result = await payload.find({
    collection: 'events',
    where: {
      and: [
        ...agendaEventFilters(state),
        ...seriesOverlapping(today, addDays(today, FEED_DAYS - 1)),
      ],
    },
    sort: 'startsAt',
    limit: 1000,
    depth: 1,
    draft: false,
    overrideAccess: false,
  })

  const ics = generateCalendarFeedICS(
    result.docs.map((event) => toCalendarEvent(event, url.origin)),
    { name: 'Agenda · Paróquia Nossa Senhora Aparecida' },
  )

  return new Response(ics, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'inline; filename="agenda-paroquia.ics"',
      'Cache-Control': 'public, max-age=900',
    },
  })
}
