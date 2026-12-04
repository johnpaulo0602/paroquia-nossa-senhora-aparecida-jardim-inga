import { slugField } from 'payload'
import type { CollectionConfig } from 'payload'

import {
  canEditContent,
  contentRoles,
  enforcePublishPermission,
  hiddenUnless,
  isAdminOrEditor,
  readPublicContent,
} from '@/access'
import { editorialFields } from '@/fields/editorial'

/** Icons allowed in a campaign's highlights (Lucide names). */
export const campaignHighlightIcons = [
  { label: 'Bilhete', value: 'ticket' },
  { label: 'Calendário', value: 'calendar' },
  { label: 'Relógio', value: 'clock' },
  { label: 'Local', value: 'map-pin' },
  { label: 'Pacote', value: 'package' },
  { label: 'Pessoas', value: 'users' },
  { label: 'Mão com coração', value: 'hand-heart' },
] as const

const validateCtaHref = (value: unknown): true | string => {
  if (typeof value !== 'string' || !value.trim()) return true
  const href = value.trim()
  if (href.startsWith('/') && !href.startsWith('//')) return true
  try {
    const url = new URL(href)
    if (url.protocol === 'http:' || url.protocol === 'https:') return true
  } catch {
    // Falls through to the message below.
  }
  return 'Use um endereço completo (https://…) ou uma página do site começando com /.'
}

export const Projects: CollectionConfig = {
  slug: 'projects',
  labels: { singular: 'Projeto', plural: 'Projetos' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'isCampaign', 'active', '_status'],
    group: 'A paróquia',
    hidden: hiddenUnless(...contentRoles),
    description: 'Projetos sociais e parcerias mostrados na página Projetos e parcerias.',
  },
  access: {
    read: readPublicContent,
    create: canEditContent,
    update: canEditContent,
    delete: isAdminOrEditor,
  },
  versions: { drafts: true },
  hooks: {
    beforeChange: [
      enforcePublishPermission,
      ({ data }) => {
        if (data.isCampaign && data._status === 'published' && (!data.startsAt || !data.endsAt)) {
          throw new Error('Campanhas precisam das datas de início e de término.')
        }
        if (
          data.startsAt &&
          data.endsAt &&
          new Date(data.endsAt).getTime() < new Date(data.startsAt).getTime()
        ) {
          throw new Error('A data de término deve ser igual ou posterior à data de início.')
        }

        return data
      },
    ],
  },
  fields: [
    {
      name: 'title',
      label: 'Nome do projeto',
      type: 'text',
      required: true,
    },
    slugField({ useAsSlug: 'title' }),
    {
      name: 'summary',
      label: 'Resumo',
      type: 'textarea',
    },
    {
      name: 'body',
      label: 'Descrição completa',
      type: 'richText',
    },
    {
      name: 'startsAt',
      label: 'Começa em',
      admin: { position: 'sidebar', date: { displayFormat: 'dd/MM/yyyy' } },
      type: 'date',
    },
    {
      name: 'endsAt',
      label: 'Termina em',
      admin: { position: 'sidebar', date: { displayFormat: 'dd/MM/yyyy' } },
      type: 'date',
    },
    {
      name: 'cover',
      label: 'Imagem do projeto',
      admin: { description: 'Também é a imagem do card da campanha.' },
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'institutionalContacts',
      label: 'Com quem falar sobre o projeto',
      type: 'richText',
    },
    {
      name: 'ctaLabel',
      label: 'Texto do botão',
      admin: { placeholder: 'Ex.: Quero apoiar' },
      type: 'text',
    },
    {
      name: 'ctaHref',
      label: 'Link do botão',
      type: 'text',
      validate: validateCtaHref,
      admin: {
        placeholder: 'https:// ou /pagina',
        description:
          'Para onde o link de ação da campanha leva. Endereço completo (https://…) ou uma página do site (/secretaria). Vazio: leva a este projeto na página Projetos.',
      },
    },
    {
      type: 'collapsible',
      label: 'Campanha',
      admin: {
        description:
          'Campanhas aparecem em "Campanhas em andamento", na página Dízimo e doações, entre as datas de início e de término.',
      },
      fields: [
        {
          name: 'isCampaign',
          label: 'É uma campanha',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description:
              'Mostra o projeto na página Dízimo e doações enquanto estiver publicado e dentro das datas. Preencha "Começa em" e "Termina em".',
          },
        },
        {
          name: 'highlights',
          label: 'Destaques',
          labels: { singular: 'Destaque', plural: 'Destaques' },
          type: 'array',
          maxRows: 2,
          admin: {
            condition: (data) => Boolean(data?.isCampaign),
            description: 'Até 2 informações curtas, ex.: "Bilhete R$ 20", "Sorteio 13 mar 2027".',
          },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'icon',
                  label: 'Ícone',
                  type: 'select',
                  required: true,
                  defaultValue: 'ticket',
                  options: [...campaignHighlightIcons],
                  admin: { width: '35%' },
                },
                {
                  name: 'label',
                  label: 'Texto',
                  type: 'text',
                  required: true,
                  admin: { width: '65%' },
                },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'order',
      label: 'Posição na lista',
      admin: { position: 'sidebar', description: 'Número menor aparece primeiro.' },
      type: 'number',
    },
    {
      name: 'active',
      label: 'Mostrar no site',
      admin: { position: 'sidebar' },
      type: 'checkbox',
      defaultValue: true,
    },
    ...editorialFields(),
  ],
}
