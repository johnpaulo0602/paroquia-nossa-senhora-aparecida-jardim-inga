import { slugField } from 'payload'
import type { CollectionConfig } from 'payload'

import { canEditContent, contentRoles, hiddenUnless, isAdminOrEditor } from '@/access'
import { slugifyPt } from '@/lib/slug'

/** Subjects of the posts ("Advento", "Natal"…): the chips at the end of an article. */
export const Tags: CollectionConfig = {
  slug: 'tags',
  labels: { singular: 'Assunto', plural: 'Assuntos' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug'],
    group: 'Notícias e avisos',
    hidden: hiddenUnless(...contentRoles),
    description:
      'Palavras-chave das notícias. Aparecem no fim de cada publicação e filtram a página Notícias.',
  },
  defaultSort: 'name',
  access: {
    read: () => true,
    create: canEditContent,
    update: canEditContent,
    delete: isAdminOrEditor,
  },
  fields: [
    {
      name: 'name',
      label: 'Nome',
      type: 'text',
      required: true,
      admin: { placeholder: 'Ex.: Advento' },
    },
    slugField({
      useAsSlug: 'name',
      // Payload's default drops accented letters (Presépio → prespio).
      slugify: ({ valueToSlugify }) =>
        typeof valueToSlugify === 'string' ? slugifyPt(valueToSlugify) || undefined : undefined,
    }),
  ],
}
