import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import type { Highlight } from '@/payload-types'
import { getCMS } from '@/lib/payload'

/** Marks the records this suite creates, so they can be removed afterwards. */
const MARKER = 'teste:highlights-banner-type'

let payload: Payload
let mediaId: number

type HighlightInput = Omit<Highlight, 'id' | 'createdAt' | 'updatedAt'>

const base = (): Partial<HighlightInput> => ({
  destinationType: 'internal',
  internalPath: '/horarios',
  placement: ['home'],
  order: 99,
  internalNotes: MARKER,
  _status: 'draft',
})

const create = (data: Partial<HighlightInput>) =>
  payload.create({
    collection: 'highlights',
    data: { ...base(), ...data } as HighlightInput,
    draft: true,
    overrideAccess: true,
  })

const cleanup = () =>
  payload.delete({
    collection: 'highlights',
    where: { internalNotes: { equals: MARKER } },
    overrideAccess: true,
  })

describe('banners do carrossel: tipo de banner', () => {
  beforeAll(async () => {
    payload = await getCMS()
    const media = await payload.find({ collection: 'media', limit: 1, overrideAccess: true })
    if (!media.docs[0]) throw new Error('O banco de teste precisa de ao menos uma imagem.')
    mediaId = media.docs[0].id
    await cleanup()
  })

  afterAll(async () => {
    await cleanup()
  })

  it('recusa arte pronta sem texto alternativo', async () => {
    await expect(
      create({ bannerType: 'art', title: 'Arte sem alt', artDesktop: mediaId }),
    ).rejects.toThrow(/texto alternativo/i)
  })

  it('recusa arte pronta sem a arte para computador', async () => {
    await expect(
      create({ bannerType: 'art', title: 'Arte sem imagem', altText: 'Festa junina, 20/6' }),
    ).rejects.toThrow(/arte para computador/i)
  })

  it('recusa foto + texto sem foto', async () => {
    await expect(create({ bannerType: 'photo', title: 'Foto sem imagem' })).rejects.toThrow(
      /foto do banner/i,
    )
  })

  it('recusa foto + texto sem título', async () => {
    await expect(create({ bannerType: 'photo', image: mediaId })).rejects.toThrow(/título/i)
  })

  it('aceita arte pronta completa, sem arte para celular', async () => {
    const doc = await create({
      bannerType: 'art',
      title: 'Arte completa',
      artDesktop: mediaId,
      altText: 'Quermesse da paróquia, 20 de junho, às 18h. Entrada gratuita.',
    })

    expect(doc.bannerType).toBe('art')
    expect(doc.artMobile ?? null).toBeNull()
  })

  it('usa foto + texto quando o tipo não é informado', async () => {
    const doc = await create({ title: 'Foto padrão', image: mediaId })
    expect(doc.bannerType).toBe('photo')
  })

  it('confere atualizações parciais contra o banner salvo', async () => {
    const doc = await create({ bannerType: 'photo', title: 'Vai virar arte', image: mediaId })
    const update = (data: Partial<HighlightInput>) =>
      payload.update({
        collection: 'highlights',
        id: doc.id,
        data,
        draft: true,
        overrideAccess: true,
      })

    // Changing only the order keeps the stored title and image valid.
    await expect(update({ order: 98 })).resolves.toMatchObject({ order: 98 })
    // Switching to art without the art fields is refused.
    await expect(update({ bannerType: 'art' })).rejects.toThrow(/arte para computador/i)
  })
})
