import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { GET } from '@/app/(frontend)/agenda/ics/route'
import { addDays, parishDateKey } from '@/lib/agenda'
import { generateCalendarFeedICS } from '@/lib/calendar'
import { seriesBounds } from '@/lib/recurrence'
import type { Event } from '@/payload-types'
import config from '@/payload.config'

const PREFIX = 'int-agenda-feed-'
let payload: Payload

/** 19h–20h (Brasília), `days` from today, with the derived instants the type asks for. */
const inDays = (days: number, extra: Pick<Event, 'repeat' | 'skipDates'> = {}) => {
  const schedule = {
    startDate: addDays(parishDateKey(new Date()), days),
    startTime: '19:00' as const,
    endTime: '20:00' as const,
    ...extra,
  }
  return { ...schedule, ...seriesBounds(schedule)! }
}

describe('feed da agenda (/agenda/ics)', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    const communities = await payload.find({ collection: 'communities', limit: 2, sort: 'order', depth: 0 })
    const [first, second] = communities.docs
    const base = { origin: 'demonstration' as const, _status: 'published' as const }
    await payload.create({
      collection: 'events',
      data: { ...base, title: 'Feed A', slug: `${PREFIX}a`, ...inDays(10), community: first.id, category: 'formation' },
      draft: false,
    })
    await payload.create({
      collection: 'events',
      data: { ...base, title: 'Feed B', slug: `${PREFIX}b`, ...inDays(11), community: second?.id ?? first.id, category: 'pastoral' },
      draft: false,
    })
    await payload.create({
      collection: 'events',
      data: { ...base, title: 'Feed oculto', slug: `${PREFIX}oculto`, ...inDays(12), community: first.id, archived: true },
      draft: false,
    })
    await payload.create({
      collection: 'events',
      data: { ...base, title: 'Feed semanal', slug: `${PREFIX}semanal`, ...inDays(-14, { repeat: 'weekly', skipDates: [{ date: addDays(parishDateKey(new Date()), 7) }] }), community: first.id },
      draft: false,
    })
    await payload.create({
      collection: 'events',
      data: { ...base, title: 'Feed longe', slug: `${PREFIX}longe`, ...inDays(240), community: first.id },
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

  it('um evento semanal entra uma vez, como série (RRULE) no fuso de Brasília', async () => {
    const { body } = await feed()
    const unfolded = body.replace(/\r\n /g, '')
    expect(unfolded.match(new RegExp(`UID:${PREFIX}semanal@`, 'g'))).toHaveLength(1)
    expect(unfolded).toContain('BEGIN:VTIMEZONE')
    expect(unfolded).toMatch(/DTSTART;TZID=America\/Sao_Paulo:\d{8}T190000/)
    expect(unfolded).toMatch(/RRULE:FREQ=WEEKLY;BYDAY=[A-Z]{2}/)
    expect(unfolded).toMatch(/EXDATE;TZID=America\/Sao_Paulo:\d{8}T190000/)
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

describe('coleção de eventos: data e horário', () => {
  const slug = `${PREFIX}hook`

  afterAll(async () => {
    await payload.delete({ collection: 'events', where: { slug: { equals: slug } } })
  })

  it('calcula início, fim, fim da série e resumo a partir do dia, dos horários e da repetição', async () => {
    const created = await payload.create({
      collection: 'events',
      data: {
        title: 'Hook',
        slug,
        startDate: '2026-12-01',
        startTime: '19:30',
        endTime: '21:00',
        repeat: 'weekly',
        repeatUntil: '2026-12-22',
        origin: 'demonstration',
        _status: 'published',
        // Overwritten by the hook.
        startsAt: '2000-01-01T00:00:00.000Z',
        endsAt: '2000-01-01T01:00:00.000Z',
      },
      draft: false,
    })
    expect(created.startsAt).toBe('2026-12-01T22:30:00.000Z')
    expect(created.endsAt).toBe('2026-12-02T00:00:00.000Z')
    expect(created.seriesEndsAt).toBe('2026-12-23T00:00:00.000Z')
    expect(created.scheduleSummary).toBe('Toda terça-feira, das 19h30 às 21h · a partir de 01/12/2026, até 22/12/2026')

    const updated = await payload.update({ collection: 'events', id: created.id, data: { endTime: '22:00' } })
    expect(updated.endsAt).toBe('2026-12-02T01:00:00.000Z')
  })

  it('recusa publicar um horário de término antes do início', async () => {
    const [existing] = (await payload.find({ collection: 'events', where: { slug: { equals: slug } }, limit: 1 })).docs
    await expect(
      payload.update({ collection: 'events', id: existing.id, data: { endTime: '18:00' } }),
    ).rejects.toThrow(/término precisa ser depois/)
  })
})
