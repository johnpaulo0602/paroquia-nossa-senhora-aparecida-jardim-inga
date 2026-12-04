import { describe, expect, it } from 'vitest'

import { celebrationICSHref, closeDialogHref, parseScheduleQuery, scheduleHref } from '@/lib/schedule-url'

const today = '2026-12-04' // a Friday

describe('URL de /horarios', () => {
  it('lê dia, aba, modo, capela e missa, ignorando valores inválidos', () => {
    const { state, redirect } = parseScheduleQuery(
      { dia: '2026-12-08', tipo: 'confissoes', ver: 'capela', capela: 'Matriz', missa: '4', data: '2026-12-08' },
      today,
    )
    expect(redirect).toBeNull()
    expect(state).toEqual({ day: '2026-12-08', tab: 'confissoes', view: 'capela', chapel: 'matriz', celebration: '4', date: '2026-12-08' })

    const invalid = parseScheduleQuery({ dia: '2026-02-30', tipo: 'x', missa: 'drop table', data: '2026-12-08' }, today)
    expect(invalid.state).toMatchObject({ day: null, tab: 'missas', celebration: null, date: null })
    expect(parseScheduleQuery({ dia: today }, today).state.day).toBeNull()
    expect(parseScheduleQuery({ missa: 'extra-12' }, today).state.celebration).toBe('extra-12')
  })

  it('monta a URL canônica e a do modal', () => {
    const { state } = parseScheduleQuery({ dia: '2026-12-08' }, today)
    expect(scheduleHref(state)).toBe('/horarios?dia=2026-12-08')
    const open = scheduleHref(state, { celebration: '4', date: '2026-12-08' })
    expect(open).toBe('/horarios?dia=2026-12-08&missa=4&data=2026-12-08')
    expect(closeDialogHref(parseScheduleQuery({ dia: '2026-12-08', missa: '4', data: '2026-12-08' }, today).state)).toBe('/horarios?dia=2026-12-08')
    expect(celebrationICSHref('4', null)).toBe('/horarios/ics?missa=4')
    expect(celebrationICSHref('extra-2', '2026-12-08')).toBe('/horarios/ics?missa=extra-2&data=2026-12-08')
  })
})

describe('URLs antigas de /horarios', () => {
  it('?comunidade= vira "Por capela" com a capela aberta', () => {
    expect(parseScheduleQuery({ comunidade: 'matriz' }, today).redirect).toBe('/horarios?ver=capela&capela=matriz')
  })

  it('?dia=<dia da semana> vira a próxima data desse dia', () => {
    expect(parseScheduleQuery({ dia: 'sunday' }, today).redirect).toBe('/horarios?dia=2026-12-06')
    // Friday is today: the canonical URL leaves the day out.
    expect(parseScheduleQuery({ dia: 'friday' }, today).redirect).toBe('/horarios')
    expect(parseScheduleQuery({ dia: 'thursday' }, today).redirect).toBe('/horarios?dia=2026-12-10')
  })

  it('combina os parâmetros antigos e descarta ?periodo=', () => {
    expect(parseScheduleQuery({ comunidade: 'nossa-senhora-de-fatima', dia: 'tuesday', periodo: '6' }, today).redirect).toBe(
      '/horarios?dia=2026-12-08&ver=capela&capela=nossa-senhora-de-fatima',
    )
    expect(parseScheduleQuery({ periodo: '6' }, today).redirect).toBe('/horarios')
  })
})
