import type { Post } from '@/payload-types'

import { EmptyState } from './EmptyState'
import styles from './life.module.css'
import { PostCard } from './PostCard'

type PostGridProps = {
  posts: Post[]
  emptyTitle?: string
  emptyText?: string
}

export function PostGrid({
  posts,
  emptyTitle = 'Ainda não há reflexões publicadas',
  emptyText = 'Enquanto isso, acompanhe as notícias e os artigos da paróquia em Comunicação.',
}: PostGridProps) {
  if (posts.length === 0) {
    return (
      <EmptyState title={emptyTitle}>
        <p>{emptyText}</p>
      </EmptyState>
    )
  }

  return (
    <div className={styles.editorialGrid}>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  )
}
