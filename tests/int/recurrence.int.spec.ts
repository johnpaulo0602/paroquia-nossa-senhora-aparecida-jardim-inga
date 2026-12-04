import { describe, expect, it } from 'vitest'

import { expandEvent, eventHref, firstOfEach, occurrenceKey } from '@/lib/event-occurrences'
import {
  OPEN_ENDED,
  icsRecurrence,
  occurrenceDates,
  occurrencesBetween,
  repeatLabel,
  scheduleErrors,
  scheduleSummary,
  seriesBounds,
  upcomingOccurrences,
  type EventSchedule,
} from '@/lib/recurrence'
import type { Event } from '@/payload-types'

// 1 Dec 2026 is a Tuesday.
const weekly: EventSchedule = { startDate: '2026-12-01', startTime: '19:30', endTime: '21:00', repeat: 'weekly' }

describe('recorrência: datas geradas', () => {
  it('não se repete: só o primeiro dia', () => {
    const once = { ...weekly, repeat: 'none' as const }
    expect(occurrenceDates(once, '2026-11-01', '2027-01-31')).toEqual(['2026-12-01'])
    expect(occurrenceDates(once, '2026-12-02', '2027-01-31')).toEqual([])
  })

  it('toda semana, no dia da semana do primeiro dia', () => {
    expect(occurrenceDates(weekly, '2026-12-01', '2026-12-31')).toEqual([
      '2026-12-01',
      '2026-12-08',
      '2026-12-15',
      '2026-12-22',
      '2026-12-29',
    ])
  })

  it('toda semana em vários dias (terça e quinta)', () => {
    expect(occurrenceDates({ ...weekly, weekdays: ['thursday', 'tuesday'] }, '2026-12-01', '2026-12-10')).toEqual([
      '2026-12-01',
      '2026-12-03',
      '2026-12-08',
      '2026-12-10',
    ])
  })

  it('a cada 15 dias', () => {
    expect(occurrenceDates({ ...weekly, repeat: 'biweekly' }, '2026-12-01', '2027-01-15')).toEqual([
      '2026-12-01',
      '2026-12-15',
      '2026-12-29',
      '2027-01-12',
    ])
  })

  it('todos os dias (novena), até a data final', () => {
    const novena = { ...weekly, repeat: 'daily' as const, repeatUntil: '2026-12-09' }
    expect(occurrenceDates(novena, '2026-11-01', '2027-01-01')).toHaveLength(9)
  })

  it('todo mês no mesmo dia da semana (1ª terça)', () => {
    expect(occurrenceDates({ ...weekly, repeat: 'monthly', monthlyMode: 'weekdayOfMonth' }, '2026-12-01', '2027-03-31')).toEqual([
      '2026-12-01',
      '2027-01-05',
      '2027-02-02',
      '2027-03-02',
    ])
  })

  it('todo mês na última semana (último sábado)', () => {
    const lastSaturday = { ...weekly, startDate: '2026-12-26', repeat: 'monthly' as const, monthlyMode: 'lastWeekdayOfMonth' as const }
    expect(occurrenceDates(lastSaturday, '2026-12-01', '2027-03-31')).toEqual([
      '2026-12-26',
      '2027-01-30',
      '2027-02-27',
      '2027-03-27',
    ])
  })

  it('todo mês no mesmo número, pulando meses sem esse dia', () => {
    const day31 = { ...weekly, startDate: '2026-12-31', repeat: 'monthly' as const, monthlyMode: 'dayOfMonth' as const }
    expect(occurrenceDates(day31, '2026-12-01', '2027-05-31')).toEqual(['2026-12-31', '2027-01-31', '2027-03-31', '2027-05-31'])
  })

  it('respeita "Repetir até" e os dias sem o evento', () => {
    const schedule = { ...weekly, repeatUntil: '2026-12-22', skipDates: [{ date: '2026-12-15T12:00:00.000Z' }] }
    expect(occurrenceDates(schedule, '2026-11-01', '2027-12-31')).toEqual(['2026-12-01', '2026-12-08', '2026-12-22'])
  })

  it('horários no fuso de Brasília, mesmo quando passam da meia-noite em UTC', () => {
    expect(occurrencesBetween(weekly, '2026-12-08', '2026-12-08')).toEqual([
      { date: '2026-12-08', startsAt: '2026-12-08T22:30:00.000Z', endsAt: '2026-12-09T00:00:00.000Z' },
    ])
  })

  it('evento de vários dias ainda em andamento aparece no período', () => {
    const retreat = { ...weekly, startTime: '19:00', endTime: '12:00', multiDay: true, endDate: '2026-12-03', repeat: 'monthly' as const }
    const [occurrence] = occurrencesBetween(retreat, '2026-12-02', '2026-12-02')
    expect(occurrence).toEqual({ date: '2026-12-01', startsAt: '2026-12-01T22:00:00.000Z', endsAt: '2026-12-03T15:00:00.000Z' })
  })

  it('próximas datas a partir de agora', () => {
    const now = new Date('2026-12-08T23:30:00.000Z') // during the 8 Dec meeting
    expect(upcomingOccurrences(weekly, now, 2).map((item) => item.date)).toEqual(['2026-12-08', '2026-12-15'])
  })
})

describe('recorrência: valores guardados para a busca', () => {
  it('primeira data e fim da série', () => {
    expect(seriesBounds({ ...weekly, repeatUntil: '2026-12-22' })).toEqual({
      startsAt: '2026-12-01T22:30:00.000Z',
      endsAt: '2026-12-02T00:00:00.000Z',
      seriesEndsAt: '2026-12-23T00:00:00.000Z',
    })
    expect(seriesBounds(weekly)?.seriesEndsAt).toBe(OPEN_ENDED)
  })

  it('a primeira data é a primeira que de fato acontece', () => {
    // Starts on a Tuesday but only meets on Thursdays.
    expect(seriesBounds({ ...weekly, weekdays: ['thursday'] })?.startsAt).toBe('2026-12-03T22:30:00.000Z')
  })

  it('sem data ou horário não há valores', () => {
    expect(seriesBounds({ startDate: '2026-12-01' })).toBeNull()
  })
})

describe('recorrência: validação', () => {
  it('aceita uma regra completa', () => {
    expect(scheduleErrors(weekly)).toEqual([])
  })

  it('explica o que falta ou está errado', () => {
    expect(scheduleErrors({})).toHaveLength(3)
    expect(scheduleErrors({ ...weekly, endTime: '19:00' })[0]).toMatch(/término precisa ser depois/)
    expect(scheduleErrors({ ...weekly, multiDay: true })[0]).toMatch(/último dia/)
    expect(scheduleErrors({ ...weekly, repeatUntil: '2026-11-01' })[0]).toMatch(/Repetir até/)
    expect(scheduleErrors({ ...weekly, multiDay: true, endDate: '2026-12-09' })[0]).toMatch(/vários dias/)
    expect(scheduleErrors({ ...weekly, weekdays: ['monday'], repeatUntil: '2026-12-02' })[0]).toMatch(/nenhum dia/)
  })
})

describe('recorrência: textos', () => {
  it('descreve a repetição', () => {
    expect(repeatLabel(weekly)).toBe('Toda terça-feira')
    expect(repeatLabel({ ...weekly, startDate: '2026-12-05' })).toBe('Todo sábado')
    expect(repeatLabel({ ...weekly, weekdays: ['tuesday', 'thursday'] })).toBe('Toda semana: terça e quinta')
    expect(repeatLabel({ ...weekly, repeat: 'biweekly' })).toBe('A cada 15 dias: terça')
    expect(repeatLabel({ ...weekly, repeat: 'monthly', monthlyMode: 'weekdayOfMonth' })).toBe('Toda 1ª terça-feira do mês')
    expect(repeatLabel({ ...weekly, startDate: '2026-12-26', repeat: 'monthly', monthlyMode: 'lastWeekdayOfMonth' })).toBe(
      'Todo último sábado do mês',
    )
    expect(repeatLabel({ ...weekly, startDate: '2026-12-13', repeat: 'monthly', monthlyMode: 'dayOfMonth' })).toBe('Todo dia 13 do mês')
    expect(repeatLabel({ ...weekly, repeat: 'daily' })).toBe('Todos os dias')
    expect(repeatLabel({ ...weekly, repeat: 'none' })).toBeNull()
  })

  it('resume tudo em uma linha', () => {
    expect(scheduleSummary({ ...weekly, repeatUntil: '2027-06-30' })).toBe(
      'Toda terça-feira, das 19h30 às 21h · a partir de 01/12/2026, até 30/06/2027',
    )
    expect(scheduleSummary({ ...weekly, repeat: 'none' })).toBe('01/12/2026, das 19h30 às 21h')
    expect(scheduleSummary({ ...weekly, repeat: 'none', multiDay: true, endDate: '2026-12-03', endTime: '12:00' })).toBe(
      '01/12/2026 a 03/12/2026, das 19h30 do primeiro dia às 12h do último',
    )
  })
})

describe('recorrência: iCalendar', () => {
  it('gera RRULE, UNTIL em UTC e EXDATE no horário local', () => {
    expect(icsRecurrence({ ...weekly, repeatUntil: '2026-12-22', skipDates: [{ date: '2026-12-15' }] })).toEqual({
      rrule: 'FREQ=WEEKLY;BYDAY=TU;UNTIL=20261223T025959Z',
      exdates: ['20261215T193000'],
    })
    expect(icsRecurrence({ ...weekly, repeat: 'biweekly', weekdays: ['tuesday', 'thursday'] })?.rrule).toBe(
      'FREQ=WEEKLY;INTERVAL=2;WKST=SU;BYDAY=TU,TH',
    )
    expect(icsRecurrence({ ...weekly, repeat: 'monthly', monthlyMode: 'weekdayOfMonth' })?.rrule).toBe('FREQ=MONTHLY;BYDAY=1TU')
    expect(icsRecurrence({ ...weekly, repeat: 'monthly', monthlyMode: 'lastWeekdayOfMonth' })?.rrule).toBe('FREQ=MONTHLY;BYDAY=-1TU')
    expect(icsRecurrence({ ...weekly, repeat: 'monthly', monthlyMode: 'dayOfMonth' })?.rrule).toBe('FREQ=MONTHLY;BYMONTHDAY=1')
    expect(icsRecurrence({ ...weekly, repeat: 'none' })).toBeNull()
  })
})

describe('ocorrências de eventos', () => {
  const event = {
    id: 7,
    slug: 'reuniao',
    title: 'Reunião',
    ...weekly,
    ...seriesBounds(weekly)!,
  } as Event

  it('um evento semanal vira uma cópia por data, com link e chave próprios', () => {
    const occurrences = expandEvent(event, '2026-12-01', '2026-12-14')
    expect(occurrences.map((item) => item.startsAt)).toEqual(['2026-12-01T22:30:00.000Z', '2026-12-08T22:30:00.000Z'])
    expect(eventHref(occurrences[1])).toBe('/eventos/reuniao?data=2026-12-08')
    expect(occurrenceKey(occurrences[1])).toBe('7-2026-12-08')
    expect(firstOfEach(occurrences)).toHaveLength(1)
  })

  it('um evento único continua com o link de sempre', () => {
    const once = { ...event, repeat: 'none' as const }
    const [occurrence] = expandEvent(once, '2026-12-01', '2026-12-31')
    expect(eventHref(occurrence)).toBe('/eventos/reuniao')
    expect(expandEvent(once, '2026-12-02', '2026-12-31')).toEqual([])
  })
})
