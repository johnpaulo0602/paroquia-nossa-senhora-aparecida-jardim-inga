import { expect, test } from '@playwright/test'

test.describe('página inicial', () => {
  test('as seções aparecem na ordem do desenho', async ({ page }) => {
    await page.goto('/')
    const order = [
      'Hoje na paróquia',
      'A vida da Igreja, mais perto de você.',
      'Na nossa agenda',
      'A igreja azul. Uma história de encontros.',
      'A fé acompanha cada etapa da vida.',
      'Uma paróquia. Muitos lugares de encontro.',
      'Projetos e parcerias',
    ]
    const tops: number[] = []
    for (const name of order) {
      const box = await page.locator('main').getByRole('region', { name, exact: true }).boundingBox()
      expect(box, name).not.toBeNull()
      tops.push(box!.y)
    }
    expect(tops).toEqual([...tops].sort((a, b) => a - b))

    // One h1 on the page; the old "Próxima celebração" strip and faith box are gone.
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.getByText('Próxima celebração')).toHaveCount(0)
    await expect(page.getByText('Um tempo para a sua fé')).toHaveCount(0)
  })

  test('uma missa do quadro abre o detalhe em diálogo', async ({ page }) => {
    await page.goto('/')
    const today = page.getByRole('region', { name: 'Hoje na paróquia' })
    const mass = today.locator('a[aria-haspopup="dialog"]').first()
    await mass.click()

    await expect(page).toHaveURL(/\?missa=[^&]+&data=\d{4}-\d{2}-\d{2}/)
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(page).toHaveURL(/\/$/)
  })

  test('os atalhos levam às páginas', async ({ page }) => {
    await page.goto('/')
    const shortcuts = page.getByRole('navigation', { name: 'Atalhos' }).getByRole('link')
    await expect(shortcuts).toHaveCount(4)

    const first = shortcuts.first()
    const href = await first.getAttribute('href')
    expect(href).toMatch(/^\//)
    await first.click()
    await expect(page).toHaveURL(new RegExp(`${href}$`))
  })

  test('cada cartão é um único link', async ({ page }) => {
    await page.goto('/')
    const nested = await page.locator('main a a').count()
    expect(nested).toBe(0)
  })

  test.describe('no celular', () => {
    test.use({ viewport: { width: 375, height: 812 } })

    test('o carrossel de comunidades rola na horizontal, também pelo teclado', async ({ page }) => {
      await page.goto('/')
      const list = page.getByRole('list', { name: 'Comunidades da paróquia' })
      await list.scrollIntoViewIfNeeded()

      const sizes = await list.evaluate((element) => ({ client: element.clientWidth, scroll: element.scrollWidth }))
      expect(sizes.scroll).toBeGreaterThan(sizes.client)

      await list.focus()
      await page.keyboard.press('ArrowRight')
      await expect.poll(() => list.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)
    })

    test('a página não rola na horizontal', async ({ page }) => {
      await page.goto('/')
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow).toBeLessThanOrEqual(0)
    })
  })
})

test('a faixa de contato fica fora da home e o rodapé aparece em todas as páginas', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#footer-contact-title')).toHaveCount(0)
  await expect(page.locator('footer')).toBeVisible()

  for (const route of ['/agenda', '/horarios', '/comunicacao']) {
    await page.goto(route)
    await expect(page.locator('#footer-contact-title'), route).toHaveCount(1)
    await expect(page.locator('footer').getByRole('link', { name: /Fale com a paróquia/ }), route).toBeVisible()
  }
})
