import { expect, test } from '@playwright/test'
import { getPayload, type Payload } from 'payload'

import config from '../../src/payload.config'

/** Marks the banners this suite creates, so they can be removed afterwards. */
const MARKER = 'teste:e2e-hero-hibrido'
const ART_ALT = 'TESTE E2E: Bazar beneficente, 12 de julho, das 9h às 17h, no salão paroquial.'
const PHOTO_TITLE = 'TESTE E2E: Foto com texto ao lado'

let payload: Payload

const cleanup = () =>
  payload.delete({
    collection: 'highlights',
    where: { internalNotes: { equals: MARKER } },
    overrideAccess: true,
  })

test.beforeAll(async () => {
  payload = await getPayload({ config })
  await cleanup()
  const media = await payload.find({ collection: 'media', limit: 2, overrideAccess: true })
  const [first, second = first] = media.docs
  if (!first) throw new Error('O banco de teste precisa de ao menos uma imagem.')

  const common = {
    destinationType: 'internal' as const,
    internalPath: '/agenda' as const,
    placement: ['home' as const],
    internalNotes: MARKER,
    _status: 'published' as const,
  }
  // Lowest order values, so these two come first in the carousel.
  await payload.create({
    collection: 'highlights',
    data: {
      ...common,
      bannerType: 'art',
      title: 'TESTE E2E arte',
      artDesktop: first.id,
      altText: ART_ALT,
      order: -1000,
    },
    overrideAccess: true,
  })
  await payload.create({
    collection: 'highlights',
    data: {
      ...common,
      bannerType: 'photo',
      title: PHOTO_TITLE,
      summary: 'Frase de apoio do teste.',
      image: second.id,
      ctaLabel: 'Ver agenda',
      order: -999,
    },
    overrideAccess: true,
  })
})

test.afterAll(async () => {
  await cleanup()
})

test.describe('carrossel híbrido da home', () => {
  // A rotação automática tem suíte própria; aqui ela disputaria com os cliques do teste.
  test.use({ reducedMotion: 'reduce' })

  test('mostra um slide de cada tipo, sem texto sobre a foto', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 850 })
    await page.goto('/')

    const carousel = page.getByRole('region', { name: 'Destaques da paróquia' })
    const live = carousel.locator('[aria-live]')

    // Art: the whole banner is a single link named by the alt text, with no visible text.
    const art = carousel.getByRole('link', { name: ART_ALT })
    await expect(art).toBeVisible()
    await expect(art.locator('img')).toHaveAttribute('alt', ART_ALT)
    await expect(art).toHaveText('')
    await expect(live).toContainText(`Destaque 1 de`)
    await expect(live).toContainText(ART_ALT)

    const height = await carousel.locator('[aria-roledescription="slide"]').first().boundingBox()

    await carousel.getByRole('button', { name: 'Próximo destaque' }).click()

    // Photo: title beside the photo, never on top of it.
    const title = carousel.getByRole('heading', { name: PHOTO_TITLE })
    await expect(title).toBeVisible()
    await expect(live).toContainText(PHOTO_TITLE)
    await expect(carousel.getByRole('link', { name: ART_ALT })).toHaveCount(0)

    const slide = carousel.locator('[aria-roledescription="slide"][data-active="true"]')
    const titleBox = await title.boundingBox()
    const photoBox = await slide.locator('img').first().boundingBox()
    expect(titleBox!.x + titleBox!.width).toBeLessThanOrEqual(photoBox!.x)

    // Same height for both slides: nothing below the carousel moves.
    const after = await slide.boundingBox()
    expect(after!.height).toBeCloseTo(height!.height, 0)

    // Keyboard: ← goes back to the art slide.
    await carousel.getByRole('button', { name: 'Destaque anterior' }).focus()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowLeft')
    await page.keyboard.press('ArrowLeft')
    await expect(live).toContainText(ART_ALT)
  })

  test('no celular, a foto vem antes do texto', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto('/')

    const carousel = page.getByRole('region', { name: 'Destaques da paróquia' })
    await carousel.getByRole('button', { name: /Exibir destaque 2:/ }).click()

    const slide = carousel.locator('[aria-roledescription="slide"][data-active="true"]')
    const photo = await slide.locator('img').first().boundingBox()
    const title = await slide.getByRole('heading', { name: PHOTO_TITLE }).boundingBox()
    expect(photo!.y + photo!.height).toBeLessThanOrEqual(title!.y)

    // The "Hoje na paróquia" band starts above the fold.
    const next = await page.getByRole('region', { name: 'Hoje na paróquia' }).boundingBox()
    expect(next!.y).toBeLessThan(812)
  })
})

test.describe('rotação automática', () => {
  test.use({ reducedMotion: 'no-preference' })

  test('gira sozinho, pausa e retoma pelo controle', async ({ page }) => {
    // Espera a rotação real acontecer três vezes (ida, pausa e retomada), ~20s de relógio.
    test.slow()
    await page.setViewportSize({ width: 1280, height: 850 })
    await page.goto('/')

    const carousel = page.getByRole('region', { name: 'Destaques da paróquia' })
    const live = carousel.locator('[aria-live]')

    // Rotating from the start: the control offers to pause and the live region stays quiet.
    const pause = carousel.getByRole('button', { name: 'Pausar rotação automática' })
    await expect(pause).toBeVisible()
    await expect(live).toHaveAttribute('aria-live', 'off')
    await expect(live).toContainText('Destaque 1 de')

    // Advances on its own to the next slide.
    await expect(live).toContainText('Destaque 2 de', { timeout: 10_000 })

    // Pause: with focus and pointer away from the carousel, nothing moves.
    await pause.click()
    await expect(
      carousel.getByRole('button', { name: 'Iniciar rotação automática' }),
    ).toBeVisible()
    await page.locator('main').click({ position: { x: 10, y: 10 } })
    const paused = (await live.textContent()) ?? ''
    await page.waitForTimeout(7_500)
    expect(await live.textContent()).toBe(paused)

    // Start again: rotation resumes even with the control focused and hovered.
    await carousel.getByRole('button', { name: 'Iniciar rotação automática' }).click()
    await expect(live).not.toHaveText(paused, { timeout: 10_000 })
  })
})

test.describe('rotação automática para quem prefere movimento reduzido', () => {
  test.use({ reducedMotion: 'reduce' })

  test('começa parada, à espera do controle', async ({ page }) => {
    await page.goto('/')

    const carousel = page.getByRole('region', { name: 'Destaques da paróquia' })
    const live = carousel.locator('[aria-live]')

    // Started paused: the control offers to start and the live region announces changes.
    await expect(
      carousel.getByRole('button', { name: 'Iniciar rotação automática' }),
    ).toBeVisible()
    await expect(live).toHaveAttribute('aria-live', 'polite')
    await expect(live).toContainText('Destaque 1 de')
  })
})
