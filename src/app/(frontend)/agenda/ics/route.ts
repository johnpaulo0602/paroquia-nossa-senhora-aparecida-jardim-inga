import { toCalendarEvent } from '@/components/events/content'
import { addDays, parishDateKey, parishDayStart, parseAgendaQuery } from '@/lib/agenda'
import { agendaEventFilters } from '@/lib/agenda-data'
import { generateCalendarFeedICS } from '@/lib/calendar'
import { getCMS } from '@/lib/payload'

export const dynamic = 'force-dynamic'

/** How far ahead the subscribed calendar reaches. */
const FEED_DAYS = 183

/**
 * Subscribable agenda (/agenda/ics): published, visible events of the next six months.
 * Takes the page's `comunidade` and `tipo` filters. Recurring Masses are not included yet.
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
        { endsAt: { greater_than: parishDayStart(today).toISOString() } },
        { startsAt: { less_than: parishDayStart(addDays(today, FEED_DAYS)).toISOString() } },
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
