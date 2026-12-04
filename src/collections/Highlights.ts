import { APIError } from 'payload'
import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'

import {
  canEditContent,
  contentRoles,
  enforcePublishPermission,
  hiddenUnless,
  isAdminOrEditor,
  readPublicContent,
} from '@/access'
import { editorialFields } from '@/fields/editorial'
import { externalLinkField, sitePageField } from '@/fields/links'
import type { Highlight } from '@/payload-types'

const validateDestination: CollectionBeforeChangeHook = ({ data }) => {
  let destination: unknown

  switch (data.destinationType) {
    case 'post':
      destination = data.post
      break
    case 'event':
      destination = data.event
      break
    case 'internal':
      destination = data.internalPath
      break
    case 'external':
      destination = data.externalUrl
      break
  }

  if (
    destination === undefined ||
    destination === null ||
    (typeof destination === 'string' && destination.trim() === '')
  ) {
    throw new APIError('Escolha para onde o banner leva.', 400)
  }

  return data
}

const isBlank = (value: unknown) =>
  value === undefined || value === null || (typeof value === 'string' && value.trim() === '')

/**
 * Each banner type needs its own fields. `data` holds only the fields being saved, so partial
 * updates are checked against the stored document.
 */
export const validateBannerType: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  const banner = { ...originalDoc, ...data }

  if (banner.bannerType === 'art') {
    if (isBlank(banner.artDesktop)) {
      throw new APIError('Envie a arte para computador.', 400)
    }
    if (isBlank(banner.altText)) {
      throw new APIError('Escreva o texto alternativo com o que está escrito na arte.', 400)
    }
  } else {
    if (isBlank(banner.title)) {
      throw new APIError('Escreva o título do banner.', 400)
    }
    if (isBlank(banner.image)) {
      throw new APIError('Escolha a foto do banner.', 400)
    }
  }

  return data
}

const isArt = (data: Partial<Highlight>) => data?.bannerType === 'art'
const isPhoto = (data: Partial<Highlight>) => data?.bannerType !== 'art'

export const Highlights: CollectionConfig = {
  slug: 'highlights',
  labels: { singular: 'Banner', plural: 'Banners do carrossel' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'placement', 'order', 'startsAt', 'endsAt', '_status'],
    group: 'Notícias e avisos',
    hidden: hiddenUnless(...contentRoles),
    description: 'As imagens grandes que passam no topo da página inicial e da página Notícias.',
  },
  access: {
    read: readPublicContent,
    create: canEditContent,
    update: canEditContent,
    delete: isAdminOrEditor,
  },
  versions: { drafts: true },
  hooks: { beforeChange: [enforcePublishPermission, validateBannerType, validateDestination] },
  fields: [
    {
      name: 'bannerType',
      label: 'Tipo de banner',
      type: 'radio',
      required: true,
      defaultValue: 'photo',
      options: [
        { label: 'Arte pronta — a imagem já tem o texto', value: 'art' },
        { label: 'Foto + texto — o site escreve título e botão', value: 'photo' },
      ],
      admin: {
        layout: 'vertical',
        description:
          'Use arte pronta para cartazes e campanhas que já têm o texto na imagem. Para as demais fotos, use foto + texto.',
      },
    },
    {
      name: 'title',
      label: 'Título do banner',
      type: 'text',
      admin: {
        description: 'Na arte pronta, serve só para achar o banner aqui no painel.',
      },
    },
    {
      name: 'artDesktop',
      label: 'Arte para computador',
      type: 'upload',
      relationTo: 'media',
      admin: {
        condition: isArt,
        description: '1920 × 700 px (paisagem). O texto da arte deve ficar longe das bordas.',
      },
    },
    {
      name: 'artMobile',
      label: 'Arte para celular',
      type: 'upload',
      relationTo: 'media',
      admin: {
        condition: isArt,
        description: '1080 × 1350 px (vertical 4:5). Sem ela, o site usa a arte de computador.',
      },
    },
    {
      name: 'altText',
      label: 'Texto alternativo (o que está escrito na arte)',
      type: 'textarea',
      admin: {
        condition: isArt,
        description:
          'Lido por leitores de tela e pelo Google. Escreva as informações da arte: o que é, data, valor.',
      },
    },
    {
      name: 'eyebrow',
      label: 'Texto pequeno acima do título',
      type: 'text',
      admin: { condition: isPhoto, placeholder: 'Ex.: Festa da padroeira' },
    },
    {
      name: 'summary',
      label: 'Frase de apoio',
      type: 'textarea',
      admin: { condition: isPhoto, description: 'Uma ou duas linhas abaixo do título.' },
    },
    {
      name: 'image',
      label: 'Foto',
      type: 'upload',
      relationTo: 'media',
      admin: {
        condition: isPhoto,
        description:
          'Qualquer foto na horizontal, com pelo menos 1600 px de largura. O texto fica ao lado, não em cima. O site recorta a foto: marque o ponto focal para escolher o que nunca pode sair do quadro.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'ctaLabel',
          label: 'Texto do botão',
          type: 'text',
          admin: { condition: isPhoto, width: '50%', placeholder: 'Ex.: Saiba mais' },
        },
        {
          name: 'destinationType',
          label: 'Para onde o banner leva?',
          type: 'select',
          required: true,
          options: [
            { label: 'Uma notícia', value: 'post' },
            { label: 'Um evento', value: 'event' },
            { label: 'Uma página do site', value: 'internal' },
            { label: 'Outro site', value: 'external' },
          ],
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'post',
      label: 'Qual notícia?',
      type: 'relationship',
      relationTo: 'posts',
      admin: {
        condition: (data) => data.destinationType === 'post',
      },
    },
    {
      name: 'event',
      label: 'Qual evento?',
      type: 'relationship',
      relationTo: 'events',
      admin: {
        condition: (data) => data.destinationType === 'event',
      },
    },
    sitePageField((data) => data.destinationType === 'internal'),
    externalLinkField((data) => data.destinationType === 'external'),
    {
      name: 'placement',
      label: 'Onde o banner aparece?',
      type: 'select',
      hasMany: true,
      required: true,
      defaultValue: ['home'],
      options: [
        { label: 'Página inicial', value: 'home' },
        { label: 'Página Notícias', value: 'communication' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'startsAt',
      label: 'Mostrar a partir de',
      type: 'date',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd/MM/yyyy HH:mm' },
        description: 'Deixe em branco para mostrar desde já.',
      },
    },
    {
      name: 'endsAt',
      label: 'Mostrar até',
      type: 'date',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd/MM/yyyy HH:mm' },
        description: 'Deixe em branco para não ter data de saída.',
      },
    },
    {
      name: 'order',
      label: 'Posição no carrossel',
      type: 'number',
      required: true,
      defaultValue: 0,
      admin: { position: 'sidebar', description: 'Número menor aparece primeiro.' },
    },
    ...editorialFields(),
  ],
}
