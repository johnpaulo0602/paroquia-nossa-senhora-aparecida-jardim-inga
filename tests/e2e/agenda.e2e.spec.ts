import { expect, test, type Page } from '@playwright/test'

/** A month far in the past: certainly without events, so the checks don't depend on data. */
const EMPTY_MONTH = '2020-01'

const views = (page: Page) => page.getByRole('navigation', { name: 'Modo de visualização' })

test.describe('agenda no desktop', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('troca entre Lista e Calendário', async ({ page }) => {
    await page.goto('/agenda')
    await views(page).getByRole('link', { name: 'Calendário' }).click()
    await expect(page).toHaveURL(/[?&]ver=calendario/)
    await expect(views(page).getByRole('link', { name: 'Calendário' })).toHaveAttribute('aria-current', 'page')
    await expect(page.locator('table').filter({ has: page.locator('th[scope="col"]') }).first()).toBeVisible()
    await expect(page.getByText('Dia selecionado')).toBeVisible()

    await views(page).getByRole('link', { name: 'Lista' }).click()
    await expect(page).not.toHaveURL(/ver=calendario/)
    await expect(page.getByRole('heading', { level: 2, name: 'A partir de hoje' })).toBeVisible()
  })

  test('filtra por comunidade ao mudar o select', async ({ page }) => {
    await page.goto('/agenda')
    const bar = page.locator('form[data-autosubmit]')
    const select = bar.getByLabel('Comunidade')
    const option = select.locator('option').nth(1)
    const slug = await option.getAttribute('value')
    const name = (await option.textContent())!.trim()

    await select.selectOption(slug!)
    await expect(page).toHaveURL(new RegExp(`[?&]comunidade=${slug}`))
    await expect(page.locator('form[data-autosubmit]').getByLabel('Comunidade')).toHaveValue(slug!)
    // Every event listed belongs to that community.
    const places = page.locator('article p > span:first-child')
    for (const place of await places.allTextContents()) expect(place).toContain(name)
  })

  test('seleciona um dia no minicalendário', async ({ page }) => {
    await page.goto('/agenda?mes=2026-12')
    const day = page.getByRole('link', { name: /^15 de dezembro/ }).first()
    await day.click()
    await expect(page).toHaveURL(/[?&]dia=2026-12-15/)
    await expect(page.getByRole('link', { name: /^15 de dezembro/ }).first()).toHaveAttribute('aria-current', 'date')
    // The day's group, or the empty state when the month has no events.
    await expect(page.locator('#dia-2026-12-15').or(page.getByRole('heading', { name: /^Nada marcado/ }))).toBeVisible()
  })

  test('seleciona um dia no calendário e mostra o painel do dia', async ({ page }) => {
    await page.goto('/agenda?ver=calendario&mes=2026-12')
    await page.getByRole('link', { name: /^10 de dezembro/ }).click()
    await expect(page).toHaveURL(/dia=2026-12-10/)
    await expect(page.getByRole('heading', { level: 2, name: /Quinta-feira, 10 de dezembro/ })).toBeVisible()
    await expect(page.getByText('Missas do dia', { exact: true })).toBeVisible()
  })

  test('estado vazio oferece saídas', async ({ page }) => {
    await page.goto(`/agenda?mes=${EMPTY_MONTH}`)
    await expect(page.getByRole('heading', { name: 'Nada marcado por enquanto' })).toBeVisible()
    await expect(page.getByText('As missas de rotina seguem o horário de sempre.')).toBeVisible()
    await expect(page.getByText('Nenhum evento encontrado')).toHaveCount(0)

    await page.goto(`/agenda?mes=${EMPTY_MONTH}&comunidade=matriz`)
    await expect(page.getByRole('heading', { name: /^Nada marcado em / })).toBeVisible()
    await page.getByRole('link', { name: 'Ver todas as comunidades' }).click()
    await expect(page).not.toHaveURL(/comunidade=/)
  })

  test('URLs antigas redirecionam de forma permanente', async ({ page }) => {
    const response = await page.request.get('/agenda?periodo=arquivo', { maxRedirects: 0 })
    expect(response.status()).toBe(308)
    expect(response.headers().location).toMatch(/\/agenda\?anteriores=1$/)

    await page.goto('/agenda?periodo=mes&mes=2026-11&visualizacao=calendario')
    await expect(page).toHaveURL(/\/agenda\?mes=2026-11&ver=calendario$/)
  })
})

test.describe('agenda no celular', () => {
  test.use({ viewport: { width: 375, height: 812 } })

  test('abre e fecha o painel de filtros', async ({ page }) => {
    await page.goto('/agenda')
    const dialog = page.getByRole('dialog', { name: 'Filtros' })
    const trigger = page.getByRole('link', { name: /^Filtros/ })

    await trigger.click()
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('radio', { name: 'Todas as comunidades' })).toBeChecked()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()

    await trigger.click()
    await dialog.getByRole('button', { name: 'Fechar filtros' }).click()
    await expect(dialog).toBeHidden()

    // A tap outside the panel (on the backdrop) closes it too.
    await trigger.click()
    await page.mouse.click(180, 20)
    await expect(dialog).toBeHidden()
  })

  test('aplica filtros pelo painel e mostra chips removíveis', async ({ page }) => {
    await page.goto(`/agenda?mes=${EMPTY_MONTH}`)
    await page.getByRole('link', { name: /^Filtros/ }).click()
    const dialog = page.getByRole('dialog', { name: 'Filtros' })
    await dialog.getByText('Formação', { exact: true }).click()
    await dialog.getByRole('button', { name: /^Ver / }).click()

    await expect(page).toHaveURL(/tipo=formation/)
    await expect(dialog).toBeHidden()
    const chip = page.getByRole('link', { name: 'Remover filtro Formação' })
    await expect(chip).toBeVisible()
    await chip.click()
    await expect(page).not.toHaveURL(/tipo=/)
  })

  test('faixa da semana seleciona o dia com alvos de 44px', async ({ page }) => {
    await page.goto('/agenda?dia=2026-12-16')
    const strip = page.getByRole('navigation', { name: 'Dias da semana' })
    const days = strip.getByRole('listitem').getByRole('link')
    await expect(days).toHaveCount(7)
    const box = await days.first().boundingBox()
    expect(box!.height).toBeGreaterThanOrEqual(44)
    expect(box!.width).toBeGreaterThanOrEqual(44)
    await expect(strip.getByRole('link', { name: /16 de dezembro/ })).toHaveAttribute('aria-current', 'date')

    await strip.getByRole('link', { name: /17 de dezembro/ }).click()
    await expect(page).toHaveURL(/dia=2026-12-17/)
  })
})

test.describe('agenda sem JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } })

  test('o formulário de filtros funciona com o botão Aplicar', async ({ page }) => {
    await page.goto(`/agenda?mes=${EMPTY_MONTH}`)
    const bar = page.locator('form[data-autosubmit]')
    await bar.getByLabel('Tipo').selectOption('pastoral')
    await bar.getByRole('button', { name: 'Aplicar' }).click()
    await expect(page).toHaveURL(/tipo=pastoral/)
    await expect(page).toHaveURL(/mes=2020-01/)
  })

  test.describe('no celular', () => {
    test.use({ viewport: { width: 375, height: 812 } })

    test('o painel de filtros aparece no fluxo da página', async ({ page }) => {
      await page.goto('/agenda')
      await expect(page.getByRole('link', { name: /^Filtros/ })).toHaveAttribute('href', '#agenda-filtros')
      const section = page.locator('section#agenda-filtros')
      await expect(section.getByRole('heading', { name: 'Filtros' })).toBeAttached()
      await section.getByText('Nossa Senhora de Fátima').click()
      await section.getByRole('button', { name: /^Ver / }).click()
      await expect(page).toHaveURL(/comunidade=nossa-senhora-de-fatima/)
    })
  })
})
