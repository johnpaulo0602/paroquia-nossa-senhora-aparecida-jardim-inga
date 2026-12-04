import { describe, expect, it } from 'vitest'

import { resolveCelebrationsForDates, summarizeMasses } from '@/lib/celebrations'

const matriz = { id: 1, name: 'Matriz Nossa Senhora Aparecida', type: 'matrix' }
const miguel = { id: 3, name: 'São Miguel Arcanjo', type: 'chapel' }

const rules = [
  { id: 10, title: 'Missa', celebrationType: 'mass' as const, community: matriz, weekday: 'tuesday', time: '07:00' },
  { id: 11, title: 'Missa', celebrationType: 'mass' as const, community: matriz, weekday: 'tuesday', time: '19:00' },
  { id: 12, title: 'Missa', celebrationType: 'mass' as const, community: miguel, weekday: 'tuesday', time: '19:30' },
  { id: 13, title: 'Confissões', celebrationType: 'confession' as const, community: matriz, weekday: 'tuesday', time: '16:00' },
]

describe('missas do dia', () => {
  it('lista as missas de cada dia numa linha, por comunidade', () => {
    const byDate = resolveCelebrationsForDates(rules, [], ['2026-12-08', '2026-12-09'])
    expect(summarizeMasses(byDate.get('2026-12-08')!)).toBe('7h e 19h na Matriz · 19h30 em São Miguel Arcanjo')
    expect(summarizeMasses(byDate.get('2026-12-09')!)).toBe('')
  })

  it('respeita cancelamentos, mudanças de horário e celebrações extras', () => {
    const exceptions = [
      { id: 1, title: 'Cancelada', celebration: 12, community: miguel, date: '2026-12-15T12:00:00.000Z', exceptionType: 'cancellation' as const },
      { id: 2, title: 'Mudou', celebration: 11, community: matriz, date: '2026-12-15T12:00:00.000Z', exceptionType: 'change' as const, newTime: '20:00' },
      { id: 3, title: 'Missa extra', community: miguel, date: '2026-12-15T12:00:00.000Z', exceptionType: 'extra' as const, newTime: '09:00' },
      { id: 4, title: 'Outro dia', celebration: 10, community: matriz, date: '2026-12-22T12:00:00.000Z', exceptionType: 'cancellation' as const },
    ]
    const byDate = resolveCelebrationsForDates(rules, exceptions, ['2026-12-08', '2026-12-15'])
    expect(summarizeMasses(byDate.get('2026-12-15')!)).toBe('7h e 20h na Matriz · 9h em São Miguel Arcanjo')
    // Exceptions only touch their own day.
    expect(summarizeMasses(byDate.get('2026-12-08')!)).toBe('7h e 19h na Matriz · 19h30 em São Miguel Arcanjo')
    expect(byDate.get('2026-12-15')!.every((item) => item.date === '2026-12-15')).toBe(true)
  })
})
