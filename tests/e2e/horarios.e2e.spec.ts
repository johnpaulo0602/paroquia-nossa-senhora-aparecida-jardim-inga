import { expect, test, type Page } from '@playwright/test'

const dayBlock = (page: Page) => page.locator('section[aria-labelledby="dia-titulo"]')
const dialog = (page: Page) => page.locator('dialog[open]')

/** Opens the first day (of the five in the picker) that has a celebration card. */
async function gotoDayWithCard(page: Page) {
  await page.goto('/horarios')
  const days = dayBlock(page).getByRole('navigation', { name: 'Escolher o dia' }).getByRole('link')
  for (let index = 0; index < 5; index++) {
    if ((await dayBlock(page).locator('a[aria-haspopup="dialog"]').count()) > 0) return
    await days.nth(index + 1 < 5 ? index + 1 : index).click()
    await page.waitForLoadState('networkidle')
  }
}

test.describe('Missas e horários', () => {
  test('troca o dia no bloco "Missas de hoje"', async ({ page }) => {
    await page.goto('/horarios')
    const picker = dayBlock(page).getByRole('navigation', { name: 'Escolher o dia' })
    await expect(picker.getByRole('link', { name: /^Hoje/ })).toHaveAttribute('aria-current', 'date')

    await picker.getByRole('link', { name: /^Amanhã/ }).click()
    await expect(page).toHaveURL(/[?&]dia=\d{4}-\d{2}-\d{2}/)
    await expect(picker.getByRole('link', { name: /^Amanhã/ })).toHaveAttribute('aria-current', 'date')
    await expect(page.getByRole('heading', { level: 2, name: /de (domingo|segunda|terça|quarta|quinta|sexta|sábado)$/ })).toBeVisible()
  })

  test('abre o modal pelo card, fecha com Esc e devolve o foco', async ({ page }) => {
    await gotoDayWithCard(page)
    const card = dayBlock(page).locator('a[aria-haspopup="dialog"]').first()
    const opener = await card.getAttribute('data-opener')
    await card.click()

    await expect(dialog(page)).toBeVisible()
    await expect(page).toHaveURL(/missa=[\w-]+&data=\d{4}-\d{2}-\d{2}/)
    await expect(dialog(page).getByRole('heading', { level: 2 })).toContainText(/\d{2}h\d{2} · /)
    await expect(dialog(page).getByText('Como chegar')).toBeVisible()
    await expect(dialog(page).getByText('Adicionar ao calendário')).toBeVisible()
    await expect(dialog(page).getByText('Compartilhar')).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(dialog(page)).toHaveCount(0)
    await expect(page).not.toHaveURL(/missa=/)
    await expect(page.locator(`[data-opener="${opener}"]`)).toBeFocused()
  })

  test('abre o modal pela tabela no modo "toda semana" e fecha pelo botão', async ({ page }) => {
    await page.goto('/horarios')
    const pill = page.locator('table a[aria-haspopup="dialog"]').first()
    await pill.click()
    await expect(dialog(page)).toBeVisible()
    await expect(dialog(page).getByRole('heading', { level: 2 })).toContainText(/ · tod[ao] /)
    await expect(page).not.toHaveURL(/data=/)

    await dialog(page).getByRole('button', { name: 'Fechar' }).click()
    await expect(dialog(page)).toHaveCount(0)
    await expect(pill).toBeFocused()
  })

  test('um link ?missa= abre o modal direto e baixa o .ics', async ({ page, request }) => {
    await page.goto('/horarios')
    const href = await page.locator('table a[aria-haspopup="dialog"]').first().getAttribute('href')
    await page.goto(href!)
    await expect(dialog(page)).toBeVisible()

    const ics = await request.get(`/horarios/ics?${new URL(href!, 'http://x').searchParams.toString()}`)
    expect(ics.headers()['content-type']).toContain('text/calendar')
    expect(await ics.text()).toContain('RRULE:FREQ=WEEKLY')
  })

  test('as abas trocam o tipo de celebração', async ({ page }) => {
    await page.goto('/horarios')
    const tabs = page.locator('section[aria-labelledby="semana-titulo"]').getByRole('navigation', { name: 'Tipo de celebração' })
    await expect(tabs.getByRole('link', { name: 'Missas' })).toHaveAttribute('aria-current', 'page')
    await tabs.getByRole('link', { name: 'Confissões' }).click()
    await expect(page).toHaveURL(/tipo=confissoes/)
    await expect(tabs.getByRole('link', { name: 'Confissões' })).toHaveAttribute('aria-current', 'page')
    await expect(page.getByRole('heading', { level: 2, name: /^Confissões de / })).toBeVisible()
  })

  test('URLs antigas redirecionam para a nova forma', async ({ page }) => {
    await page.goto('/horarios?comunidade=matriz&periodo=6')
    await expect(page).toHaveURL(/\/horarios\?ver=capela&capela=matriz$/)
  })

  test('impressão esconde menu, rodapé e o bloco do dia', async ({ page }) => {
    await page.goto('/horarios')
    await page.emulateMedia({ media: 'print' })
    await expect(page.locator('footer')).toBeHidden()
    await expect(dayBlock(page)).toBeHidden()
    await expect(page.getByRole('heading', { level: 2, name: 'Horário semanal' })).toBeVisible()
  })
})

test.describe('Missas e horários no celular', () => {
  test.use({ viewport: { width: 375, height: 812 } })

  test('"Por dia" mostra os cards e esconde a tabela', async ({ page }) => {
    await page.goto('/horarios')
    const view = page.getByRole('navigation', { name: 'Ver horários' })
    await expect(view.getByRole('link', { name: 'Por dia' })).toHaveAttribute('aria-current', 'page')
    await expect(dayBlock(page)).toBeVisible()
    await expect(page.locator('table').first()).toBeHidden()
  })

  test('"Por capela" abre uma capela e lembra dela na próxima visita', async ({ page }) => {
    await page.goto('/horarios')
    await page.getByRole('navigation', { name: 'Ver horários' }).getByRole('link', { name: 'Por capela' }).click()
    await expect(page).toHaveURL(/ver=capela/)
    await expect(dayBlock(page)).toBeHidden()

    const chapel = page.locator('details[data-chapel]').nth(1)
    const slug = await chapel.getAttribute('data-chapel')
    await chapel.locator('summary').click()
    await expect(chapel).toHaveAttribute('open', '')

    await page.goto('/horarios?ver=capela')
    await expect(page.locator(`details[data-chapel="${slug}"]`)).toHaveAttribute('open', '')
  })
})
