import type { ReactNode } from 'react'
import { RichText, type JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'

import { collectHeadings } from '@/lib/articles'
import type { LexicalNode } from '@/lib/articles/lexical'
import type { Post } from '@/payload-types'

import styles from './article.module.css'

type SerializedEditorState = Post['body']

type ArticleBodyProps = {
  content: SerializedEditorState
  /** Shown after the second paragraph, or at the end of a shorter text. */
  insert?: ReactNode
}

const hasText = (node: LexicalNode): boolean =>
  typeof node.text === 'string' ? Boolean(node.text.trim()) : (node.children ?? []).some(hasText)

/**
 * The article text. Each h2 and h3 gets the id `extractHeadings` gives it, so the
 * "Nesta página" links land on them.
 */
export function ArticleBody({ content, insert }: ArticleBodyProps) {
  const ids = new WeakMap<object, string>(
    collectHeadings(content).map(({ node, id }) => [node, id] as const),
  )

  const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
    ...defaultConverters,
    heading: ({ node, nodesToJSX }) => {
      const children = nodesToJSX({ nodes: node.children })
      const Tag = (['h2', 'h3', 'h4', 'h5', 'h6'].includes(node.tag) ? node.tag : 'h2') as
        'h2' | 'h3' | 'h4' | 'h5' | 'h6'
      return <Tag id={ids.get(node)}>{children}</Tag>
    },
  })

  const blocks = (content.root.children ?? []) as unknown as LexicalNode[]
  let paragraphs = 0
  let split = blocks.length
  for (let index = 0; index < blocks.length; index += 1) {
    const block = blocks[index]
    if (block.type === 'paragraph' && hasText(block)) paragraphs += 1
    if (paragraphs === 2) {
      split = index + 1
      break
    }
  }

  const part = (children: LexicalNode[]) =>
    ({ ...content, root: { ...content.root, children } }) as unknown as SerializedEditorState

  return (
    <div className={styles.body}>
      <RichText converters={converters} data={part(blocks.slice(0, split))} disableContainer />
      {insert}
      {split < blocks.length && (
        <RichText converters={converters} data={part(blocks.slice(split))} disableContainer />
      )}
    </div>
  )
}
