import { act, createElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { HeroCarousel, type HeroSlide } from '@/components/home/HeroCarousel'

const slides: HeroSlide[] = [1, 2, 3].map((n) => ({
  kind: 'photo',
  id: n,
  href: `/comunicacao/destaque-${n}`,
  eyebrow: 'Comunicação',
  title: `Destaque ${n}`,
  summary: `Resumo do destaque ${n}.`,
  ctaLabel: 'Saiba mais',
  image: null,
}))

let reducedMotion = false
let root: Root | null = null

// React only flushes act() updates when the environment says it is a test.
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const render = () => {
  const host = document.body.appendChild(document.createElement('div'))
  root = createRoot(host)
  act(() => root!.render(createElement(HeroCarousel, { slides, autoPlay: true })))
}
const live = () => document.querySelector('[aria-live]')?.textContent ?? ''
const carousel = () => document.querySelector('section[aria-roledescription="carrossel"]')!
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))
const pointer = (type: 'mouseover' | 'mouseout') =>
  act(() => carousel().dispatchEvent(new MouseEvent(type, { bubbles: true })))

describe('carrossel de destaques', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    reducedMotion = false
    window.matchMedia = ((query: string) => ({
      matches: query.includes('reduce') ? reducedMotion : false,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia
  })

  afterEach(() => {
    act(() => root?.unmount())
    document.body.innerHTML = ''
    vi.useRealTimers()
  })

  it('gira sozinho e não tem botão de pausa', () => {
    render()

    expect(document.querySelector('button[aria-label*="rotação automática"]')).toBeNull()
    expect(live()).toContain('Destaque 1 de 3')
    wait(6000)
    expect(live()).toContain('Destaque 2 de 3')
  })

  it('para com o mouse sobre o banner e retoma quando ele sai', () => {
    render()

    pointer('mouseover')
    wait(12_000)
    expect(live()).toContain('Destaque 1 de 3')

    pointer('mouseout')
    wait(6000)
    expect(live()).toContain('Destaque 2 de 3')
  })

  it('para com o foco do teclado dentro do carrossel', () => {
    render()

    act(() => {
      const next = document.querySelector<HTMLButtonElement>(
        'button[aria-label="Próximo destaque"]',
      )!
      next.focus()
      next.click()
    })
    expect(live()).toContain('Destaque 2 de 3')
    wait(12_000)
    expect(live()).toContain('Destaque 2 de 3')
  })

  it('com movimento reduzido, não gira', () => {
    reducedMotion = true
    render()

    wait(12_000)
    expect(live()).toContain('Destaque 1 de 3')
  })
})
