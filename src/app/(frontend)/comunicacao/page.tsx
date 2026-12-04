import type { Metadata } from 'next'

import { CommunicationFeed, type FeedFilter } from '@/components/communication/CommunicationFeed'
import { postCategoryLabels } from '@/components/communication/content'
import { HeroCarousel } from '@/components/home/HeroCarousel'
import styles from '@/components/communication/communication.module.css'
import { PageHeader } from '@/components/site/PageHeader'
import { highlightsToSlides } from '@/lib/hero-slides'
import { activeDuring, getCMS } from '@/lib/payload'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  alternates: { canonical: '/comunicacao' },
  title: 'Comunicação da paróquia',
  description: 'Notícias, artigos, fotografias e vídeos da Paróquia Nossa Senhora Aparecida.',
}

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

const single = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value)?.trim() || undefined

export default async function CommunicationPage({ searchParams }: PageProps) {
  const payload = await getCMS()
  const now = new Date()
  const active = activeDuring(now)
  const query = await searchParams

  // ?assunto=<tag slug> and ?categoria=<category>: the chips at the end of an article.
  const tagSlug = single(query.assunto)
  const tag = tagSlug
    ? (
        await payload.find({
          collection: 'tags',
          where: { slug: { equals: tagSlug } },
          limit: 1,
          depth: 0,
          overrideAccess: false,
        })
      ).docs[0]
    : undefined
  const categoryValue = single(query.categoria)
  const category =
    categoryValue && categoryValue in postCategoryLabels
      ? (categoryValue as keyof typeof postCategoryLabels)
      : undefined
  const filter: FeedFilter = {
    ...(tag ? { tagId: tag.id, tagName: tag.name } : {}),
    ...(category ? { category, categoryLabel: postCategoryLabels[category] } : {}),
  }

  const [highlights, posts] = await Promise.all([
    payload.find({
      collection: 'highlights',
      where: {
        and: [{ placement: { contains: 'communication' } }, ...active.and],
      },
      sort: 'order',
      limit: 4,
      depth: 2,
      draft: false,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'posts',
      where: {
        and: [
          { editorialAreas: { contains: 'communication' } },
          ...(filter.tagId ? [{ tags: { in: [filter.tagId] } }] : []),
          ...(filter.category ? [{ category: { equals: filter.category } }] : []),
        ],
      },
      sort: '-publishedAt',
      limit: 6,
      page: 1,
      depth: 1,
      draft: false,
      overrideAccess: false,
    }),
  ])

  const slides = highlightsToSlides(highlights.docs)

  return (
    <div className="page">
      <div className="container">
        <PageHeader
          eyebrow="Informação, fé e comunidade"
          title="Comunicação da paróquia"
          intro="Notícias, reflexões e registros da nossa caminhada."
        />
        {/* No highlights: the feed below already lists every post, so render nothing. */}
        {slides.length > 0 && (
          <div className={styles.highlights}>
            <HeroCarousel label="Conteúdos em destaque" slides={slides} />
          </div>
        )}
        <CommunicationFeed
          filter={filter}
          initialPosts={posts.docs}
          initialTotal={posts.totalDocs}
          initialHasNextPage={posts.hasNextPage}
        />
      </div>
    </div>
  )
}
