/** Reasons a reader can pick in "Avise a paróquia". Shared by the collection and the form. */
export const contentReportReasons = [
  {
    value: 'wrong-info',
    label: 'Informação errada ou desatualizada',
    help: 'Uma data, horário ou nome que não confere',
  },
  { value: 'broken-link', label: 'Link que não abre ou imagem que não carrega' },
  {
    value: 'inappropriate',
    label: 'Conteúdo inadequado ou ofensivo',
    help: 'Algo que não deveria estar no site',
  },
  { value: 'other', label: 'Outro motivo' },
] as const

export type ContentReportReason = (typeof contentReportReasons)[number]['value']
