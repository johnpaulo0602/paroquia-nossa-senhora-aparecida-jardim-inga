import { describe, expect, it } from 'vitest'

import { occurrenceICS, recurringICS } from '@/lib/celebration-ics'
import { getCelebrationsForDay, type CelebrationRule } from '@/lib/schedule'
import { secretariatHoursSummary } from '@/lib/secretariat-hours'

const now = new Date('2026-12-04T12:00:00Z')
const rule: CelebrationRule = {
  id: 4,
  title: 'Santa Missa',
  celebrationType: 'mass',
  community: { id: 1, name: 'Matriz' },
  weekday: 'friday',
  time: '19:00',
  notes: 'Com bênção',
}
const details = { location: 'Matriz · Rua 1', url: 'https://exemplo.org/horarios?missa=4' }
const unfold = (ics: string) => ics.replace(/\r\n /g, '')

describe('.ics de uma ocorrência', () => {
  it('escreve a data e o horário em UTC a partir de Brasília, com o horário mudado', () => {
    const [item] = getCelebrationsForDay('2026-12-11', {
      rules: [rule],
      exceptions: [{ id: 1, title: 'x', celebration: 4, community: 1, date: '2026-12-11', exceptionType: 'change', newTime: '20:00' }],
    })
    const ics = unfold(occurrenceICS(item, details, now))
    expect(ics).toContain('DTSTART:20261211T230000Z')
    expect(ics).toContain('DTEND:20261212T000000Z')
    expect(ics).toContain('SUMMARY:Santa Missa · Matriz')
    expect(ics).toContain('UID:missa-4-2026-12-11@paroquia-jardim-inga')
    expect(ics).not.toContain('RRULE')
  })

  it('usa o horário de término quando existe', () => {
    const [item] = getCelebrationsForDay('2026-12-05', {
      rules: [{ ...rule, id: 5, weekday: 'saturday', time: '15:00', endTime: '17:00' }],
      exceptions: [],
    })
    expect(occurrenceICS(item, details, now)).toContain('DTEND:20261205T200000Z')
  })
})

describe('.ics recorrente', () => {
  it('repete toda semana no fuso de Brasília, a partir da próxima data', () => {
    const ics = unfold(recurringICS(rule, { ...details, today: '2026-12-05', exceptions: [] }, now)!)
    expect(ics).toContain('TZID:America/Sao_Paulo')
    expect(ics).toContain('DTSTART;TZID=America/Sao_Paulo:20261211T190000')
    expect(ics).toContain('DTEND;TZID=America/Sao_Paulo:20261211T200000')
    expect(ics).toContain('RRULE:FREQ=WEEKLY;BYDAY=FR')
    expect(ics).toContain('DESCRIPTION:Com bênção')
  })

  it('respeita "Vale a partir de" e "Vale até" e lista cancelamentos como EXDATE', () => {
    const ics = unfold(
      recurringICS(
        { ...rule, validFrom: '2027-01-01', validTo: '2027-03-31' },
        {
          ...details,
          today: '2026-12-04',
          exceptions: [
            { id: 9, title: 'x', celebration: { id: 4 }, community: 1, date: '2027-02-12', exceptionType: 'cancellation' },
            { id: 10, title: 'x', celebration: 7, community: 1, date: '2027-02-19', exceptionType: 'cancellation' },
          ],
        },
        now,
      )!,
    )
    expect(ics).toContain('DTSTART;TZID=America/Sao_Paulo:20270101T190000')
    // 31/03 23:59:59 in Brasília is 01/04 02:59:59 UTC.
    expect(ics).toContain('RRULE:FREQ=WEEKLY;BYDAY=FR;UNTIL=20270401T025959Z')
    expect(ics).toContain('EXDATE;TZID=America/Sao_Paulo:20270212T190000')
    expect(ics).not.toContain('20270219')
  })

  it('não gera nada para uma regra que já acabou', () => {
    expect(recurringICS({ ...rule, validTo: '2026-12-01' }, { ...details, today: '2026-12-04', exceptions: [] }, now)).toBeNull()
  })
})

describe('horário da secretaria', () => {
  it('agrupa dias seguidos com o mesmo horário', () => {
    const period = { opensAt: '08:00', closesAt: '12:00', secondOpensAt: '14:00', secondClosesAt: '17:00' }
    expect(
      secretariatHoursSummary([
        { weekday: 'saturday', opensAt: '08:00', closesAt: '11:00' },
        { weekday: 'tuesday', ...period },
        { weekday: 'wednesday', ...period },
        { weekday: 'thursday', ...period },
        { weekday: 'friday', ...period },
      ]),
    ).toBe('Terça a sexta, das 08h00 às 12h00 e das 14h00 às 17h00 · Sábado, das 08h00 às 11h00')
    expect(secretariatHoursSummary([])).toBeNull()
  })
})

describe('.ics de uma missa mensal', () => {
  it('repete todo primeiro sábado do mês a partir da próxima data', () => {
    const ics = unfold(
      recurringICS(
        { ...rule, id: 30, weekday: 'saturday', monthWeek: 'first', time: '07:00' },
        { ...details, today: '2026-12-06', exceptions: [] },
        now,
      )!,
    )
    expect(ics).toContain('RRULE:FREQ=MONTHLY;BYDAY=1SA')
    expect(ics).toContain('DTSTART;TZID=America/Sao_Paulo:20270102T070000')
  })
})
