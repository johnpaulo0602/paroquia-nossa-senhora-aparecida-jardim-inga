import { Button } from '@/components/site/Button'
import { Icon } from '@/components/site/Icon'
import { MediaImage } from '@/components/site/MediaImage'
import { Section } from '@/components/site/Section'
import { SectionHeader } from '@/components/site/SectionHeader'
import { SmartLink } from '@/components/site/SmartLink'
import type { HomePage, Post } from '@/payload-types'

import { postIcon, postKind, shortPostDate } from './format'
import styles from './HomeSections.module.css'

const postHref = (post: Post) => `/comunicacao/${encodeURIComponent(post.slug)}`
const postDate = (post: Post) => post.publishedAt || post.createdAt

/** Cover or, without one, a soft box with the subject's icon (never an empty navy block). */
function Cover({ post, className, sizes, eager }: { post: Post; className: string; sizes: string; eager?: boolean }) {
  const hasCover = post.cover && typeof post.cover === 'object' && post.cover.url
  return (
    <span aria-hidden="true" className={className} data-empty={hasCover ? undefined : ''}>
      {hasCover ? <MediaImage alt="" eager={eager} image={post.cover} sizes={sizes} /> : <Icon name={postIcon(post)} />}
    </span>
  )
}

export function NewsSection({ home, featured, list }: { home: HomePage | null; featured: Post | null; list: Post[] }) {
  const allContent = (className: string) => (
    <Button className={className} href="/comunicacao" iconEnd="arrow-right" size="sm" variant="secondary">
      Todos os conteúdos
    </Button>
  )

  return (
    <Section aria-labelledby="home-news" innerClassName={styles.stack}>
      <SectionHeader
        action={allContent(styles.desktopOnly)}
        eyebrow="Comunicação"
        intro={home?.communicationIntro}
        title={home?.communicationTitle || 'A vida da Igreja, mais perto de você.'}
        titleId="home-news"
      />
      {featured ? (
        <div className={styles.newsGrid}>
          <article className={`${styles.card} ${styles.featured}`}>
            <Cover
              className={styles.featuredCover}
              post={featured}
              sizes="(max-width: 768px) calc(100vw - 40px), (max-width: 1024px) 55vw, 690px"
            />
            <span className="eyebrow">
              {postKind(featured)} · <time dateTime={postDate(featured)}>{shortPostDate(postDate(featured))}</time>
            </span>
            <h3 className={styles.featuredTitle}>
              <SmartLink className={styles.stretched} href={postHref(featured)}>
                {featured.title}
              </SmartLink>
            </h3>
            {featured.summary && <p className={styles.featuredSummary}>{featured.summary}</p>}
          </article>
          {list.length > 0 && (
            <ul className={styles.newsList}>
              {list.map((post) => (
                <li key={post.id}>
                  <article className={`${styles.card} ${styles.newsRow}`}>
                    <Cover className={styles.thumb} post={post} sizes="112px" />
                    <span className={styles.newsRowCopy}>
                      <span className="eyebrow">{postKind(post)}</span>
                      <h3 className={styles.newsRowTitle}>
                        <SmartLink className={styles.stretched} href={postHref(post)}>
                          {post.title}
                        </SmartLink>
                      </h3>
                      <time className={styles.meta} dateTime={postDate(post)}>
                        {shortPostDate(postDate(post))}
                      </time>
                    </span>
                  </article>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <p className="notice">
          Os conteúdos da paróquia estão em preparação. Volte em breve para acompanhar as novidades.
        </p>
      )}
      {allContent(`${styles.phoneOnly} ${styles.fullWidth}`)}
    </Section>
  )
}
