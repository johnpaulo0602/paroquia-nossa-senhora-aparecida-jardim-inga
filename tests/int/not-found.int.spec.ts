import { createElement, type ComponentType } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import CatchAllNotFound, { metadata as catchAllMetadata } from '@/app/(frontend)/[...rest]/page'
import CommunicationNotFound from '@/app/(frontend)/comunicacao/[slug]/not-found'
import CommunityNotFound from '@/app/(frontend)/comunidades/[slug]/not-found'
import EventNotFound from '@/app/(frontend)/eventos/[slug]/not-found'
import NotFound, { metadata } from '@/app/(frontend)/not-found'
import PastoralNotFound from '@/app/(frontend)/pastorais/[slug]/not-found'
import ReflectionNotFound from '@/app/(frontend)/reflexoes/[slug]/not-found'
import { IconTile } from '@/components/site/IconTile'
import { missingContentCopy } from '@/components/site/NotFoundView'

/** Renders on the server, as Next does, and parses the markup into a DOM. */
const render = (component: ComponentType) => {
  const host = document.createElement('div')
  host.innerHTML = renderToStaticMarkup(createElement(component))
  return host
}

const links = (host: HTMLElement) =>
  [...host.querySelectorAll('a')].map((link) => [
    link.textContent?.trim(),
    link.getAttribute('href'),
  ])

describe('página não encontrada', () => {
  it('não é indexada e tem o título da aba também na rota que captura tudo', () => {
    expect(metadata).toEqual({ title: 'Página não encontrada', robots: { index: false } })
    expect(catchAllMetadata).toEqual(metadata)
    expect(() => CatchAllNotFound()).toThrow()
  })

  it('mostra a etiqueta, um único h1, os botões, os 4 atalhos e a nota', () => {
    const page = render(NotFound)

    expect(page.textContent).toContain('Erro 404')
    expect(page.querySelectorAll('h1')).toHaveLength(1)
    expect(page.querySelector('h1')?.textContent).toBe(
      'São Pedro procurou em todos os registros e não achou essa porta.',
    )
    expect(links(page)).toEqual([
      ['Voltar ao início', '/'],
      ['Ver missas e horários', '/horarios'],
      ['Missas e horários', '/horarios'],
      ['Agenda', '/agenda'],
      ['Notícias', '/comunicacao'],
      ['Secretaria', '/secretaria'],
      ['Avise a secretaria', '/contato'],
    ])
    const nav = page.querySelector('nav')
    expect(page.querySelector(`#${nav?.getAttribute('aria-labelledby')}`)?.textContent).toBe(
      'Talvez você esteja procurando',
    )
  })

  it('a ilustração é uma imagem com nome acessível, sem nada focável, e os ícones são decorativos', () => {
    const page = render(NotFound)
    const svg = page.querySelector('figure svg')

    expect(svg?.getAttribute('role')).toBe('img')
    expect(svg?.getAttribute('aria-label')).toMatch(
      /^Ilustração: São Pedro diante do portão dourado do céu/,
    )
    expect(svg?.getAttribute('viewBox')).toBe('0 0 560 480')
    expect(svg?.querySelectorAll('a, [tabindex]')).toHaveLength(0)
    expect(
      [...svg!.querySelectorAll('[data-motion]')].map((node) => node.getAttribute('data-motion')),
    ).toEqual(['cloud', 'keys', 'arm', 'question'])
    for (const icon of page.querySelectorAll('svg.icon'))
      expect(icon.getAttribute('aria-hidden')).toBe('true')
  })
})

describe('conteúdo não encontrado', () => {
  const routes = [
    ['post', CommunicationNotFound],
    ['event', EventNotFound],
    ['community', CommunityNotFound],
    ['pastoral', PastoralNotFound],
    ['reflection', ReflectionNotFound],
  ] as const

  it.each(routes)(
    'a rota de %s mostra o texto e a lista do seu tipo, sem os atalhos',
    (kind, component) => {
      const page = render(component)
      const copy = missingContentCopy[kind]

      expect(page.textContent).toContain('Conteúdo não encontrado')
      expect(page.querySelector('h1')?.textContent).toBe(copy.title)
      expect(page.textContent).toContain(copy.text)
      expect(links(page)).toEqual([
        [copy.listLabel, copy.listHref],
        ['Voltar ao início', '/'],
      ])
      expect(page.querySelector('nav')).toBeNull()
      expect(page.querySelector('figure svg[role="img"]')).not.toBeNull()
    },
  )

  it('cada tipo tem o seu título e a sua lista', () => {
    expect(missingContentCopy.post.title).toBe('Esta notícia saiu dos registros de São Pedro.')
    expect(missingContentCopy.event.text).toBe(
      'Ele pode ter sido arquivado ou removido. Veja a agenda da paróquia.',
    )
    expect(new Set(Object.values(missingContentCopy).map((copy) => copy.listHref)).size).toBe(5)
  })
})

describe('IconTile', () => {
  it('tem o tamanho de 40px', () => {
    const host = document.createElement('div')
    host.innerHTML = renderToStaticMarkup(createElement(IconTile, { name: 'clock', size: 40 }))
    expect(host.firstElementChild?.className).toMatch(/tile40/)
  })
})
