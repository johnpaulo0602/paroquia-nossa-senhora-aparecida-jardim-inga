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
import { timeField } from '@/fields/time'

const validateException: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  const exceptionType = 'exceptionType' in data ? data.exceptionType : originalDoc?.exceptionType
  const newTime = 'newTime' in data ? data.newTime : originalDoc?.newTime
  const celebration = 'celebration' in data ? data.celebration : originalDoc?.celebration

  if (exceptionType === 'change' && !newTime) {
    throw new APIError('Escolha o novo horário da celebração.', 400)
  }

  if (exceptionType === 'extra' && !newTime) {
    throw new APIError('Escolha o horário da celebração extra.', 400)
  }

  const feastName = 'feastName' in data ? data.feastName : originalDoc?.feastName
  if (exceptionType === 'feast' && !feastName?.trim()) {
    throw new APIError('Escreva o nome da festa ou solenidade.', 400)
  }

  if (exceptionType === 'extra' && celebration) {
    throw new APIError('Uma celebração extra não substitui um horário fixo: deixe o campo "Qual horário fixo muda?" em branco.', 400)
  }

  return data
}

export const CelebrationExceptions: CollectionConfig = {
  slug: 'celebration-exceptions',
  labels: { singular: 'Mudança ou cancelamento', plural: 'Mudanças e cancelamentos' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'date', 'exceptionType', 'community'],
    group: 'Missas e agenda',
    hidden: hiddenUnless(...contentRoles),
    description:
      'Quando, em um dia específico, uma missa é cancelada, muda de horário, ganha uma festa ou há uma celebração extra.',
  },
  access: {
    read: readPublicContent,
    create: canEditContent,
    update: canEditContent,
    delete: isAdminOrEditor,
  },
  versions: { drafts: true },
  hooks: {
    beforeChange: [enforcePublishPermission, validateException],
  },
  fields: [
    {
      name: 'title',
      label: 'O que acontece?',
      type: 'text',
      required: true,
      admin: {
        placeholder: 'Ex.: Missa das 19h cancelada por causa da festa da padroeira',
        description: 'Numa celebração extra, este é o nome que aparece no site (ex.: Missa solene).',
      },
    },
    {
      name: 'celebration',
      label: 'Qual horário fixo muda?',
      type: 'relationship',
      relationTo: 'celebrations',
      admin: {
        description:
          'Deixe em branco se for uma celebração extra. Numa festa, em branco vale para todos os horários da comunidade neste dia.',
        condition: (data) => data.exceptionType !== 'extra',
      },
    },
    {
      name: 'community',
      label: 'Em qual igreja ou comunidade?',
      type: 'relationship',
      relationTo: 'communities',
      required: true,
    },
    {
      name: 'date',
      label: 'Em que dia?',
      type: 'date',
      required: true,
      admin: { date: { displayFormat: 'dd/MM/yyyy' } },
    },
    {
      name: 'exceptionType',
      label: 'Tipo de mudança',
      type: 'select',
      required: true,
      defaultValue: 'cancellation',
      options: [
        { label: 'A celebração foi cancelada', value: 'cancellation' },
        { label: 'A celebração mudou de horário', value: 'change' },
        { label: 'Celebração extra neste dia', value: 'extra' },
        { label: 'Festa neste dia (o horário continua o mesmo)', value: 'feast' },
      ],
    },
    timeField({
      name: 'newTime',
      label: 'Novo horário',
      condition: (data) => data.exceptionType === 'change' || data.exceptionType === 'extra',
    }),
    {
      name: 'feastName',
      label: 'Nome da festa ou solenidade',
      type: 'text',
      admin: {
        placeholder: 'Ex.: Imaculada Conceição',
        description:
          'Opcional nos outros tipos. Aparece como etiqueta na missa e no título do dia em Missas e horários.',
      },
    },
    {
      name: 'reason',
      label: 'Explicação para os fiéis',
      type: 'textarea',
    },
    ...editorialFields(),
  ],
}
