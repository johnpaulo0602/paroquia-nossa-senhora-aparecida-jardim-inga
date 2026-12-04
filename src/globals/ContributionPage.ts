import type { GlobalConfig } from 'payload'

import { isAdminOrEditor } from '@/access'
import { validateWebAddress } from '@/fields/links'
import { previewURL } from '@/lib/preview'

const CONFIRM = 'Textos a confirmar com a secretaria paroquial antes da publicação oficial.'

/** Icons allowed in "Para onde vai sua partilha" (Lucide names). */
export const destinationIcons = [
  { label: 'Igreja', value: 'church' },
  { label: 'Mão com coração', value: 'hand-heart' },
  { label: 'Livro aberto', value: 'book-open' },
  { label: 'Pessoas', value: 'users' },
  { label: 'Aperto de mãos', value: 'heart-handshake' },
] as const

export const ContributionPage: GlobalConfig = {
  slug: 'contribution-page',
  label: 'Página Dízimo e doações',
  admin: {
    group: 'Páginas do site',
    description:
      'Textos da página Dízimo e doações. O PIX e os contatos vêm de Dados da paróquia; as campanhas, de Projetos marcados como campanha.',
    livePreview: { url: () => previewURL('/contribuir') },
  },
  access: {
    read: () => true,
    update: isAdminOrEditor,
  },
  fields: [
    {
      name: 'destinations',
      label: 'Para onde vai sua partilha',
      labels: { singular: 'Destino', plural: 'Destinos' },
      type: 'array',
      maxRows: 3,
      admin: {
        description: `Até 3 destinos. Sem nenhum, a seção não aparece. ${CONFIRM}`,
      },
      fields: [
        {
          name: 'icon',
          label: 'Ícone',
          type: 'select',
          required: true,
          defaultValue: 'church',
          options: [...destinationIcons],
        },
        { name: 'title', label: 'Título', type: 'text', required: true },
        { name: 'description', label: 'Descrição', type: 'textarea', required: true },
      ],
    },
    {
      name: 'accountabilityUrl',
      label: 'Link da prestação de contas',
      type: 'text',
      validate: validateWebAddress,
      admin: {
        placeholder: 'https://',
        description: 'Opcional. O link "Ver prestação de contas" só aparece quando preenchido.',
      },
    },
    {
      name: 'faq',
      label: 'Perguntas frequentes',
      labels: { singular: 'Pergunta', plural: 'Perguntas' },
      type: 'array',
      admin: {
        description: `A primeira pergunta aparece aberta. Sem nenhuma, a lista não aparece. ${CONFIRM}`,
      },
      fields: [
        { name: 'question', label: 'Pergunta', type: 'text', required: true },
        { name: 'answer', label: 'Resposta', type: 'textarea', required: true },
      ],
    },
  ],
}
