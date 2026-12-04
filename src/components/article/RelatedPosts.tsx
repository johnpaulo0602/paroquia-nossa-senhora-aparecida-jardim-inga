import Link from 'next/link'

import { isMedia, postCategoryLabels } from '@/components/communication/content'
import { Icon, type IconName } from '@/components/site/Icon'
import { MediaImage } from '@/components/site/MediaImage'
import { getReadingTime } from '@/lib/articles'
import type { Post } from '@/payload-types'

import { RELATED_ID } from './MobileReadingBar'
import styles from './article.module.css'

const formatIcons: Record<Post['format'], IconName> = {
  article: 'book-open',
  news: 'megaphone',
  photos: 'images',
  video: 'play',
}

/** "Leia também": three posts in a soft band under the article. */
export function RelatedPosts({ posts }: { posts: Post[] }) {
  return (
    <section aria-labelledby="leia-tambem-title" className={styles.related} id={RELATED_ID}>
      <div className={`container ${styles.relatedInner}`}>
        <div className={styles.relatedHeading}>
          <div>
            <span className="eyebrow">Comunicação</span>
            <h2 id="leia-tambem-title">Leia também</h2>
          </div>
          <Link className={`button-secondary ${styles.relatedAll}`} href="/comunicacao">
            Ver todos os conteúdos
            <Icon name="arrow-right" />
          </Link>
        </div>
        <ul className={styles.relatedList}>
          {posts.map((post) => {
            const minutes = getReadingTime(post.body)
            const category = post.category ? postCategoryLabels[post.category] : 'Comunicação'
            return (
              <li key={post.id}>
                <Link
                  className={styles.relatedCard}
                  href={`/comunicacao/${encodeURIComponent(post.slug)}`}
                >
                  {isMedia(post.cover) ? (
                    <MediaImage
                      alt=""
                      className={styles.relatedImage}
                      image={post.cover}
                      sizes="(max-width: 768px) 96px, 380px"
                    />
                  ) : (
                    <span aria-hidden="true" className={styles.relatedPlaceholder}>
                      <Icon name={formatIcons[post.format]} />
                    </span>
                  )}
                  <span className={styles.relatedText}>
                    <span className={styles.relatedEyebrow}>
                      {category} · {minutes} min
                      <span className={styles.relatedLong}> de leitura</span>
                    </span>
                    <span className={styles.relatedTitle}>{post.title}</span>
                    {post.summary && <span className={styles.relatedSummary}>{post.summary}</span>}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
