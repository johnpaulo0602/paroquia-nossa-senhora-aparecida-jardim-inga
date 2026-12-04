import { type LexicalNode, rootOf } from './lexical'

export const WORDS_PER_MINUTE = 200

/** Words in every text node of a Lexical document. */
export function countWords(richText: unknown): number {
  const root = rootOf(richText)
  if (!root) return 0

  let words = 0
  const walk = (node: LexicalNode) => {
    if (typeof node.text === 'string') {
      words += node.text.split(/\s+/).filter(Boolean).length
    }
    node.children?.forEach(walk)
  }
  walk(root)
  return words
}

/** Minutes to read a Lexical document, at 200 words a minute. Never less than 1. */
export function getReadingTime(richText: unknown): number {
  return Math.max(1, Math.ceil(countWords(richText) / WORDS_PER_MINUTE))
}
