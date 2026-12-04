import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const illustrationName =
  'Ilustração: São Pedro diante do portão dourado do céu, com um molho de chaves na mão, coçando a cabeça enquanto procura num livro de registros'

const seriousViolations = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  return violations
    .filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
    .map((violation) => `${violation.id} (${violation.nodes.length}): ${violation.help}`)
}

test.describe('página não encontrada (São Pedro)', () => {
  test('URL inexistente responde 404 com o título, a ilustração e os 4 atalhos', async ({
    page,
  }) => {
    const response = await page.goto('/qualquer-coisa-inexistente')

    expect(response?.status()).toBe(404)
    await expect(page).toHaveTitle('Página não encontrada | Paróquia Nossa Senhora Aparecida')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'São Pedro procurou em todos os registros e não achou essa porta.',
    )
    await expect(page.getByRole('img', { name: illustrationName })).toBeVisible()

    const shortcuts = page.getByRole('navigation', { name: 'Talvez você esteja procurando' })
    await expect(shortcuts.getByRole('link')).toHaveText([
      'Missas e horários',
      'Agenda',
      'Notícias',
      'Secretaria',
    ])
    await expect(shortcuts.getByRole('link', { name: 'Agenda' })).toHaveAttribute('href', '/agenda')

    await expect(page.getByRole('link', { name: 'Voltar ao início' })).toHaveAttribute('href', '/')
    await expect(page.getByRole('link', { name: 'Avise a secretaria' })).toHaveAttribute(
      'href',
      '/contato',
    )
  })

  test('notícia inexistente mostra a variante de conteúdo', async ({ page }) => {
    const response = await page.goto('/comunicacao/slug-que-nao-existe')

    expect(response?.status()).toBe(404)
    await expect(page.getByText('Conteúdo não encontrado')).toBeVisible()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Esta notícia saiu dos registros de São Pedro.',
    )
    await expect(page.getByRole('link', { name: 'Ver notícias recentes' })).toHaveAttribute(
      'href',
      '/comunicacao',
    )
    await expect(page.getByRole('img', { name: illustrationName })).toBeVisible()
    await expect(
      page.getByRole('navigation', { name: 'Talvez você esteja procurando' }),
    ).toHaveCount(0)
  })

  test('evento inexistente aponta para a agenda', async ({ page }) => {
    const response = await page.goto('/eventos/slug-que-nao-existe')

    expect(response?.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Este evento saiu dos registros de São Pedro.',
    )
    await expect(page.getByRole('link', { name: 'Ver a agenda' })).toHaveAttribute(
      'href',
      '/agenda',
    )
  })

  test('sem violações sérias de acessibilidade nas duas variantes', async ({ page }) => {
    for (const route of ['/qualquer-coisa-inexistente', '/comunicacao/slug-que-nao-existe']) {
      await page.goto(route)
      expect(await seriousViolations(page), route).toEqual([])
    }
  })

  test('no celular a ilustração vem antes do título e não há rolagem lateral', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto('/qualquer-coisa-inexistente')

    const illustration = await page.getByRole('img', { name: illustrationName }).boundingBox()
    const title = await page.getByRole('heading', { level: 1 }).boundingBox()
    expect(illustration!.y).toBeLessThan(title!.y)

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow).toBeLessThanOrEqual(0)
  })
})

test.describe('movimento reduzido', () => {
  test.use({ reducedMotion: 'reduce' })

  test('os grupos animados da ilustração ficam parados', async ({ page }) => {
    await page.goto('/qualquer-coisa-inexistente')

    const names = await page
      .getByRole('img', { name: illustrationName })
      .locator('[data-motion]')
      .evaluateAll((elements) => elements.map((element) => getComputedStyle(element).animationName))

    expect(names).toHaveLength(4)
    expect(names.every((name) => name === 'none')).toBe(true)
  })

  test('sem a preferência, as chaves balançam', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'no-preference' })
    const page = await context.newPage()
    await page.goto('/qualquer-coisa-inexistente')

    const name = await page
      .getByRole('img', { name: illustrationName })
      .locator('[data-motion="keys"]')
      .evaluate((element) => getComputedStyle(element).animationName)
    expect(name).not.toBe('none')
    await context.close()
  })
})
