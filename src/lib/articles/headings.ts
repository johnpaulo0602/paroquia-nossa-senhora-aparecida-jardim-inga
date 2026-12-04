import { type LexicalNode, nodeText, rootOf } from './lexical'

export type ArticleHeading = { id: string; text: string; level: 2 | 3 }

/** Anchors the article page uses for its own sections; a heading never takes them. */
export const RESERVED_SECTION_IDS = ['fonte', 'leia-tambem'] as const

/** URL-safe id in Portuguese: no accents, lower case, words joined by hyphens. */
export function slugifyHeading(text: string): string {
  const slug = text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug || 'secao'
}

/**
 * Every h2 and h3 of a Lexical document, in order, each with its node and a unique id
 * (repeats get -2, -3…). The page uses the nodes to put the same ids on the rendered headings.
 */
export function collectHeadings(richText: unknown): (ArticleHeading & { node: LexicalNode })[] {
  const root = rootOf(richText)
  if (!root) return []

  const used = new Map<string, number>(RESERVED_SECTION_IDS.map((id) => [id, 1]))
  const headings: (ArticleHeading & { node: LexicalNode })[] = []

  const walk = (node: LexicalNode) => {
    if (node.type === 'heading' && (node.tag === 'h2' || node.tag === 'h3')) {
      const text = nodeText(node).replace(/\s+/g, ' ').trim()
      if (text) {
        const base = slugifyHeading(text)
        let id = base
        let count = used.get(base) ?? 0
        while (used.has(id)) {
          count += 1
          id = `${base}-${count}`
        }
        used.set(base, count || 1)
        used.set(id, 1)
        headings.push({ id, text, level: node.tag === 'h2' ? 2 : 3, node })
      }
      return
    }
    node.children?.forEach(walk)
  }
  walk(root)
  return headings
}

/** The h2 and h3 headings of a Lexical document, for the "Nesta página" list. */
export function extractHeadings(richText: unknown): ArticleHeading[] {
  return collectHeadings(richText).map(({ id, text, level }) => ({ id, text, level }))
}
