import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import robots from '@/app/robots'
import {
  breadcrumbJsonLd,
  canonical,
  eventJsonLd,
  postJsonLd,
  postPath,
  siteJsonLd,
} from '@/lib/seo'
import type { Event, Post, SiteSetting } from '@/payload-types'

const SITE = 'https://www.aparecidajardiminga.com'

beforeEach(() => {
  vi.stubEnv('VERCEL', '')
  vi.stubEnv('NEXT_PUBLIC_SITE_URL', SITE)
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('canonical', () => {
  it('declara o caminho limpo da página', () => {
    expect(canonical('/horarios')).toEqual({ alternates: { canonical: '/horarios' } })
    expect(canonical('')).toEqual({ alternates: { canonical: '/' } })
    expect(canonical(null)).toEqual({})
  })
})

describe('postPath', () => {
  it('prefere Comunicação e cai para Reflexões', () => {
    expect(postPath({ slug: 'a', editorialAreas: ['communication', 'spirituality'] })).toBe(
      '/comunicacao/a',
    )
    expect(postPath({ slug: 'b', editorialAreas: ['pastorum'] })).toBe('/reflexoes/b')
    expect(postPath({ slug: 'c', editorialAreas: ['institutional'] })).toBeNull()
  })
})

describe('robots.txt', () => {
  it('libera o site em produção e aponta o sitemap', () => {
    vi.stubEnv('VERCEL', '1')
    vi.stubEnv('VERCEL_ENV', 'production')
    const result = robots()
    expect(result.rules).toMatchObject({ userAgent: '*', allow: '/' })
    expect(result.sitemap).toBe(`${SITE}/sitemap.xml`)
  })

  it('bloqueia os previews da Vercel, homologação incluída', () => {
    vi.stubEnv('VERCEL', '1')
    vi.stubEnv('VERCEL_ENV', 'preview')
    expect(robots()).toEqual({ rules: { userAgent: '*', disallow: '/' } })
  })
})

describe('JSON-LD', () => {
  it('descreve a paróquia como Church, com endereço, contatos e horário da secretaria', () => {
    const settings = {
      name: 'Paróquia Nossa Senhora Aparecida',
      address: 'Avenida Lucena Roriz',
      postalCode: '72850-010',
      phone: '(61) 3055-0747',
      instagramUrl: 'https://www.instagram.com/x/',
      secretariatHours: [
        {
          weekday: 'tuesday',
          opensAt: '08:00',
          closesAt: '12:00',
          secondOpensAt: '14:00',
          secondClosesAt: '17:00',
        },
      ],
    } as unknown as SiteSetting
    const [church, site] = siteJsonLd(settings)['@graph'] as Record<string, unknown>[]

    expect(church['@type']).toBe('Church')
    expect(church['@id']).toBe(`${SITE}/#paroquia`)
    expect(church.address).toMatchObject({
      streetAddress: 'Avenida Lucena Roriz',
      addressRegion: 'GO',
    })
    expect(church.telephone).toBe('(61) 3055-0747')
    expect(church.sameAs).toEqual(['https://www.instagram.com/x/'])
    expect(church.openingHoursSpecification).toHaveLength(2)
    expect(site).toMatchObject({ '@type': 'WebSite', publisher: { '@id': `${SITE}/#paroquia` } })
  })

  it('marca notícias como NewsArticle com datas e URL absoluta', () => {
    const post = {
      title: 'Título',
      summary: 'Resumo',
      format: 'news',
      publishedAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-02T10:00:00.000Z',
      createdAt: '2026-12-01T09:00:00.000Z',
      cover: { url: '/api/media/file/capa.jpg' },
    } as unknown as Post
    const data = postJsonLd(post, '/comunicacao/titulo')

    expect(data['@type']).toBe('NewsArticle')
    expect(data.url).toBe(`${SITE}/comunicacao/titulo`)
    expect(data.image).toBe(`${SITE}/api/media/file/capa.jpg`)
    expect(data.datePublished).toBe('2026-12-01T10:00:00.000Z')
    expect(data.author).toEqual({ '@id': `${SITE}/#paroquia` })
  })

  it('descreve o evento na data exibida', () => {
    const event = { title: 'Reunião', slug: 'reuniao' } as unknown as Event
    const data = eventJsonLd(
      event,
      '/eventos/reuniao',
      { startsAt: '2026-12-07T22:00:00.000Z', endsAt: '2026-12-07T23:30:00.000Z' },
      'Salão paroquial',
    )
    expect(data).toMatchObject({
      '@type': 'Event',
      startDate: '2026-12-07T22:00:00.000Z',
      location: { '@type': 'Place', name: 'Salão paroquial' },
    })
  })

  it('monta a trilha a partir do início', () => {
    const data = breadcrumbJsonLd([['Agenda', '/agenda']])
    expect(data.itemListElement.map((item) => item.item)).toEqual([`${SITE}/`, `${SITE}/agenda`])
  })
})
