import { describe, expect, it } from 'vitest'

import type { EventOccurrence } from '@/lib/event-occurrences'
import { homeEvents, homeMasses, massSummaries, pickHomePosts, shortCommunityName } from '@/lib/home'
import type { CelebrationException, CelebrationRule, CommunityLike } from '@/lib/schedule'

// 2026-12-04 is a Friday. 15:00 in the parish (UTC-3).
const now = new Date('2026-12-04T18:00:00.000Z')

const matriz = { id: 10, name: 'Matriz Nossa Senhora Aparecida', type: 'matrix' }
const assuncao = { id: 11, name: 'Capela Nossa Senhora da Assunção' }
const fatima = { id: 12, name: 'Capela Nossa Senhora de Fátima' }

const mass = (id: number, community: CommunityLike, weekday: string, time: string): CelebrationRule => ({
  id,
  title: 'Santa Missa',
  celebrationType: 'mass',
  community,
  weekday,
  time,
})

const rules: CelebrationRule[] = [
  mass(1, matriz, 'sunday', '07:30'),
  mass(2, matriz, 'sunday', '19:00'),
  mass(3, matriz, 'thursday', '19:00'),
  mass(4, matriz, 'friday', '19:00'),
  mass(5, matriz, 'friday', '07:00'),
  mass(6, assuncao, 'saturday', '19:00'),
  mass(7, fatima, 'friday', '20:00'),
  mass(8, fatima, 'friday', '21:00'),
  { ...mass(9, matriz, 'saturday', '15:00'), celebrationType: 'confession', title: 'Confissões' },
]

describe('homeMasses', () => {
  it("shows today's masses that have not started, the count beyond two and the next day's first", () => {
    const result = homeMasses({ rules, exceptions: [] }, now)
    expect(result?.isToday).toBe(true)
    expect(result?.date).toBe('2026-12-04')
    expect(result?.items.map((item) => item.time)).toEqual(['19:00', '20:00'])
    expect(result?.more).toBe(1)
    expect(result?.following?.date).toBe('2026-12-05')
    expect(result?.following?.time).toBe('19:00')
  })

  it('leaves out a cancelled mass', () => {
    const exceptions: CelebrationException[] = [
      { id: 1, title: 'Sem missa', celebration: 4, community: matriz, date: '2026-12-04', exceptionType: 'cancellation' },
    ]
    const result = homeMasses({ rules, exceptions }, now)
    expect(result?.items.map((item) => item.time)).toEqual(['20:00', '21:00'])
    expect(result?.more).toBe(0)
  })

  it('falls back to the next day with a mass when none is left today', () => {
    const late = new Date('2026-12-05T01:30:00.000Z') // Friday 22:30 in the parish
    const result = homeMasses({ rules, exceptions: [] }, late)
    expect(result?.isToday).toBe(false)
    expect(result?.date).toBe('2026-12-05')
    expect(result?.items.map((item) => item.time)).toEqual(['19:00'])
    expect(result?.following?.date).toBe('2026-12-06')
    expect(result?.following?.time).toBe('07:30')
  })

  it('returns null without any mass', () => {
    expect(homeMasses({ rules: [], exceptions: [] }, now)).toBeNull()
  })
})

describe('massSummaries', () => {
  it("summarises each community's week, grouping days with the same times", () => {
    const summaries = massSummaries(rules, '2026-12-04')
    expect(summaries.get('10')).toBe('Dom 07h30 e 19h00 · Qui 19h00 · Sex 07h00 e 19h00')
    expect(summaries.get('11')).toBe('Sáb 19h00')
    expect(summaries.get('12')).toBe('Sex 20h00 e 21h00')
  })

  it('groups days that share the same times', () => {
    const summaries = massSummaries([mass(1, fatima, 'thursday', '19:00'), mass(2, fatima, 'friday', '19:00')], '2026-12-04')
    expect(summaries.get('12')).toBe('Qui e Sex 19h00')
  })

  it('has no entry for a community without a fixed mass', () => {
    expect(massSummaries(rules, '2026-12-04').has('99')).toBe(false)
  })
})

describe('shortCommunityName', () => {
  it('shortens names for tight lines', () => {
    expect(shortCommunityName(matriz)).toBe('Matriz')
    expect(shortCommunityName(assuncao)).toBe('N. Sra. da Assunção')
    expect(shortCommunityName({ id: 1, name: 'Capela São Miguel Arcanjo' })).toBe('São Miguel Arcanjo')
    expect(shortCommunityName(null)).toBeNull()
  })
})

describe('pickHomePosts', () => {
  const post = (id: number, publishedAt: string | null, createdAt = '2026-01-01T00:00:00.000Z') => ({
    id,
    publishedAt,
    createdAt,
  })

  it('features the most recent post and lists the next four', () => {
    const posts = [
      post(1, '2026-11-01T10:00:00.000Z'),
      post(2, '2026-12-03T10:00:00.000Z'),
      post(3, '2026-11-20T10:00:00.000Z'),
      post(4, '2026-10-01T10:00:00.000Z'),
      post(5, '2026-11-25T10:00:00.000Z'),
      post(6, '2026-09-01T10:00:00.000Z'),
    ]
    const { featured, list } = pickHomePosts(posts)
    expect(featured?.id).toBe(2)
    expect(list.map((item) => item.id)).toEqual([5, 3, 1, 4])
  })

  it('uses the creation date when the publication date is empty', () => {
    const { featured } = pickHomePosts([post(1, '2026-11-01T10:00:00.000Z'), post(2, null, '2026-12-01T00:00:00.000Z')])
    expect(featured?.id).toBe(2)
  })

  it('handles an empty list', () => {
    expect(pickHomePosts([])).toEqual({ featured: null, list: [] })
  })
})

describe('homeEvents', () => {
  const occurrence = (overrides: Partial<EventOccurrence>): EventOccurrence =>
    ({
      id: 1,
      title: 'Reunião da Pastoral da Sobriedade',
      slug: 'sobriedade',
      community: 10,
      locationText: null,
      repeat: 'none',
      weekdays: null,
      recurring: false,
      occurrenceDate: '2026-12-07',
      startsAt: '2026-12-07T23:00:00.000Z',
      ...overrides,
    }) as EventOccurrence

  const mondays = ['2026-12-07', '2026-12-14', '2026-12-21']

  it('shows a weekly series once, on its next date, with "Toda segunda"', () => {
    const series = mondays.map((date) =>
      occurrence({ recurring: true, repeat: 'weekly', weekdays: ['monday'], occurrenceDate: date, startsAt: `${date}T23:00:00.000Z` }),
    )
    const result = homeEvents(series, now)
    expect(result).toHaveLength(1)
    expect(result[0].event.occurrenceDate).toBe('2026-12-07')
    expect(result[0].repeat).toBe('Toda segunda')
  })

  it('groups separate entries of the same meeting within 60 days', () => {
    const entries = mondays.map((date, index) =>
      occurrence({ id: 20 + index, occurrenceDate: date, startsAt: `${date}T23:00:00.000Z` }),
    )
    const other = occurrence({
      id: 30,
      title: 'Sorteio da Ação Entre Amigos',
      occurrenceDate: '2026-12-13',
      startsAt: '2026-12-14T00:00:00.000Z',
    })
    const result = homeEvents([...entries, other], now)
    expect(result.map((item) => item.event.id)).toEqual([20, 30])
    expect(result[0].repeat).toBe('Toda segunda')
    expect(result[1].repeat).toBeNull()
  })

  it('keeps meetings apart when the community or time differs', () => {
    const a = occurrence({ id: 1 })
    const b = occurrence({ id: 2, community: 11, occurrenceDate: '2026-12-14', startsAt: '2026-12-14T23:00:00.000Z' })
    const c = occurrence({ id: 3, occurrenceDate: '2026-12-21', startsAt: '2026-12-21T22:00:00.000Z' })
    expect(homeEvents([a, b, c], now).map((item) => item.event.id)).toEqual([1, 2, 3])
  })

  it('does not call a repeat beyond 60 days weekly', () => {
    const a = occurrence({ id: 1 })
    const b = occurrence({ id: 2, occurrenceDate: '2027-03-01', startsAt: '2027-03-01T23:00:00.000Z' })
    const [first] = homeEvents([a, b], now)
    expect(first.repeat).toBeNull()
  })

  it('skips past occurrences and stops at the limit', () => {
    const past = occurrence({ id: 9, title: 'Passado', occurrenceDate: '2026-12-01', startsAt: '2026-12-01T23:00:00.000Z' })
    const upcoming = [1, 2, 3, 4].map((id) =>
      occurrence({ id, title: `Evento ${id}`, occurrenceDate: `2026-12-1${id}`, startsAt: `2026-12-1${id}T23:00:00.000Z` }),
    )
    const result = homeEvents([past, ...upcoming], now)
    expect(result.map((item) => item.event.id)).toEqual([1, 2, 3])
  })

  it('works with a single event', () => {
    expect(homeEvents([occurrence({})], now)).toHaveLength(1)
  })
})
