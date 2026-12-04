import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { CelebrationDetails } from '@/components/schedule/CelebrationDetails'
import { CommunityAccordion } from '@/components/schedule/CommunityAccordion'
import { DevotionCards } from '@/components/schedule/DevotionCards'
import { WeeklyTable } from '@/components/schedule/WeeklyTable'
import { getCelebrationsForDay, weeklySchedule, type CelebrationRule } from '@/lib/schedule'
import type { Community } from '@/payload-types'

/** Renders on the server, as Next does, and parses the markup into a DOM. */
const renderToDOM = (element: Parameters<typeof renderToStaticMarkup>[0]) => {
  const host = document.createElement('div')
  host.innerHTML = renderToStaticMarkup(element)
  return host
}

const matriz = { id: 1, name: 'Matriz', slug: 'matriz', type: 'matrix' } as Community
const firstSaturday: CelebrationRule = {
  id: 13,
  title: 'Santa Missa',
  celebrationType: 'mass',
  community: matriz,
  weekday: 'saturday',
  monthWeek: 'first',
  time: '07:00',
}
const confession: CelebrationRule = {
  ...firstSaturday,
  id: 14,
  title: 'Confissões',
  celebrationType: 'confession',
  monthWeek: 'last',
  time: '15:00',
  endTime: '17:00',
}
const week = weeklySchedule([firstSaturday], { from: '2026-12-07', type: 'mass' })
const slotHref = () => '/horarios?missa=13'
const settings = { phone: null }

describe('missa mensal nos componentes de /horarios', () => {
  it('a grade semanal marca o horário com "1º do mês"', () => {
    const table = renderToDOM(
      createElement(WeeklyTable, { communities: [matriz], week, type: 'mass', todayIndex: 1, slotHref }),
    )
    const pill = table.querySelector('a[data-opener="13-semana"]')
    expect(pill?.textContent).toBe('07h00 1º do mês')
    // The visible text ("07h00 1º do mês") appears as is in the accessible name (axe keeps parentheses).
    expect(pill?.getAttribute('aria-label')).toContain('sábado às 07h00 1º do mês')
  })

  it('o acordeão por capela também mostra a marca do mês', () => {
    const accordion = renderToDOM(
      createElement(CommunityAccordion, { communities: [matriz], week, type: 'mass', openSlug: null, slotHref }),
    )
    expect(accordion.textContent).toContain('Sáb 07h00 (1º do mês)')
    expect(accordion.querySelector('a[data-opener="13-capela"]')?.getAttribute('aria-label')).toContain(
      'sábado às 07h00 1º do mês',
    )
  })

  it('os cards de confissão dizem a semana do mês', () => {
    const cards = renderToDOM(
      createElement(DevotionCards, {
        communities: [matriz],
        confession: weeklySchedule([confession], { from: '2026-12-07', type: 'confession' }),
        adoration: new Map(),
        whatsapp: null,
      }),
    )
    expect(cards.textContent).toContain('Sábado (último do mês), 15h00 às 17h00 · Matriz')
  })

  it('o detalhe da regra diz a frequência e oferece o calendário mensal', () => {
    const details = renderToDOM(
      createElement(CelebrationDetails, {
        found: { mode: 'week', rule: firstSaturday },
        community: matriz,
        settings,
        otherTimes: null,
        otherTimesLabel: '',
        shareUrl: 'https://exemplo.org/horarios?missa=13',
        today: '2026-12-04',
        titleId: 'titulo',
      }),
    )
    expect(details.querySelector('h2')?.textContent).toBe('07h00 · todo primeiro sábado do mês')
    expect(details.textContent).toContain('Vale todo primeiro sábado do mês')
    expect(details.textContent).toContain('Todo mês (todo primeiro sábado do mês)')
  })

  it('no dia, o detalhe lembra que a missa se repete todo mês', () => {
    const [item] = getCelebrationsForDay('2026-12-05', { rules: [firstSaturday], exceptions: [] })
    const details = renderToDOM(
      createElement(CelebrationDetails, {
        found: { mode: 'day', item, rule: firstSaturday },
        community: matriz,
        settings,
        otherTimes: null,
        otherTimesLabel: '',
        shareUrl: 'https://exemplo.org/horarios?missa=13&data=2026-12-05',
        today: '2026-12-04',
        titleId: 'titulo',
      }),
    )
    expect(details.textContent).toContain('Também todo primeiro sábado do mês neste horário')
    expect(details.textContent).toContain('Todo mês (todo primeiro sábado do mês)')
  })
})
