import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { Post } from '@/payload-types'

const reflections = vi.hoisted(() => ({ posts: [] as Post[] }))

vi.mock('@/components/life/queries', () => ({
  getReflections: async () => reflections.posts,
  getLifeSiteSettings: async () => ({ liturgyUrl: null }),
}))

const { default: SpiritualityPage } = await import('@/app/(frontend)/vida/espiritualidade/page')
const { PostGrid } = await import('@/components/life/PostGrid')

const renderToDOM = (element: Parameters<typeof renderToStaticMarkup>[0]) => {
  const host = document.createElement('div')
  host.innerHTML = renderToStaticMarkup(element)
  return host
}

const reflection = {
  id: 1,
  slug: 'fazer-espaco-para-a-escuta',
  title: 'Fazer espaço para a escuta',
  summary: 'A atenção ao próximo começa quando encontramos tempo para ouvir.',
  cover: null,
} as unknown as Post

describe('espiritualidade (/vida/espiritualidade)', () => {
  beforeEach(() => {
    reflections.posts = []
  })

  it('sem reflexões publicadas, não mostra a seção nem texto de bastidor', async () => {
    const page = renderToDOM(await SpiritualityPage())

    expect(page.querySelector('#spirituality-reflections-title')).toBeNull()
    expect(page.textContent).not.toMatch(/serão apresentados aqui|Nenhuma reflexão/)
    expect(page.querySelector('h1')).not.toBeNull()
  })

  it('com reflexões, mostra a seção e o link para cada uma', async () => {
    reflections.posts = [reflection]
    const page = renderToDOM(await SpiritualityPage())

    expect(page.querySelector('#spirituality-reflections-title')?.textContent).toBe(
      'Leituras para refletir',
    )
    expect(page.querySelector('a[href="/reflexoes/fazer-espaco-para-a-escuta"]')).not.toBeNull()
  })
})

describe('lista de reflexões vazia', () => {
  it('fala com o visitante e aponta para as notícias', () => {
    const grid = renderToDOM(PostGrid({ posts: [] }))

    expect(grid.textContent).toContain('Ainda não há reflexões publicadas')
    expect(grid.textContent).toContain('acompanhe as notícias e os artigos da paróquia')
  })
})
