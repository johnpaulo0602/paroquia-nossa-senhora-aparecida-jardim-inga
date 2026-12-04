import type { CollectionConfig } from 'payload'

import { isAuthenticated } from '@/access'

export const contentReportReasons = [
  { label: 'Informação errada ou desatualizada', value: 'wrong-info' },
  { label: 'Link que não abre ou imagem que não carrega', value: 'broken-link' },
  { label: 'Conteúdo inadequado ou ofensivo', value: 'inappropriate' },
  { label: 'Outro motivo', value: 'other' },
] as const

export type ContentReportReason = (typeof contentReportReasons)[number]['value']

/**
 * "Algo errado nesta página?" notices sent by readers from an article. Records are created
 * only by the server action in `src/app/(frontend)/comunicacao/[slug]/actions.ts`: the
 * REST and GraphQL APIs refuse public creation.
 */
export const ContentReports: CollectionConfig = {
  slug: 'content-reports',
  labels: { singular: 'Aviso de leitor', plural: 'Avisos de leitores' },
  admin: {
    useAsTitle: 'pageUrl',
    defaultColumns: ['post', 'reason', 'status', 'createdAt'],
    group: 'Comunicação',
    description:
      'Avisos enviados pelo link "Algo errado nesta página?" no fim das notícias. Filtre pelo andamento para ver os novos.',
    listSearchableFields: ['pageUrl', 'details'],
  },
  defaultSort: '-createdAt',
  access: {
    create: () => false,
    read: isAuthenticated,
    update: isAuthenticated,
    delete: isAuthenticated,
  },
  fields: [
    {
      name: 'post',
      label: 'Publicação',
      type: 'relationship',
      relationTo: 'posts',
      admin: { readOnly: true },
    },
    {
      name: 'pageUrl',
      label: 'Endereço da página',
      type: 'text',
      required: true,
      admin: { readOnly: true },
    },
    {
      name: 'reason',
      label: 'O que a pessoa encontrou',
      type: 'select',
      required: true,
      options: contentReportReasons.map((option) => ({ ...option })),
      admin: { readOnly: true },
    },
    {
      name: 'details',
      label: 'O que a pessoa viu',
      type: 'textarea',
      maxLength: 1000,
      admin: { readOnly: true },
    },
    {
      name: 'contact',
      label: 'E-mail ou WhatsApp para resposta',
      type: 'text',
      maxLength: 120,
      admin: { readOnly: true },
    },
    {
      name: 'status',
      label: 'Andamento',
      type: 'select',
      required: true,
      defaultValue: 'new',
      options: [
        { label: 'Novo', value: 'new' },
        { label: 'Em análise', value: 'reviewing' },
        { label: 'Resolvido', value: 'resolved' },
      ],
      admin: { position: 'sidebar' },
    },
  ],
  timestamps: true,
}
