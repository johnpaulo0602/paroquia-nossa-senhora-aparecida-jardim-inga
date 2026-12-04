/** The few Lexical shapes the article helpers read. Anything else is walked through. */
export type LexicalNode = {
  type?: string
  tag?: string
  text?: unknown
  children?: LexicalNode[]
  [key: string]: unknown
}

export type RichTextValue = { root?: LexicalNode | null } | null | undefined

export const rootOf = (richText: unknown): LexicalNode | null => {
  const root = (richText as { root?: unknown } | null | undefined)?.root
  return root && typeof root === 'object' ? (root as LexicalNode) : null
}

/** Visible text of a node and everything under it. */
export const nodeText = (node: LexicalNode): string => {
  if (typeof node.text === 'string') return node.text
  if (node.type === 'linebreak' || node.type === 'tab') return ' '
  return (node.children ?? []).map(nodeText).join('')
}
