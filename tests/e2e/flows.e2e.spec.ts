import { expect, test } from '@playwright/test'

test('horários mostra a próxima celebração e filtra por chips sem botão', async ({ page }) => {
  await page.goto('/horarios')

  await expect(page.getByText(/Próxima celebração/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Filtrar horários' })).toHaveCount(0)

  const filters = page.getByRole('navigation', { name: 'Filtrar horários' })
  await filters.getByRole('link', { name: 'Domingo' }).click()
  await expect(page).toHaveURL(/dia=sunday/)
  await expect(filters.getByRole('link', { name: 'Domingo' })).toHaveAttribute(
    'aria-current',
    'true',
  )
})

test('agenda abre na lista a partir de hoje', async ({ page }) => {
  await page.goto('/agenda')

  const views = page.getByRole('navigation', { name: 'Modo de visualização' })
  await expect(views.getByRole('link', { name: 'Lista' })).toHaveAttribute('aria-current', 'page')
  await expect(page.getByRole('heading', { level: 2, name: 'A partir de hoje' })).toBeVisible()
})

const publicRoutes = [
  '/',
  '/horarios',
  '/agenda',
  '/historia-paroquia',
  '/padroeira',
  '/equipe',
  '/comunidades',
  '/comunicacao',
  '/vida/pastorais',
  '/vida/espiritualidade',
  '/vida/mural-do-dizimo',
  '/contato',
  '/contribuir',
]

test('páginas públicas não mostram placeholders nem texto de bastidor', async ({ page }) => {
  for (const route of publicRoutes) {
    await page.goto(route)
    // The origin badge is the one allowed place for "Demonstração" / "Em confirmação".
    const text = await page
      .locator('main')
      .evaluate((main) => {
        const copy = main.cloneNode(true) as HTMLElement
        copy.querySelectorAll('.origin-badge').forEach((badge) => badge.remove())
        return copy.innerText
      })
    expect(text, route).not.toMatch(
      /não cadastrad|Nenhum destaque está em exibição|serão apresentados aqui|fictíci|demonstraç|pendente|provisóri|não está ativo/i,
    )
  }
})

test('home mostra a próxima celebração com link para horários', async ({ page }) => {
  await page.goto('/')
  const strip = page.getByRole('link', { name: /Próxima celebração/ })
  await expect(strip).toHaveAttribute('href', '/horarios')
})
