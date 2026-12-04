import { describe, expect, it } from 'vitest'

import {
  agendaHref,
  dayHeading,
  dayLabel,
  daysWithEvents,
  defaultAgendaState,
  eventDays,
  formatHour,
  groupEventsByDay,
  monthGrid,
  parseAgendaQuery,
  untilLabel,
  weekOf,
} from '@/lib/agenda'

const now = new Date('2026-12-03T15:00:00.000Z') // 3 Dec 2026, 12h in Brasília

describe('agenda: URL a partir dos filtros', () => {
  it('omite os valores padrão e mantém a ordem fixa dos parâmetros', () => {
    expect(agendaHref(defaultAgendaState)).toBe('/agenda')
    expect(
      agendaHref(defaultAgendaState, {
        category: 'formation',
        community: 'matriz',
        masses: true,
        view: 'calendario',
        month: '2026-12',
        day: '2026-12-08',
      }),
    ).toBe('/agenda?mes=2026-12&dia=2026-12-08&ver=calendario&comunidade=matriz&tipo=formation&missas=1')
    expect(agendaHref(defaultAgendaState, { past: true, page: 2 })).toBe('/agenda?anteriores=1&pagina=2')
    expect(agendaHref(defaultAgendaState, { day: '2026-12-08' }, 'dia-2026-12-08')).toBe(
      '/agenda?dia=2026-12-08#dia-2026-12-08',
    )
  })

  it('lê a URL e ignora valores inválidos', () => {
    const { state, redirect } = parseAgendaQuery(
      { mes: '2026-13', dia: '2026-02-30', ver: 'grade', tipo: 'festa', comunidade: 'Matriz', missas: '1', pagina: '-3' },
      now,
    )
    expect(redirect).toBeNull()
    expect(state).toEqual({ ...defaultAgendaState, community: 'matriz', masses: true })
  })

  it('a URL gerada volta ao mesmo estado', () => {
    const href = agendaHref(defaultAgendaState, { month: '2027-01', category: 'pastoral', community: 'sao-miguel-arcanjo' })
    const query = Object.fromEntries(new URL(href, 'https://x').searchParams)
    expect(agendaHref(parseAgendaQuery(query, now).state)).toBe(href)
  })
})

describe('agenda: redirecionamento dos parâmetros antigos', () => {
  const redirectOf = (query: Record<string, string>) => parseAgendaQuery(query, now).redirect

  it('periodo=proximos vira a agenda sem parâmetro', () => {
    expect(redirectOf({ periodo: 'proximos' })).toBe('/agenda')
    expect(redirectOf({ periodo: 'proximos', comunidade: 'matriz' })).toBe('/agenda?comunidade=matriz')
  })

  it('periodo=mes vira mes (o mês atual quando não vinha nenhum)', () => {
    expect(redirectOf({ periodo: 'mes', mes: '2026-11' })).toBe('/agenda?mes=2026-11')
    expect(redirectOf({ periodo: 'mes' })).toBe('/agenda?mes=2026-12')
  })

  it('visualizacao=calendario vira ver=calendario', () => {
    expect(redirectOf({ periodo: 'mes', mes: '2026-12', visualizacao: 'calendario' })).toBe(
      '/agenda?mes=2026-12&ver=calendario',
    )
    expect(redirectOf({ visualizacao: 'calendario' })).toBe('/agenda?ver=calendario')
  })

  it('periodo=arquivo vira anteriores=1', () => {
    expect(redirectOf({ periodo: 'arquivo' })).toBe('/agenda?anteriores=1')
    expect(redirectOf({ periodo: 'arquivo', pagina: '2' })).toBe('/agenda?anteriores=1&pagina=2')
  })

  it('URLs novas não redirecionam', () => {
    expect(redirectOf({ mes: '2026-12', ver: 'calendario' })).toBeNull()
  })
})

describe('agenda: agrupamento por dia no fuso da paróquia', () => {
  it('um evento às 22h30 de Brasília fica no dia local, não no dia UTC', () => {
    const groups = groupEventsByDay([
      { id: 1, startsAt: '2026-12-08T01:30:00.000Z', endsAt: '2026-12-08T03:00:00.000Z' }, // 7 dez 22h30
      { id: 2, startsAt: '2026-12-08T22:00:00.000Z', endsAt: '2026-12-08T23:30:00.000Z' }, // 8 dez 19h
      { id: 3, startsAt: '2026-12-08T11:00:00.000Z', endsAt: '2026-12-08T13:00:00.000Z' }, // 8 dez 8h
    ])
    expect(groups.map((group) => [group.date, group.events.map((event) => event.id)])).toEqual([
      ['2026-12-07', [1]],
      ['2026-12-08', [2, 3]],
    ])
  })

  it('evento que começou antes do início da lista aparece no primeiro dia', () => {
    const groups = groupEventsByDay(
      [{ id: 1, startsAt: '2026-11-30T22:30:00.000Z', endsAt: '2026-12-06T00:00:00.000Z' }],
      '2026-12-03',
    )
    expect(groups[0].date).toBe('2026-12-03')
  })

  it('títulos, horários e rótulos em português', () => {
    expect(dayHeading('2026-12-08')).toBe('Terça-feira, 8 de dezembro')
    expect(formatHour('19:30')).toBe('19h30')
    expect(formatHour('07:00')).toBe('7h')
    expect(dayLabel('2026-12-03', { today: '2026-12-03', hasEvents: false })).toBe('3 de dezembro, hoje')
    expect(dayLabel('2026-12-08', { today: '2026-12-03', hasEvents: true })).toBe('8 de dezembro, com eventos')
  })

  it('"até" no mesmo dia, em vários dias e passando da meia-noite', () => {
    expect(untilLabel({ startsAt: '2026-12-04T22:30:00.000Z', endsAt: '2026-12-05T00:00:00.000Z' })).toBe('até 21h')
    expect(untilLabel({ startsAt: '2026-12-16T22:30:00.000Z', endsAt: '2026-12-25T00:00:00.000Z' })).toBe('até 24/12')
    // 31 dez 22h → 1 jan 0h30: continua sendo um evento do dia 31.
    const overnight = { startsAt: '2027-01-01T01:00:00.000Z', endsAt: '2027-01-01T03:30:00.000Z' }
    expect(eventDays(overnight)).toEqual(['2026-12-31'])
    expect(untilLabel(overnight)).toBe('até 0h30')
  })
})

describe('agenda: dias com evento no mês', () => {
  it('marca cada dia coberto por um evento de vários dias, dentro do intervalo', () => {
    const days = daysWithEvents(
      [
        { startsAt: '2026-12-04T22:30:00.000Z', endsAt: '2026-12-05T00:00:00.000Z' },
        { startsAt: '2026-12-29T22:30:00.000Z', endsAt: '2027-01-03T00:00:00.000Z' },
      ],
      '2026-12-01',
      '2026-12-31',
    )
    expect([...days].sort()).toEqual(['2026-12-04', '2026-12-29', '2026-12-30', '2026-12-31'])
  })

  it('a grade do mês tem semanas completas de domingo a sábado', () => {
    const grid = monthGrid('2026-12')
    expect(grid).toHaveLength(5)
    expect(grid[0][0]).toEqual({ key: '2026-11-29', day: 29, inMonth: false })
    expect(grid[0][2]).toEqual({ key: '2026-12-01', day: 1, inMonth: true })
    expect(grid.at(-1)!.at(-1)).toEqual({ key: '2027-01-02', day: 2, inMonth: false })
    expect(weekOf('2026-12-03')).toEqual([
      '2026-11-29',
      '2026-11-30',
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
      '2026-12-05',
    ])
  })
})
