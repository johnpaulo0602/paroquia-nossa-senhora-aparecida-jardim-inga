import { APIError, slugField } from 'payload'
import type { CollectionBeforeChangeHook, CollectionBeforeValidateHook, CollectionConfig } from 'payload'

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
import { eventCategoryOptions } from '@/lib/event-categories'
import { previewURL } from '@/lib/preview'
import { scheduleErrors, scheduleSummary, seriesBounds, type EventSchedule } from '@/lib/recurrence'

const validateURL = (value: string | null | undefined): true | string => {
  if (!value) return true

  try {
    const url = new URL(value)
    if (url.protocol === 'http:' || url.protocol === 'https:') return true
  } catch {
    return 'Informe uma URL válida.'
  }

  return 'Informe uma URL HTTP ou HTTPS válida.'
}

const scheduleKeys = [
  'startDate',
  'startTime',
  'endTime',
  'multiDay',
  'endDate',
  'repeat',
  'weekdays',
  'monthlyMode',
  'repeatUntil',
  'skipDates',
] as const satisfies readonly (keyof EventSchedule)[]

type ScheduleSource = Record<string, unknown> | undefined

/** The rule as it will be saved: what this request changes on top of what was stored. */
const scheduleOf = (data: ScheduleSource, originalDoc: ScheduleSource): EventSchedule =>
  Object.fromEntries(
    scheduleKeys.map((key) => [key, data && key in data ? data[key] : originalDoc?.[key]]),
  ) as EventSchedule

/**
 * The agenda queries by instants, so the first occurrence (`startsAt`/`endsAt`), the end of the
 * series (`seriesEndsAt`) and the one-line summary shown in the CMS list are derived here from
 * the date, the times and the repetition the editor chose.
 */
const deriveSchedule: CollectionBeforeValidateHook = ({ data, originalDoc }) => {
  if (!data) return data
  const schedule = scheduleOf(data, originalDoc)
  const bounds = seriesBounds(schedule)
  if (bounds) {
    data.startsAt = bounds.startsAt
    data.endsAt = bounds.endsAt
    data.seriesEndsAt = bounds.seriesEndsAt
  }
  data.scheduleSummary = scheduleSummary(schedule)
  return data
}

/** Drafts (and autosave) may be incomplete; a published event needs a rule that makes sense. */
const validateSchedule: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  const status = data._status ?? originalDoc?._status
  if (status === 'draft') return data

  const [error] = scheduleErrors(scheduleOf(data, originalDoc))
  if (error) throw new APIError(error, 400)
  return data
}

const repeats = (data: Record<string, unknown>) => Boolean(data.repeat) && data.repeat !== 'none'

export const Events: CollectionConfig = {
  slug: 'events',
  labels: { singular: 'Evento', plural: 'Eventos' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'scheduleSummary', 'community', '_status'],
    group: 'Missas e agenda',
    hidden: hiddenUnless(...contentRoles),
    description:
      'Festas, encontros, retiros e reuniões. Aparecem na página Agenda. Para algo que se repete (reunião toda semana, missa mensal de um grupo), cadastre uma vez só e escolha a repetição em "Data e horário".',
    livePreview: { url: ({ data }) => previewURL(`/eventos/${data.slug}`) },
  },
  access: {
    read: readPublicContent,
    create: canEditContent,
    update: canEditContent,
    delete: isAdminOrEditor,
  },
  versions: { drafts: { autosave: { interval: 800 } } },
  hooks: {
    beforeValidate: [deriveSchedule],
    beforeChange: [enforcePublishPermission, validateSchedule],
  },
  fields: [
    {
      name: 'title',
      label: 'Nome do evento',
      type: 'text',
      required: true,
      admin: { placeholder: 'Ex.: Reunião da Pastoral da Sobriedade' },
    },
    slugField({ useAsSlug: 'title' }),
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Sobre o evento',
          fields: [
            {
              name: 'summary',
              label: 'Resumo',
              admin: { description: 'Uma ou duas frases. Aparece nos cartões da Agenda e da página inicial.' },
              type: 'textarea',
              maxLength: 300,
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'category',
                  label: 'Tipo',
                  type: 'select',
                  admin: {
                    width: '50%',
                    description: 'Etiqueta e filtro da Agenda. Deixe em branco se nenhum se encaixa.',
                  },
                  options: eventCategoryOptions,
                },
                {
                  name: 'pastoral',
                  label: 'Quem organiza',
                  type: 'relationship',
                  relationTo: 'pastorals',
                  admin: {
                    width: '50%',
                    description: 'A pastoral ou o movimento responsável, se houver. O evento aparece na página dele.',
                  },
                },
              ],
            },
            {
              name: 'cover',
              label: 'Imagem do evento',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'body',
              label: 'Descrição completa',
              type: 'richText',
            },
          ],
        },
        {
          label: 'Data e horário',
          description: 'Se o evento se repete, preencha a primeira data e escolha a repetição. O site calcula as próximas.',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'startDate',
                  label: 'Dia',
                  type: 'date',
                  required: true,
                  admin: {
                    width: '34%',
                    date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' },
                    description: 'Se repete, o primeiro dia.',
                  },
                },
                timeField({ name: 'startTime', label: 'Começa às', required: true, width: '33%', allDay: true }),
                timeField({ name: 'endTime', label: 'Termina às', required: true, width: '33%', allDay: true }),
              ],
            },
            {
              name: 'multiDay',
              label: 'Dura mais de um dia (retiro, acampamento, festa de vários dias, vigília que passa da meia-noite)',
              type: 'checkbox',
              defaultValue: false,
            },
            {
              name: 'endDate',
              label: 'Último dia',
              type: 'date',
              admin: {
                condition: (data) => Boolean(data.multiDay),
                date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' },
                description: '"Termina às" passa a valer para este dia.',
              },
            },
            {
              name: 'repeat',
              label: 'Repetição',
              type: 'radio',
              defaultValue: 'none',
              options: [
                { label: 'Não se repete (acontece uma vez)', value: 'none' },
                { label: 'Toda semana', value: 'weekly' },
                { label: 'A cada 15 dias', value: 'biweekly' },
                { label: 'Todo mês', value: 'monthly' },
                { label: 'Todos os dias (novena, semana missionária)', value: 'daily' },
              ],
            },
            {
              name: 'weekdays',
              label: 'Em quais dias da semana?',
              type: 'select',
              hasMany: true,
              options: [
                { label: 'Domingo', value: 'sunday' },
                { label: 'Segunda-feira', value: 'monday' },
                { label: 'Terça-feira', value: 'tuesday' },
                { label: 'Quarta-feira', value: 'wednesday' },
                { label: 'Quinta-feira', value: 'thursday' },
                { label: 'Sexta-feira', value: 'friday' },
                { label: 'Sábado', value: 'saturday' },
              ],
              admin: {
                condition: (data) => data.repeat === 'weekly' || data.repeat === 'biweekly',
                description: 'Deixe em branco para usar o dia da semana do primeiro dia. Marque mais de um para, por exemplo, terças e quintas.',
              },
            },
            {
              name: 'monthlyMode',
              label: 'Em que dia do mês?',
              type: 'radio',
              defaultValue: 'weekdayOfMonth',
              options: [
                { label: 'No mesmo dia da semana (ex.: toda 1ª sexta-feira do mês)', value: 'weekdayOfMonth' },
                { label: 'No mesmo dia da semana, na última semana (ex.: todo último sábado do mês)', value: 'lastWeekdayOfMonth' },
                { label: 'No mesmo número (ex.: todo dia 13)', value: 'dayOfMonth' },
              ],
              admin: {
                condition: (data) => data.repeat === 'monthly',
                description: 'Conta a partir do primeiro dia. Confira no resumo abaixo.',
              },
            },
            {
              name: 'repeatUntil',
              label: 'Repetir até',
              type: 'date',
              admin: {
                condition: repeats,
                date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' },
                description: 'Deixe em branco se não tem data para acabar.',
              },
            },
            {
              name: 'skipDates',
              label: 'Dias em que não vai ter',
              labels: { singular: 'Dia sem o evento', plural: 'Dias sem o evento' },
              type: 'array',
              admin: {
                condition: repeats,
                initCollapsed: false,
                description: 'Feriado, férias, Semana Santa… Esses dias somem da Agenda.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'date',
                      label: 'Dia',
                      type: 'date',
                      required: true,
                      admin: { width: '40%', date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' } },
                    },
                    {
                      name: 'reason',
                      label: 'Motivo (opcional, não aparece no site)',
                      type: 'text',
                      admin: { width: '60%' },
                    },
                  ],
                },
              ],
            },
            {
              name: 'schedulePreview',
              type: 'ui',
              admin: {
                components: { Field: '@/components/admin/EventSchedulePreview#EventSchedulePreview' },
              },
            },
          ],
        },
        {
          label: 'Local e participação',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'community',
                  label: 'Em qual igreja ou comunidade?',
                  type: 'relationship',
                  relationTo: 'communities',
                  admin: { width: '50%' },
                },
                {
                  name: 'locationText',
                  label: 'Local (se for em outro lugar ou num espaço específico)',
                  admin: { width: '50%', placeholder: 'Ex.: Salão paroquial' },
                  type: 'text',
                },
              ],
            },
            {
              name: 'participationInfo',
              label: 'Como participar',
              admin: { description: 'Quem pode vir, o que levar, se tem custo. Se ficar em branco, o site indica a secretaria.' },
              type: 'richText',
            },
            {
              name: 'registrationUrl',
              label: 'Link de inscrição',
              admin: { placeholder: 'https://' },
              type: 'text',
              validate: validateURL,
            },
          ],
        },
      ],
    },
    // Derived from "Data e horário" by `deriveSchedule`: what the agenda queries and the CMS lists.
    {
      name: 'scheduleSummary',
      label: 'Quando',
      type: 'text',
      admin: { readOnly: true, condition: () => false },
    },
    {
      name: 'startsAt',
      label: 'Começa em (primeira vez)',
      type: 'date',
      required: true,
      index: true,
      admin: { hidden: true },
    },
    {
      name: 'endsAt',
      label: 'Termina em (primeira vez)',
      type: 'date',
      required: true,
      admin: { hidden: true },
    },
    {
      name: 'seriesEndsAt',
      label: 'Última data da repetição',
      type: 'date',
      index: true,
      admin: { hidden: true },
    },
    {
      name: 'archived',
      label: 'Esconder da Agenda',
      admin: { position: 'sidebar', description: 'Marque para tirar o evento do site sem apagar.' },
      type: 'checkbox',
      defaultValue: false,
    },
    ...editorialFields(),
  ],
}
