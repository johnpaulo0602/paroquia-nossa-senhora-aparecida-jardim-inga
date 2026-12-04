import { describe, expect, it } from 'vitest'

import { parishDateKey } from '@/lib/agenda'
import {
  everyRule,
  getCelebrationsForDay,
  monthWeekTag,
  longDate,
  nextDayWithCelebrations,
  resolveCelebrationsForDate,
  weeklySchedule,
  weeklySummary,
  type CelebrationException,
  type CelebrationRule,
} from '@/lib/schedule'

const matriz = { id: 10, name: 'Matriz', region: 'Jardim Ingá' }
const fatima = { id: 11, name: 'Nossa Senhora de Fátima' }

const rules: CelebrationRule[] = [
  { id: 1, title: 'Santa Missa', celebrationType: 'mass', community: matriz, weekday: 'sunday', time: '19:00' },
  { id: 6, title: 'Santa Missa', celebrationType: 'mass', community: matriz, weekday: 'sunday', time: '07:30' },
  {
    id: 2,
    title: 'Santa Missa',
    celebrationType: 'mass',
    community: fatima,
    weekday: 'sunday',
    time: '09:00',
    validFrom: '2026-01-01',
    validTo: '2026-12-31',
  },
  { id: 3, title: 'Santa Missa', celebrationType: 'mass', community: matriz, weekday: 'friday', time: '19:00' },
  { id: 4, title: 'Santa Missa', celebrationType: 'mass', community: fatima, weekday: 'tuesday', time: '19:00' },
  {
    id: 5,
    title: 'Confissões',
    celebrationType: 'confession',
    community: matriz,
    weekday: 'saturday',
    time: '15:00',
    endTime: '17:00',
  },
  { id: 7, title: 'Santa Missa', celebrationType: 'mass', community: matriz, weekday: 'friday', time: '07:00', active: false },
]

// 2026-12-08 is a Tuesday; 2026-12-04 a Friday; 2026-12-06 a Sunday.
const feastDay: CelebrationException[] = [
  { id: 20, title: 'Missa da Imaculada', celebration: 4, community: 11, date: '2026-12-08', exceptionType: 'change', newTime: '18:00', reason: 'Por causa da procissão.' },
  { id: 21, title: 'Missa solene', community: matriz, date: '2026-12-08', exceptionType: 'extra', newTime: '19:00', feastName: 'Imaculada Conceição' },
  { id: 22, title: 'Missa extra', community: matriz, date: '2026-12-08T00:00:00.000Z', exceptionType: 'extra', newTime: '07:00' },
]

describe('getCelebrationsForDay', () => {
  it('lista os horários regulares do dia em ordem e respeita validade e "Mostrar no site"', () => {
    const sunday = getCelebrationsForDay('2026-12-06', { rules, exceptions: [] })
    expect(sunday.map((item) => [item.time, item.status])).toEqual([
      ['07:30', 'regular'],
      ['09:00', 'regular'],
      ['19:00', 'regular'],
    ])
    expect(getCelebrationsForDay('2027-01-03', { rules, exceptions: [] }).map((item) => item.id)).toEqual(['6', '1'])
    expect(getCelebrationsForDay('2026-12-04', { rules, exceptions: [] }).map((item) => item.id)).toEqual(['3'])
  })

  it('filtra pelo tipo; a celebração extra conta como missa', () => {
    expect(getCelebrationsForDay('2026-12-05', { rules, exceptions: [], type: 'confession' })).toMatchObject([
      { time: '15:00', endTime: '17:00', celebrationType: 'confession' },
    ])
    expect(getCelebrationsForDay('2026-12-05', { rules, exceptions: [], type: 'mass' })).toEqual([])
    expect(getCelebrationsForDay('2026-12-08', { rules, exceptions: feastDay, type: 'confession' })).toEqual([])
    expect(getCelebrationsForDay('2026-12-08', { rules, exceptions: feastDay, type: 'mass' })).toHaveLength(3)
  })

  it('aplica missa extra, mudança de horário e festa', () => {
    const day = getCelebrationsForDay('2026-12-08', { rules, exceptions: feastDay })
    expect(day.map((item) => [item.id, item.time, item.status, item.previousTime, item.feastName])).toEqual([
      ['extra-22', '07:00', 'extra', null, null],
      ['4', '18:00', 'changed', '19:00', null],
      ['extra-21', '19:00', 'extra', null, 'Imaculada Conceição'],
    ])
    expect(day[1].reason).toBe('Por causa da procissão.')
    expect(day[2]).toMatchObject({ title: 'Missa solene', celebration: null, celebrationType: 'mass' })
    expect(day[1].celebration?.id).toBe(4)
  })

  it('mantém o cancelamento na lista, marcado como cancelado', () => {
    const day = getCelebrationsForDay('2026-12-06', {
      rules,
      exceptions: [
        { id: 30, title: 'Sem missa', celebration: { id: 2 }, community: 11, date: '2026-12-06', exceptionType: 'cancellation', reason: 'Reforma' },
      ],
    })
    expect(day.find((item) => item.id === '2')).toMatchObject({ status: 'cancelled', time: '09:00', reason: 'Reforma' })
    expect(resolveCelebrationsForDate(rules, [{ id: 30, title: 'x', celebration: 2, community: 11, date: '2026-12-06', exceptionType: 'cancellation' }], '2026-12-06').map((item) => item.id)).toEqual(['6', '1'])
  })

  it('festa sem horário escolhido marca todos os horários da comunidade, sem mudar a hora', () => {
    const day = getCelebrationsForDay('2026-12-06', {
      rules,
      exceptions: [{ id: 40, title: 'Festa', community: 10, date: '2026-12-06', exceptionType: 'feast', feastName: 'Padroeira' }],
    })
    expect(day.map((item) => [item.id, item.status, item.feastName])).toEqual([
      ['6', 'regular', 'Padroeira'],
      ['2', 'regular', null],
      ['1', 'regular', 'Padroeira'],
    ])
  })

  it('mudança para o mesmo horário não vira "horário especial" e desloca o término', () => {
    const same = getCelebrationsForDay('2026-12-04', {
      rules,
      exceptions: [{ id: 50, title: 'x', celebration: 3, community: 10, date: '2026-12-04', exceptionType: 'change', newTime: '19:00', feastName: 'Festa' }],
    })
    expect(same[0]).toMatchObject({ status: 'regular', previousTime: null, feastName: 'Festa' })

    const moved = getCelebrationsForDay('2026-12-05', {
      rules,
      exceptions: [{ id: 51, title: 'x', celebration: 5, community: 10, date: '2026-12-05', exceptionType: 'change', newTime: '16:00' }],
    })
    expect(moved[0]).toMatchObject({ time: '16:00', endTime: '18:00', previousTime: '15:00', status: 'changed' })
  })
})

describe('dias no fuso da paróquia', () => {
  it('vira o dia à meia-noite de Brasília, não à de Greenwich', () => {
    // 02h UTC on Saturday the 5th is still Friday the 4th, 23h, in Brasília.
    const lateFriday = parishDateKey(new Date('2026-12-05T02:00:00Z'))
    expect(lateFriday).toBe('2026-12-04')
    expect(getCelebrationsForDay(lateFriday, { rules, exceptions: [] }).map((item) => item.id)).toEqual(['3'])
    expect(parishDateKey(new Date('2026-12-05T03:00:00Z'))).toBe('2026-12-05')
    expect(longDate('2026-12-04')).toBe('sexta-feira, 4 de dezembro')
  })

  it('o próximo dia com missa atravessa a semana', () => {
    // Saturday the 5th has only a confession: the next mass is on Sunday the 6th.
    const next = nextDayWithCelebrations('2026-12-04', { rules, exceptions: [], type: 'mass' })
    expect(next?.date).toBe('2026-12-06')
    // From Sunday the 27th (end of the year) the next is Tuesday the 29th.
    expect(nextDayWithCelebrations('2026-12-27', { rules, exceptions: [], type: 'mass' })?.date).toBe('2026-12-29')
    expect(nextDayWithCelebrations('2026-12-04', { rules: [], exceptions: [] })).toBeNull()
  })
})

describe('semana por comunidade', () => {
  it('agrupa os horários por comunidade e dia e resume a semana', () => {
    const week = weeklySchedule(rules, { from: '2026-12-04', type: 'mass' })
    expect(weeklySummary(week.get('10'))).toBe('Dom 07h30 e 19h00 · Sex 19h00')
    expect(weeklySummary(week.get('11'))).toBe('Dom 09h00 · Ter 19h00')
    expect(weeklySummary(weeklySchedule(rules, { from: '2026-12-04', type: 'confession' }).get('10'))).toBe(
      'Sáb 15h00 às 17h00',
    )
    expect(weeklySummary(week.get('99'))).toBeNull()
  })

  it('usa a validade do próximo dia de cada semana', () => {
    // From the 30th, the next Sunday is 2027-01-03: rule 2 (valid until 2026-12-31) is gone.
    expect(weeklySummary(weeklySchedule(rules, { from: '2026-12-30', type: 'mass' }).get('11'))).toBe('Ter 19h00')
  })
})

describe('missa mensal (uma semana do mês)', () => {
  const firstSaturday: CelebrationRule = {
    id: 30,
    title: 'Santa Missa',
    celebrationType: 'mass',
    community: matriz,
    weekday: 'saturday',
    monthWeek: 'first',
    time: '07:00',
  }

  it('só acontece no primeiro sábado do mês', () => {
    // December 2026: Saturdays are 5, 12, 19 and 26; January 2027 starts on a Friday (Saturday 2).
    expect(getCelebrationsForDay('2026-12-05', { rules: [firstSaturday], exceptions: [] })).toHaveLength(1)
    expect(getCelebrationsForDay('2026-12-12', { rules: [firstSaturday], exceptions: [] })).toHaveLength(0)
    expect(getCelebrationsForDay('2027-01-02', { rules: [firstSaturday], exceptions: [] })).toHaveLength(1)
  })

  it('a última semana pega o último sábado, mesmo quando o mês tem cinco', () => {
    const last = { ...firstSaturday, monthWeek: 'last' }
    expect(getCelebrationsForDay('2026-12-26', { rules: [last], exceptions: [] })).toHaveLength(1)
    expect(getCelebrationsForDay('2026-12-19', { rules: [last], exceptions: [] })).toHaveLength(0)
  })

  it('aparece na semana com a marca do mês e diz a frequência por extenso', () => {
    const week = weeklySchedule([...rules, firstSaturday], { from: '2026-12-07', type: 'mass' })
    expect(weeklySummary(week.get('10'))).toBe('Dom 07h30 e 19h00 · Sex 19h00 · Sáb 07h00 (1º do mês)')
    expect(everyRule(firstSaturday)).toBe('todo primeiro sábado do mês')
    expect(everyRule({ weekday: 'friday', monthWeek: 'last' })).toBe('toda última sexta do mês')
    expect(monthWeekTag({ weekday: 'friday', monthWeek: 'first' })).toBe('1ª do mês')
    expect(everyRule({ weekday: 'friday', monthWeek: 'every' })).toBe('toda sexta')
  })
})
