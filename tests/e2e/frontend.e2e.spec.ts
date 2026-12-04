import { expect, test } from '@playwright/test'

const publicRoutes = [
  '/',
  '/comunicacao',
  '/comunicacao/jubileu-de-prata-padre-inaldo-jardim-inga',
  '/agenda',
  '/eventos/reuniao-pastoral-da-sobriedade',
  '/horarios',
  '/secretaria',
  '/contato',
  '/historia-paroquia',
  '/padroeira',
  '/equipe',
  '/comunidades',
  '/comunidades/matriz',
  '/vida',
  '/vida/catequese',
  '/vida/batismo',
  '/vida/matrimonio',
  '/vida/pastorais',
  '/pastorais/liturgia-musica',
  '/pastorais/sobriedade',
  '/vida/in-cordibus-pastorum',
  '/vida/espiritualidade',
  '/vida/mural-do-dizimo',
  '/projetos',
  '/contribuir',
]

test('apresenta a home da paróquia', async ({ page }) => {
  await page.goto('/')

  await expect(page).toHaveTitle(/Nossa Senhora Aparecida/)
  await expect(page.locator('header')).toBeVisible()
  await expect(page.locator('main')).toBeVisible()
  await expect(page.locator('footer')).toBeVisible()
})

for (const route of publicRoutes) {
  test(`abre a rota ${route}`, async ({ page }) => {
    const response = await page.goto(route)

    expect(response?.status()).toBe(200)
    await expect(page.locator('main')).toBeVisible()
    await expect(page.getByText('Welcome to your new project.')).toHaveCount(0)
  })
}

test('apresenta 404 para conteúdo inexistente', async ({ page }) => {
  const response = await page.goto('/comunicacao/conteudo-inexistente')

  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { level: 1, name: 'Esta notícia saiu dos registros de São Pedro.' })).toBeVisible()
})

test('exporta arquivo ICS válido para evento público', async ({ request }) => {
  const response = await request.get('/eventos/reuniao-pastoral-da-sobriedade/ics')

  expect(response.status()).toBe(200)
  expect(response.headers()['content-type']).toContain('text/calendar')
  const body = await response.text()
  expect(body).toContain('BEGIN:VCALENDAR')
  expect(body).toContain('BEGIN:VEVENT')
})
