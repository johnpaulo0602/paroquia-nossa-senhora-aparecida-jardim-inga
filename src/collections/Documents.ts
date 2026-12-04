import type { CollectionConfig } from 'payload'

import { contentRoles, hiddenUnless, isAdminOrEditor } from '@/access'

/** PDF files linked from posts as "Material de apoio". Images stay in `media`. */
export const Documents: CollectionConfig = {
  slug: 'documents',
  labels: { singular: 'Documento PDF', plural: 'Documentos PDF' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'filename', 'updatedAt'],
    group: 'Imagens',
    hidden: hiddenUnless(...contentRoles),
    description: 'Arquivos PDF (roteiros, folhetos, cartas) que as notícias oferecem para abrir.',
  },
  access: {
    read: () => true,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  fields: [
    {
      name: 'title',
      label: 'Nome do documento',
      type: 'text',
      required: true,
      admin: { placeholder: 'Ex.: Roteiro de celebração do presépio' },
    },
  ],
  upload: {
    mimeTypes: ['application/pdf'],
  },
}
