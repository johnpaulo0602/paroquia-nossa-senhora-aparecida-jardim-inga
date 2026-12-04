import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import ParishHistoryPage, { metadata } from '@/app/(frontend)/historia-paroquia/page'
import PatronPage from '@/app/(frontend)/padroeira/page'
import { CoverHeader } from '@/components/institutional/CoverHeader'
import { historyPage, historyTimeline } from '@/content/history'
import { patronPage } from '@/content/patron'

/** Renders on the server, as Next does, and parses the markup into a DOM. */
const renderToDOM = (element: Parameters<typeof renderToStaticMarkup>[0]) => {
  const host = document.createElement('div')
  host.innerHTML = renderToStaticMarkup(element)
  return host
}

const renderPage = () => renderToDOM(createElement(ParishHistoryPage))

describe('parish history page (/historia-paroquia)', () => {
  it('describes the page for search engines', () => {
    expect(metadata.title).toBe('A história da nossa paróquia')
  })

  it('shows the matrix facade as the cover, with its caption and no prototype caveat', () => {
    const page = renderPage()

    expect(page.querySelector('h1')?.textContent).toBe(historyPage.title)
    const cover = page.querySelector('figure img')
    expect(cover?.getAttribute('alt')).toBe(historyPage.cover.alt)
    expect(page.querySelector('figure > figcaption')?.textContent).toBe(
      'Matriz Nossa Senhora Aparecida, na Avenida Lucena Roriz, no Parque Estrela D’Alva IX.',
    )
    expect(page.textContent).not.toMatch(/prot[oó]tipo|imagem de referência|camiseta/i)
  })

  it('lists the parish milestones without the 2025 t-shirt entry', () => {
    const page = renderPage()

    expect(historyTimeline.some((entry) => entry.id === 'camiseta-2025')).toBe(false)
    const parishNav = page.querySelector('nav[aria-label="Navegar pela história da paróquia"]')
    expect(parishNav?.querySelectorAll('a')).toHaveLength(historyTimeline.length)
    expect(page.querySelector('nav[aria-label="Navegar pela história da padroeira"]')).not.toBeNull()
  })

  it('sends visitors to the secretariat to share their memories', () => {
    const links = [...renderPage().querySelectorAll('a')]
    const secretariat = links.find((link) => link.textContent?.includes('Fale com a secretaria'))

    expect(secretariat?.getAttribute('href')).toBe('/secretaria')
  })
})

describe('cover header shared by the institutional pages', () => {
  it('joins caption and credit on the patron page', () => {
    const page = renderToDOM(createElement(PatronPage))

    expect(page.querySelector('h1')?.textContent).toBe(patronPage.title)
    expect(page.querySelector('figure > figcaption')?.textContent).toBe(
      [patronPage.cover.caption, patronPage.cover.credit].filter(Boolean).join(' · '),
    )
  })

  it('leaves the caption out when the picture has none', () => {
    const header = renderToDOM(
      createElement(CoverHeader, {
        eyebrow: 'Paróquia',
        title: 'Título',
        intro: 'Introdução',
        cover: { src: '/images/fachada.webp', width: 1024, height: 374, alt: 'Fachada' },
      }),
    )

    expect(header.querySelector('figure img')?.getAttribute('alt')).toBe('Fachada')
    expect(header.querySelector('figcaption')).toBeNull()
  })
})
