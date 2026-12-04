import { getSiteURL } from '@/lib/deploy-env'
import { getCMS } from '@/lib/payload'
import type { SiteSetting } from '@/payload-types'

export const dynamic = 'force-dynamic'

const weekdays: Record<string, string> = {
  sunday: 'Domingo',
  monday: 'Segunda',
  tuesday: 'Terça',
  wednesday: 'Quarta',
  thursday: 'Quinta',
  friday: 'Sexta',
  saturday: 'Sábado',
}

const pages: [string, string, string][] = [
  [
    'Missas e horários',
    '/horarios',
    'horários de missa, confissão e adoração na matriz e nas capelas',
  ],
  ['Agenda paroquial', '/agenda', 'eventos, encontros e celebrações com data e local'],
  ['Secretaria', '/secretaria', 'endereço, telefone e horário de atendimento'],
  ['Sacramentos', '/vida', 'batismo, catequese, crisma e matrimônio: requisitos e inscrição'],
  ['Comunidades', '/comunidades', 'a igreja matriz e as capelas da paróquia'],
  ['Nossa história', '/historia-paroquia', 'história da paróquia e da igreja matriz'],
  ['Nossa padroeira', '/padroeira', 'Nossa Senhora Aparecida e a festa de 12 de outubro'],
  ['Pastorais e movimentos', '/vida/pastorais', 'grupos e como participar'],
  ['Comunicação', '/comunicacao', 'notícias, comunicados e artigos'],
  ['Dízimo e doações', '/contribuir', 'como contribuir com a paróquia'],
  ['Contato', '/contato', 'formulário e canais de contato'],
]

/** Plain-text summary for AI assistants (llmstxt.org). Facts come from the CMS settings. */
export async function GET() {
  const url = getSiteURL()
  let settings: SiteSetting | null = null
  try {
    settings = await (
      await getCMS()
    ).findGlobal({ slug: 'site-settings', draft: false, overrideAccess: false })
  } catch {
    settings = null
  }

  const hours = (settings?.secretariatHours || [])
    .filter((slot) => slot.weekday && slot.opensAt && slot.closesAt)
    .map((slot) => {
      const second =
        slot.secondOpensAt && slot.secondClosesAt
          ? ` e ${slot.secondOpensAt}–${slot.secondClosesAt}`
          : ''
      return `${weekdays[slot.weekday!]} ${slot.opensAt}–${slot.closesAt}${second}`
    })

  const facts = [
    settings?.address &&
      `- Endereço da matriz: ${settings.address}${settings.postalCode ? `, CEP ${settings.postalCode}` : ''}`,
    `- Diocese: ${settings?.diocese || 'Diocese de Luziânia'}${settings?.forania ? ` (${settings.forania})` : ''}`,
    settings?.phone && `- Telefone da secretaria: ${settings.phone}`,
    settings?.email && `- E-mail: ${settings.email}`,
    hours.length > 0 && `- Atendimento da secretaria: ${hours.join('; ')}`,
    settings?.instagramUrl && `- Instagram: ${settings.instagramUrl}`,
    settings?.facebookUrl && `- Facebook: ${settings.facebookUrl}`,
  ].filter(Boolean)

  const body = [
    `# ${settings?.name || 'Paróquia Nossa Senhora Aparecida'} — Jardim Ingá`,
    '',
    '> Paróquia católica no Jardim Ingá, em Luziânia (GO), com igreja matriz dedicada a Nossa Senhora Aparecida e capelas nos bairros da região. O site reúne horários de missa, agenda, sacramentos, comunidades e notícias da paróquia.',
    '',
    ...facts,
    '',
    '## Páginas principais',
    '',
    ...pages.map(([title, path, about]) => `- [${title}](${url}${path}): ${about}`),
    '',
    '## Mais',
    '',
    `- [Mapa do site](${url}/sitemap.xml)`,
    '',
  ].join('\n')

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
