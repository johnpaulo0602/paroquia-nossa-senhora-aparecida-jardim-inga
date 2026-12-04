import { act, createElement, type ReactElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { DonationCard } from '@/components/contribution/DonationCard'
import { PIX_COPIED_MS, PixCopy } from '@/components/contribution/PixCopy'
import { getPixData } from '@/lib/pix'
import type { SiteSetting } from '@/payload-types'

// CNPJ fictício, só com dígitos verificadores válidos.
const pix = {
  keyType: 'cnpj' as const,
  key: '11.222.333/0001-81',
  beneficiaryName: 'Paróquia Teste',
  cnpj: '11222333000181',
  city: 'Luziânia',
}

const settings = (overrides: Partial<SiteSetting> = {}): SiteSetting =>
  ({
    id: 1,
    name: 'Paróquia Teste',
    phone: '(61) 3000-0000',
    whatsapp: '(61) 90000-0000',
    pix: { keyType: null, key: null, beneficiaryName: null, cnpj: null, city: null },
    ...overrides,
  }) as SiteSetting

// React's act() needs this flag outside a test renderer.
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let root: Root | null = null
let container: HTMLDivElement | null = null

const render = (element: ReactElement) => {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  act(() => root!.render(element))
}

const text = (node: Element | null | undefined) => node?.textContent?.trim() ?? ''
const byText = (selector: string, value: string | RegExp) =>
  [...document.querySelectorAll(selector)].find((node) =>
    typeof value === 'string' ? text(node) === value : value.test(text(node)),
  )
const button = () => document.querySelector('button')!
const status = () => document.querySelector('[role=status]')!

afterEach(() => {
  act(() => root?.unmount())
  container?.remove()
  root = null
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('dados do PIX', () => {
  it('sem chave ou com dado faltando, não há PIX', async () => {
    expect(await getPixData(settings())).toBeNull()
    expect(await getPixData(settings({ pix: { ...pix, city: '' } }))).toBeNull()
  })

  it('com chave inválida para o tipo, não há PIX', async () => {
    expect(await getPixData(settings({ pix: { ...pix, key: '11.222.333/0001-80' } }))).toBeNull()
  })

  it('com dados completos, gera o QR em SVG e formata o CNPJ', async () => {
    const data = await getPixData(settings({ pix }))
    expect(data?.qrSvg).toContain('<svg')
    expect(data?.cnpj).toBe('11.222.333/0001-81')
    expect(data?.keyTypeLabel).toBe('CNPJ')
    expect(data?.payload.startsWith('000201')).toBe(true)
  })
})

describe('card de doação', () => {
  it('mostra o card do PIX com a chave, o favorecido e o QR', async () => {
    const data = await getPixData(settings({ pix }))
    render(createElement(DonationCard, { pix: data, settings: settings({ pix }) }))
    expect(text(document.querySelector('h2'))).toBe('Doe por PIX')
    expect(byText('span', 'Chave PIX (CNPJ)')).toBeTruthy()
    expect(document.querySelectorAll('[role=img][aria-label="QR Code do PIX da paróquia"] svg')).toHaveLength(2)
    expect(text(document.querySelector('summary'))).toBe('Mostrar QR Code (para ler de outra tela)')
  })

  it('sem PIX, mostra o card da secretaria com WhatsApp e telefone', () => {
    render(createElement(DonationCard, { pix: null, settings: settings() }))
    expect(text(document.querySelector('h2'))).toBe('Fale com a secretaria')
    const whatsapp = byText('a', /Chamar no WhatsApp/)!
    expect(whatsapp.getAttribute('href')).toBe('https://wa.me/5561900000000')
    expect(byText('a', '(61) 3000-0000')?.getAttribute('href')).toBe('tel:6130000000')
  })
})

describe('copiar chave', () => {
  const renderCopy = () =>
    render(createElement(PixCopy, { pixKey: pix.key, keyTypeLabel: 'CNPJ' }))

  it('copia, agradece e volta ao normal depois de 2,6 s', async () => {
    vi.useFakeTimers()
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } })
    renderCopy()

    await act(async () => {
      button().click()
    })

    expect(writeText).toHaveBeenCalledWith(pix.key)
    expect(text(button())).toBe('Chave copiada')
    expect(status().textContent).toBe(
      'Obrigado pela sua partilha. Cole a chave no app do banco.',
    )

    act(() => vi.advanceTimersByTime(PIX_COPIED_MS))
    expect(text(button())).toBe('Copiar chave PIX')
    expect(status().textContent).toBe('')
  })

  it('se a cópia falha, seleciona a chave e pede para copiar', async () => {
    vi.stubGlobal('navigator', {
      ...navigator,
      clipboard: { writeText: vi.fn().mockRejectedValue(new Error('negado')) },
    })
    renderCopy()

    await act(async () => {
      button().click()
    })

    expect(status().textContent).toBe('Selecione a chave e copie')
    expect(String(window.getSelection())).toBe(pix.key)
  })
})
