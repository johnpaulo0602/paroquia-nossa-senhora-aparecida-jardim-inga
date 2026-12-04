import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'

import { ArticleBody } from '@/components/article/ArticleBody'
import { MobileReadingBar, BAR_START_ID, RELATED_ID } from '@/components/article/MobileReadingBar'
import {
  ReadingProgress,
  ReadingProvider,
  ARTICLE_ID,
  type TocItem,
} from '@/components/article/ReadingProvider'
import { RelatedPosts } from '@/components/article/RelatedPosts'
import { ReportDialog, ReportLink } from '@/components/article/ReportDialog'
import { ShareCard, ShareRail } from '@/components/article/Share'
import { TocCard, TocDetails } from '@/components/article/TableOfContents'
import { Toast } from '@/components/article/Toast'
import styles from '@/components/article/article.module.css'
import {
  isMedia,
  postCategoryLabels,
  postFormatLabels,
  safeExternalUrl,
  videoEmbedUrl,
} from '@/components/communication/content'
import { Icon } from '@/components/site/Icon'
import { JsonLd } from '@/components/site/JsonLd'
import { MediaImage } from '@/components/site/MediaImage'
import {
  extractHeadings,
  formatShortDate,
  getReadingTime,
  initials,
  wasUpdated,
} from '@/lib/articles'
import { getAdjacentPosts, getRelatedPosts } from '@/lib/articles/related'
import { formatParishDate } from '@/lib/dates'
import { getSiteURL } from '@/lib/deploy-env'
import { getCMS } from '@/lib/payload'
import { baseOpenGraph, breadcrumbJsonLd, canonical, postJsonLd } from '@/lib/seo'
import type { Document, Post, Tag } from '@/payload-types'

export const dynamic = 'force-dynamic'

type PageProps = { params: Promise<{ slug: string }> }

const getPost = cache(async (slug: string) => {
  const payload = await getCMS()
  const result = await payload.find({
    collection: 'posts',
    where: {
      and: [{ slug: { equals: slug } }, { editorialAreas: { contains: 'communication' } }],
    },
    limit: 1,
    depth: 3,
    draft: false,
    overrideAccess: false,
  })
  return result.docs[0] || null
})

const communicationPath = (slug: string) => `/comunicacao/${encodeURIComponent(slug)}`
const categoryPath = (category: NonNullable<Post['category']>) =>
  `/comunicacao?categoria=${encodeURIComponent(category)}`

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const post = await getPost((await params).slug)
  if (!post) return { title: 'Publicação não encontrada' }
  const cover = isMedia(post.cover) ? post.cover : null
  return {
    // Long headlines already name the parish: the site suffix would only push them past
    // what search results show.
    title: post.title.length > 50 ? { absolute: post.title } : post.title,
    description: post.summary,
    ...canonical(communicationPath(post.slug)),
    openGraph: {
      ...baseOpenGraph,
      type: 'article',
      title: post.title,
      description: post.summary,
      url: communicationPath(post.slug),
      publishedTime: post.publishedAt || undefined,
      modifiedTime: post.updatedAt,
      ...(cover?.url ? { images: [{ url: cover.url, alt: cover.alt || post.title }] } : {}),
    },
  }
}

/** Support material: a PDF from `documents` or an address. Nothing to open, no card. */
function attachmentOf(post: Post) {
  const attachment = post.attachment
  const title = attachment?.title?.trim()
  if (!title) return null
  const file =
    attachment?.file && typeof attachment.file === 'object' ? (attachment.file as Document) : null
  const href = file?.url || safeExternalUrl(attachment?.externalUrl)
  if (!href) return null
  const isPdf = Boolean(file) || /\.pdf(?:$|[?#])/i.test(href)
  return { title, description: attachment?.description?.trim() || null, href, isPdf }
}

type Attachment = NonNullable<ReturnType<typeof attachmentOf>>

function AttachmentCard({ attachment }: { attachment: Attachment }) {
  const { title, description, href, isPdf } = attachment
  return (
    <aside aria-label="Material de apoio" className={styles.attachment}>
      <span aria-hidden="true" className={styles.attachmentIcon}>
        <Icon name="file-down" />
      </span>
      <span className={styles.attachmentText}>
        <span className={styles.attachmentEyebrow}>Material de apoio{isPdf ? ' · PDF' : ''}</span>
        <span className={styles.attachmentTitle}>{title}</span>
        {(description || isPdf) && (
          <span className={styles.attachmentDescription}>
            {description}
            <span className={styles.attachmentFormat}>
              {description && isPdf ? ' · ' : ''}
              {isPdf ? 'PDF' : ''}
            </span>
          </span>
        )}
      </span>
      <a className={styles.attachmentLink} href={href} rel="noopener" target="_blank">
        <span className={styles.attachmentLinkDesktop}>Abrir</span>
        <span className={styles.attachmentLinkPhone}>{isPdf ? 'Abrir PDF' : 'Abrir'}</span>
        <Icon name="external-link" />
        <span className="sr-only">: {title} (abre em nova aba)</span>
      </a>
    </aside>
  )
}

export default async function PostPage({ params }: PageProps) {
  const post = await getPost((await params).slug)
  if (!post) notFound()

  const payload = await getCMS()
  const [related, adjacent] = await Promise.all([
    getRelatedPosts(payload, post),
    getAdjacentPosts(payload, post),
  ])

  const path = communicationPath(post.slug)
  const shareData = { title: post.title, summary: post.summary, url: `${getSiteURL()}${path}` }
  const readingTime = getReadingTime(post.body)
  const headings = extractHeadings(post.body)
  const attachment = attachmentOf(post)

  const cover = isMedia(post.cover) ? post.cover : null
  const coverCaption = [cover?.caption, cover?.credit, cover?.source].filter(Boolean).join(' · ')
  const coverCredit = [cover?.credit, cover?.source].filter(Boolean).join(' · ')
  const author = post.author && typeof post.author === 'object' ? post.author.name : null
  const sourceUrl = safeExternalUrl(post.sourceUrl)
  const embedUrl = videoEmbedUrl(post.videoUrl)
  const videoUrl = safeExternalUrl(post.videoUrl)
  const directVideo = videoUrl && /\.(mp4|webm|ogg)(?:$|\?)/i.test(videoUrl)
  const category = post.category || null
  const tags = (post.tags || []).filter(
    (tag): tag is Tag => typeof tag === 'object' && Boolean(tag?.slug),
  )
  const updated = wasUpdated(post.publishedAt, post.updatedAt)

  const hasSource = Boolean(post.sourceName || sourceUrl)
  const hasSourceBlock = hasSource || Boolean(attachment) || Boolean(coverCredit) || updated
  const showToc = headings.length >= 2
  const tocItems: TocItem[] = [
    ...headings,
    ...(hasSource || attachment
      ? [{ id: 'fonte', text: 'Fonte e material', level: 2 as const }]
      : []),
    ...(related.length ? [{ id: RELATED_ID, text: 'Leia também', level: 2 as const }] : []),
  ]
  const sourceNote = [
    coverCredit ? `Imagem de capa: ${coverCredit}` : null,
    updated ? `Atualizado em ${formatShortDate(post.updatedAt)}` : null,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <ReadingProvider items={showToc ? tocItems : []} readingTime={readingTime}>
      <JsonLd data={postJsonLd(post, path)} />
      <JsonLd
        data={breadcrumbJsonLd([
          ['Comunicação', '/comunicacao'],
          ...(category
            ? [[postCategoryLabels[category], categoryPath(category)] as [string, string]]
            : []),
          [post.title, path],
        ])}
      />
      <ReadingProgress />

      <div className={styles.page}>
        <div className={`container ${styles.layout}`}>
          <article className={styles.article} id={ARTICLE_ID}>
            <header className={styles.header} id={cover ? undefined : BAR_START_ID}>
              <nav aria-label="Você está em" className={styles.breadcrumb}>
                <ol>
                  <li>
                    <Link href="/">Início</Link>
                  </li>
                  <li>
                    <Icon name="chevron-right" />
                    <Link aria-current={category ? undefined : 'page'} href="/comunicacao">
                      Comunicação
                    </Link>
                  </li>
                  {category && (
                    <li>
                      <Icon name="chevron-right" />
                      <Link href={categoryPath(category)}>{postCategoryLabels[category]}</Link>
                    </li>
                  )}
                </ol>
              </nav>
              {category && (
                <Link className={styles.categoryChip} href={categoryPath(category)}>
                  {postCategoryLabels[category]}
                </Link>
              )}
              <h1 className={styles.title}>{post.title}</h1>
              {post.summary && <p className={styles.summary}>{post.summary}</p>}
              <div className={styles.meta} data-author={Boolean(author)}>
                {author && (
                  <span className={styles.author}>
                    <span aria-hidden="true" className={styles.avatar}>
                      {initials(author)}
                    </span>
                    <span className={styles.authorName}>{author}</span>
                  </span>
                )}
                <span className={styles.metaItems}>
                  {post.publishedAt && (
                    <time className={styles.metaItem} dateTime={post.publishedAt}>
                      <Icon name="calendar" />
                      <span className={styles.dateLong}>{formatParishDate(post.publishedAt)}</span>
                      <span className={styles.dateShort}>{formatShortDate(post.publishedAt)}</span>
                    </time>
                  )}
                  {post.publishedAt && (
                    <span aria-hidden="true" className={styles.metaSeparator}>
                      ·
                    </span>
                  )}
                  <span className={styles.metaItem}>
                    <Icon name="clock" />
                    {readingTime} min de leitura
                  </span>
                  <span className={`${styles.metaItem} ${styles.metaFormat}`}>
                    <Icon name="file-text" />
                    {postFormatLabels[post.format]}
                  </span>
                </span>
              </div>
            </header>

            {cover && (
              <figure className={styles.cover} id={BAR_START_ID}>
                <MediaImage
                  eager
                  image={cover}
                  alt={cover.alt || post.title}
                  sizes="(max-width: 1024px) 100vw, 760px"
                />
                {coverCaption && <figcaption>{coverCaption}</figcaption>}
              </figure>
            )}

            {showToc && <TocDetails />}

            <ArticleBody
              content={post.body}
              insert={attachment ? <AttachmentCard attachment={attachment} /> : undefined}
            />

            {post.gallery && post.gallery.length > 0 && (
              <section aria-labelledby="gallery-title" className={styles.extra}>
                <h2 id="gallery-title">Galeria de fotos</h2>
                <div className={styles.gallery}>
                  {post.gallery.map((item) => {
                    if (!isMedia(item.image)) return null
                    const image = item.image
                    return (
                      <figure key={item.id || image.id}>
                        <MediaImage
                          image={image}
                          alt={image.alt || item.caption || post.title}
                          sizes="(max-width: 768px) 100vw, 380px"
                        />
                        {(item.caption || image.credit) && (
                          <figcaption>
                            {[item.caption, image.credit].filter(Boolean).join(' · ')}
                          </figcaption>
                        )}
                      </figure>
                    )
                  })}
                </div>
              </section>
            )}

            {post.format === 'video' && videoUrl && (
              <section aria-label="Vídeo da publicação" className={styles.extra}>
                {embedUrl ? (
                  <iframe
                    className={styles.video}
                    src={embedUrl}
                    title={post.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : directVideo ? (
                  <video className={styles.video} controls preload="metadata" src={videoUrl}>
                    Seu navegador não reproduz este vídeo.
                  </video>
                ) : (
                  <p>
                    <a href={videoUrl} target="_blank" rel="noopener noreferrer">
                      Assistir ao vídeo na fonte externa <Icon name="external" />
                    </a>
                  </p>
                )}
              </section>
            )}

            {hasSourceBlock && (
              <section aria-label="Fonte" className={styles.source} id="fonte">
                {hasSource && (
                  <>
                    <span className={styles.label}>Fonte</span>
                    {sourceUrl ? (
                      <a
                        className={styles.sourceLink}
                        href={sourceUrl}
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        {post.sourceName || 'Publicação original'}
                        <Icon name="external-link" />
                      </a>
                    ) : (
                      <span className={styles.sourceLink}>{post.sourceName}</span>
                    )}
                  </>
                )}
                {attachment && (
                  <a
                    className={styles.sourceLink}
                    href={attachment.href}
                    rel="noopener"
                    target="_blank"
                  >
                    {attachment.title}
                    {attachment.isPdf ? ' (PDF)' : ''}
                    <Icon name="external-link" />
                  </a>
                )}
                {sourceNote && <p className={styles.sourceNote}>{sourceNote}</p>}
              </section>
            )}

            {tags.length > 0 && (
              <section aria-labelledby="assuntos-title" className={styles.tags}>
                <h2 className={styles.label} id="assuntos-title">
                  Assuntos
                </h2>
                <ul>
                  {tags.map((tag) => (
                    <li key={tag.id}>
                      <Link
                        className={styles.tagChip}
                        href={`/comunicacao?assunto=${encodeURIComponent(tag.slug)}`}
                      >
                        <Icon name="hash" />
                        {tag.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <ShareCard data={shareData} />

            {(adjacent.previous || adjacent.next) && (
              <nav aria-label="Outras publicações" className={styles.adjacent}>
                {adjacent.previous && (
                  <Link
                    className={styles.adjacentLink}
                    href={communicationPath(adjacent.previous.slug)}
                    rel="prev"
                  >
                    <span className={styles.adjacentLabel}>
                      <Icon name="arrow-left" />
                      Anterior
                    </span>
                    <span className={styles.adjacentTitle}>{adjacent.previous.title}</span>
                  </Link>
                )}
                {adjacent.next && (
                  <Link
                    className={`${styles.adjacentLink} ${styles.adjacentNext}`}
                    href={communicationPath(adjacent.next.slug)}
                    rel="next"
                  >
                    <span className={styles.adjacentLabel}>
                      Próximo
                      <Icon name="arrow-right" />
                    </span>
                    <span className={styles.adjacentTitle}>{adjacent.next.title}</span>
                  </Link>
                )}
              </nav>
            )}

            <ReportLink className={styles.reportInline} />
          </article>

          <aside aria-label="Ferramentas do artigo" className={styles.rail}>
            {showToc && <TocCard />}
            <ShareRail data={shareData} />
            <ReportLink />
          </aside>
        </div>

        <MobileReadingBar data={shareData} hasToc={showToc} />
      </div>

      {related.length > 0 && <RelatedPosts posts={related} />}

      <ReportDialog postId={post.id} title={post.title} />
      <Toast />
    </ReadingProvider>
  )
}
