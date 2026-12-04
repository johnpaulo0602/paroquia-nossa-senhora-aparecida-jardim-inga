import { notFound } from 'next/navigation'

import { parishDateKey } from '@/lib/agenda'
import { occurrenceICS, recurringICS } from '@/lib/celebration-ics'
import { getCMS } from '@/lib/payload'
import { communityByID, communityLocation, findCelebration, loadScheduleData, scheduleWindow } from '@/lib/schedule-data'
import { parseScheduleQuery, scheduleHref } from '@/lib/schedule-url'

export const dynamic = 'force-dynamic'

const safeFilename = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'missa'

/**
 * `/horarios/ics?missa=<id>&data=AAAA-MM-DD`: that date's celebration as one calendar entry.
 * Without `data`, the weekly rule as a repeating entry (RRULE:FREQ=WEEKLY, Brasília time).
 */
export async function GET(request: Request) {
  const url = new URL(request.url)
  const today = parishDateKey(new Date())
  const { state } = parseScheduleQuery(Object.fromEntries(url.searchParams), today)
  if (!state.celebration) notFound()

  const payload = await getCMS()
  const data = await loadScheduleData(payload, {
    from: scheduleWindow(today, state.date).from,
    // A weekly entry lists the cancellations already registered (EXDATE), up to a year ahead.
    to: state.date ?? `${Number(today.slice(0, 4)) + 1}${today.slice(4)}`,
  })
  const found = findCelebration(data, state.celebration, state.date)
  if (!found || (state.date && found.mode !== 'day')) notFound()

  const community = communityByID(data.communities, found.mode === 'day' ? found.item.community : found.rule.community)
  const details = {
    location: communityLocation(community),
    url: `${url.origin}${scheduleHref({ ...state, view: 'dia', chapel: null })}`,
  }
  const ics =
    found.mode === 'day'
      ? occurrenceICS(found.item, details)
      : recurringICS(found.rule, { ...details, today, exceptions: data.exceptions })
  if (!ics) notFound()

  const title = found.mode === 'day' ? found.item.title : found.rule.title
  const name = `${title}-${community?.name ?? ''}-${found.mode === 'day' ? found.item.date : 'toda-semana'}`
  return new Response(ics, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `attachment; filename="${safeFilename(name)}.ics"`,
      'Cache-Control': 'no-store',
    },
  })
}
