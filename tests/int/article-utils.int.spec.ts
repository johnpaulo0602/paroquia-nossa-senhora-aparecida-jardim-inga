import { describe, expect, it } from 'vitest'

import {
  extractHeadings,
  formatShortDate,
  getReadingTime,
  initials,
  slugifyHeading,
  wasUpdated,
} from '@/lib/articles'

type Node = Record<string, unknown>

const text = (value: string): Node => ({ type: 'text', text: value })
const paragraph = (...children: Node[]): Node => ({ type: 'paragraph', children })
const heading = (tag: string, ...children: Node[]): Node => ({ type: 'heading', tag, children })
const doc = (...children: Node[]) => ({ root: { type: 'root', children } })

const words = (count: number) => Array.from({ length: count }, (_, i) => `palavra${i}`).join(' ')

describe('tempo de leitura', () => {
  it('conta as palavras de todos os nós de texto a 200 por minuto', () => {
    expect(getReadingTime(doc(paragraph(text(words(200)))))).toBe(1)
    expect(getReadingTime(doc(paragraph(text(words(201)))))).toBe(2)
    expect(
      getReadingTime(
        doc(
          heading('h2', text(words(100))),
          paragraph(text(words(250)), { type: 'link', children: [text(words(250))] }),
        ),
      ),
    ).toBe(3)
  })

  it('ignora espaços repetidos', () => {
    expect(getReadingTime(doc(paragraph(text(`  um   dois \n três  `))))).toBe(1)
  })

  it('nunca devolve menos de 1 minuto, nem para texto vazio', () => {
    expect(getReadingTime(doc())).toBe(1)
    expect(getReadingTime(doc(paragraph(text('   '))))).toBe(1)
    expect(getReadingTime(null)).toBe(1)
    expect(getReadingTime(undefined)).toBe(1)
  })
})

describe('títulos do artigo', () => {
  it('lista h2 e h3 em ordem, com ids sem acento', () => {
    expect(
      extractHeadings(
        doc(
          heading('h1', text('Título da página')),
          heading('h2', text('Prepare o presépio com o que tiver em casa')),
          paragraph(text('Texto')),
          heading('h3', text('Faça da montagem um momento de '), {
            type: 'link',
            children: [text('oração')],
          }),
          heading('h4', text('Detalhe')),
        ),
      ),
    ).toEqual([
      {
        id: 'prepare-o-presepio-com-o-que-tiver-em-casa',
        text: 'Prepare o presépio com o que tiver em casa',
        level: 2,
      },
      {
        id: 'faca-da-montagem-um-momento-de-oracao',
        text: 'Faça da montagem um momento de oração',
        level: 3,
      },
    ])
  })

  it('numera títulos repetidos', () => {
    expect(
      extractHeadings(
        doc(
          heading('h2', text('Oração')),
          heading('h3', text('Oração')),
          heading('h2', text('ORAÇÃO!')),
        ),
      ).map((item) => item.id),
    ).toEqual(['oracao', 'oracao-2', 'oracao-3'])
  })

  it('não repete os ids das seções da própria página', () => {
    expect(
      extractHeadings(doc(heading('h2', text('Fonte')), heading('h2', text('Leia também')))).map(
        (item) => item.id,
      ),
    ).toEqual(['fonte-2', 'leia-tambem-2'])
  })

  it('ignora títulos vazios e devolve lista vazia sem texto', () => {
    expect(extractHeadings(doc(heading('h2', text('  '))))).toEqual([])
    expect(extractHeadings(doc())).toEqual([])
    expect(extractHeadings(null)).toEqual([])
  })

  it('gera slugs em pt-BR', () => {
    expect(slugifyHeading('Ação de Graças: São João & Nossa Senhora')).toBe(
      'acao-de-gracas-sao-joao-nossa-senhora',
    )
    expect(slugifyHeading('???')).toBe('secao')
  })
})

describe('detalhes do artigo', () => {
  it('formata a data curta no fuso da paróquia', () => {
    expect(formatShortDate('2026-12-04T12:00:00.000Z')).toBe('4 dez 2026')
    expect(formatShortDate('2027-01-01T01:00:00.000Z')).toBe('31 dez 2026')
  })

  it('tira as iniciais do nome, sem títulos nem partículas', () => {
    expect(initials('Pe. João da Silva')).toBe('JS')
    expect(initials('Maria')).toBe('M')
    expect(initials('  ')).toBe('')
  })

  it('só considera atualizado depois de um dia', () => {
    expect(wasUpdated('2026-12-01T10:00:00Z', '2026-12-02T09:00:00Z')).toBe(false)
    expect(wasUpdated('2026-12-01T10:00:00Z', '2026-12-02T11:00:00Z')).toBe(true)
    expect(wasUpdated(null, '2026-12-02T11:00:00Z')).toBe(false)
  })
})
