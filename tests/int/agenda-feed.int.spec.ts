import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { GET } from '@/app/(frontend)/agenda/ics/route'
import { generateCalendarFeedICS } from '@/lib/calendar'
import config from '@/payload.config'

const PREFIX = 'int-agenda-feed-'
let payload: Payload

const inDays = (days: number, hour: number) => {
  const date = new Date()
  date.setUTCDate(date.getUTCDate() + days)
  date.setUTCHours(hour, 0, 0, 0)
  return date.toISOString()
}

describe('feed da agenda (/agenda/ics)', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    const communities = await payload.find({ collection: 'communities', limit: 2, sort: 'order', depth: 0 })
    const [first, second] = communities.docs
    const base = { origin: 'demonstration' as const, _status: 'published' as const }
    await payload.create({
      collection: 'events',
      data: { ...base, title: 'Feed A', slug: `${PREFIX}a`, startsAt: inDays(10, 22), endsAt: inDays(10, 23), community: first.id, category: 'formation' },
      draft: false,
    })
    await payload.create({
      collection: 'events',
      data: { ...base, title: 'Feed B', slug: `${PREFIX}b`, startsAt: inDays(11, 22), endsAt: inDays(11, 23), community: second?.id ?? first.id, category: 'pastoral' },
      draft: false,
    })
    await payload.create({
      collection: 'events',
      data: { ...base, title: 'Feed oculto', slug: `${PREFIX}oculto`, startsAt: inDays(12, 22), endsAt: inDays(12, 23), community: first.id, archived: true },
      draft: false,
    })
    await payload.create({
      collection: 'events',
      data: { ...base, title: 'Feed longe', slug: `${PREFIX}longe`, startsAt: inDays(240, 22), endsAt: inDays(240, 23), community: first.id },
      draft: false,
    })
  })

  afterAll(async () => {
    await payload.delete({ collection: 'events', where: { slug: { like: PREFIX } } })
  })

  const feed = async (query = '') => {
    const response = await GET(new Request(`https://paroquia.test/agenda/ics${query}`))
    return { response, body: await response.text() }
  }

  it('é um iCalendar válido com os eventos visíveis dos próximos 6 meses', async () => {
    const { response, body } = await feed()
    expect(response.headers.get('content-type')).toContain('text/calendar')
    expect(body.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n')).toBe(true)
    expect(body.endsWith('END:VCALENDAR\r\n')).toBe(true)
    expect(body).toContain('X-WR-CALNAME:Agenda · Paróquia Nossa Senhora Aparecida')
    expect(body.split('BEGIN:VEVENT').length).toBe(body.split('END:VEVENT').length)
    expect(body).toContain(`UID:${PREFIX}a@paroquia-jardim-inga`)
    expect(body).toContain(`URL:https://paroquia.test/eventos/${PREFIX}a`)
    expect(body).not.toContain(`${PREFIX}oculto`)
    expect(body).not.toContain(`${PREFIX}longe`)
    // Every line is CRLF-terminated and at most 75 octets.
    for (const line of body.split('\r\n')) expect(Buffer.byteLength(line, 'utf8')).toBeLessThanOrEqual(75)
  })

  it('filtra por comunidade e por tipo', async () => {
    const communities = await payload.find({ collection: 'communities', limit: 2, sort: 'order', depth: 0 })
    const byCommunity = await feed(`?comunidade=${communities.docs[0].slug}`)
    expect(byCommunity.body).toContain(`${PREFIX}a@`)
    if (communities.docs[1]) expect(byCommunity.body).not.toContain(`${PREFIX}b@`)

    const byType = await feed('?tipo=pastoral')
    expect(byType.body).toContain(`${PREFIX}b@`)
    expect(byType.body).not.toContain(`${PREFIX}a@`)
  })

  it('pula eventos com datas inválidas em vez de quebrar o feed', () => {
    const ics = generateCalendarFeedICS(
      [
        { id: 1, title: 'Ok', startsAt: '2026-12-08T22:00:00.000Z', endsAt: '2026-12-08T23:00:00.000Z' },
        { id: 2, title: 'Ruim', startsAt: '2026-12-08T22:00:00.000Z', endsAt: '2026-12-08T21:00:00.000Z' },
      ],
      { name: 'Teste', now: new Date('2026-12-01T00:00:00.000Z') },
    )
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(1)
    expect(ics).toContain('SUMMARY:Ok')
  })
})
