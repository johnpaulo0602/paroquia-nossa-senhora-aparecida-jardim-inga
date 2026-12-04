import type { Field, GlobalConfig } from 'payload'

import { isAdminOrEditor } from '@/access'
import { validateWebAddress } from '@/fields/links'
import { timeField } from '@/fields/time'
import type { PixKeyType } from '@/lib/pix/brcode'
import { formatCNPJ, isValidCNPJ, pixKeyError } from '@/lib/pix/validate'

/** Name, CNPJ and city are required once the PIX key is filled in. */
const requiredWithPixKey =
  (message: string) =>
  (value: unknown, { siblingData }: { siblingData: unknown }): true | string => {
    const key = (siblingData as { key?: string } | undefined)?.key?.trim()
    if (!key) return true
    return typeof value === 'string' && value.trim() ? true : message
  }

const webAddress = (name: string, label: string, description?: string): Field => ({
  name,
  label,
  type: 'text',
  validate: validateWebAddress,
  admin: { placeholder: 'https://', description },
})

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Dados da paróquia',
  admin: {
    group: 'Configurações',
    description:
      'Nome, endereço, telefones, redes sociais, horário da secretaria e PIX. Estes dados aparecem no rodapé e nas páginas Secretaria, Contato e Dízimo e doações.',
  },
  access: {
    read: () => true,
    update: isAdminOrEditor,
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Identificação',
          fields: [
            {
              name: 'name',
              label: 'Nome da paróquia',
              type: 'text',
              required: true,
            },
            {
              name: 'shortName',
              label: 'Nome curto',
              type: 'text',
              admin: {
                description:
                  'Só o nome da paróquia, sem o bairro (ex.: Nossa Senhora Aparecida). O bairro já aparece na assinatura.',
              },
            },
            {
              name: 'logo',
              label: 'Logotipo',
              type: 'upload',
              relationTo: 'media',
              required: false,
              admin: {
                description:
                  'Não é mais usado no cabeçalho e no rodapé; o site usa a marca oficial em /public/brand.',
              },
            },
            {
              type: 'row',
              fields: [
                { name: 'diocese', label: 'Diocese', type: 'text', admin: { width: '50%' } },
                { name: 'forania', label: 'Forania', type: 'text', admin: { width: '50%' } },
              ],
            },
          ],
        },
        {
          label: 'Endereço e contatos',
          fields: [
            {
              name: 'address',
              label: 'Endereço',
              type: 'textarea',
            },
            {
              name: 'postalCode',
              label: 'CEP',
              type: 'text',
              admin: { placeholder: '00000-000' },
            },
            webAddress(
              'mapUrl',
              'Link do Google Maps',
              'No Google Maps, toque em Compartilhar, copie o link e cole aqui.',
            ),
            {
              type: 'row',
              fields: [
                {
                  name: 'phone',
                  label: 'Telefone',
                  type: 'text',
                  admin: { width: '50%', placeholder: '(61) 3000-0000' },
                },
                {
                  name: 'whatsapp',
                  label: 'WhatsApp',
                  type: 'text',
                  admin: { width: '50%', placeholder: '(61) 90000-0000' },
                },
              ],
            },
            {
              name: 'email',
              label: 'E-mail',
              type: 'email',
            },
          ],
        },
        {
          label: 'Redes sociais',
          fields: [
            webAddress('instagramUrl', 'Instagram'),
            webAddress('facebookUrl', 'Facebook'),
            webAddress(
              'liturgyUrl',
              'Liturgia diária',
              'Site aberto pelo botão "Liturgia diária" da página Espiritualidade.',
            ),
          ],
        },
        {
          label: 'Horário da secretaria',
          fields: [
            {
              name: 'secretariatHours',
              label: 'Dias de atendimento',
              labels: { singular: 'Dia', plural: 'Dias' },
              type: 'array',
              admin: {
                description:
                  'Um item por dia. Se a secretaria fecha para o almoço, preencha também a volta e a saída da tarde.',
              },
              fields: [
                {
                  name: 'weekday',
                  label: 'Dia da semana',
                  type: 'select',
                  required: true,
                  options: [
                    { label: 'Segunda-feira', value: 'monday' },
                    { label: 'Terça-feira', value: 'tuesday' },
                    { label: 'Quarta-feira', value: 'wednesday' },
                    { label: 'Quinta-feira', value: 'thursday' },
                    { label: 'Sexta-feira', value: 'friday' },
                    { label: 'Sábado', value: 'saturday' },
                    { label: 'Domingo', value: 'sunday' },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    timeField({ name: 'opensAt', label: 'Abre às', width: '25%' }),
                    timeField({ name: 'closesAt', label: 'Fecha às', width: '25%' }),
                    timeField({ name: 'secondOpensAt', label: 'Reabre às', width: '25%' }),
                    timeField({ name: 'secondClosesAt', label: 'Encerra às', width: '25%' }),
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Doações',
          fields: [
            {
              name: 'pix',
              label: 'PIX da paróquia',
              type: 'group',
              admin: {
                description:
                  'Dados do card "Doe por PIX" da página Dízimo e doações. O QR Code é gerado pelo site a partir destes dados. Enquanto a chave estiver vazia, a página mostra o contato da secretaria. Preencha só com dados confirmados pela paróquia.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'keyType',
                      label: 'Tipo da chave',
                      type: 'select',
                      options: [
                        { label: 'CNPJ', value: 'cnpj' },
                        { label: 'E-mail', value: 'email' },
                        { label: 'Telefone', value: 'phone' },
                        { label: 'Chave aleatória', value: 'random' },
                      ],
                      admin: { width: '30%' },
                      validate: (value: unknown, { siblingData }: { siblingData: unknown }) => {
                        const key = (siblingData as { key?: string } | undefined)?.key?.trim()
                        if (key && !value) return 'Escolha o tipo da chave.'
                        return true
                      },
                    },
                    {
                      name: 'key',
                      label: 'Chave PIX',
                      type: 'text',
                      admin: { width: '70%' },
                      validate: (value: unknown, { siblingData }: { siblingData: unknown }) => {
                        const key = typeof value === 'string' ? value.trim() : ''
                        if (!key) return true
                        const keyType = (siblingData as { keyType?: PixKeyType } | undefined)
                          ?.keyType
                        return pixKeyError(key, keyType) ?? true
                      },
                    },
                  ],
                },
                {
                  name: 'beneficiaryName',
                  label: 'Nome do favorecido',
                  type: 'text',
                  admin: {
                    placeholder: 'Paróquia Nossa Senhora Aparecida',
                    description: 'Como aparece no app do banco ao confirmar o PIX.',
                  },
                  validate: requiredWithPixKey('Informe o nome do favorecido.'),
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'cnpj',
                      label: 'CNPJ',
                      type: 'text',
                      admin: { width: '50%', placeholder: '00.000.000/0000-00' },
                      validate: (value: unknown, options: { siblingData: unknown }) => {
                        const required = requiredWithPixKey('Informe o CNPJ.')(value, options)
                        if (required !== true) return required
                        if (typeof value === 'string' && value.trim() && !isValidCNPJ(value)) {
                          return 'CNPJ inválido: confira os números.'
                        }
                        return true
                      },
                      hooks: {
                        beforeChange: [
                          ({ value }) => (typeof value === 'string' ? formatCNPJ(value) : value),
                        ],
                      },
                    },
                    {
                      name: 'city',
                      label: 'Cidade',
                      type: 'text',
                      admin: {
                        width: '50%',
                        placeholder: 'Luziânia',
                        description: 'Vai no código do PIX (até 15 letras, sem acento).',
                      },
                      validate: requiredWithPixKey('Informe a cidade.'),
                    },
                  ],
                },
              ],
            },
            {
              name: 'donationInfo',
              label: 'Como doar',
              type: 'richText',
              admin: {
                description:
                  'Aparece no card "Fale com a secretaria" da página Dízimo e doações, usado enquanto o PIX não está preenchido. Informe apenas canais confirmados pela paróquia.',
              },
            },
          ],
        },
      ],
    },
  ],
}
