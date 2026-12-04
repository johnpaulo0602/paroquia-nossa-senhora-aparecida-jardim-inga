import type { Metadata } from 'next'

import { CommunicationFeed } from '@/components/communication/CommunicationFeed'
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

export default async function CommunicationPage() {
  const payload = await getCMS()
  const now = new Date()
  const active = activeDuring(now)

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
      where: { editorialAreas: { contains: 'communication' } },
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
          initialPosts={posts.docs}
          initialTotal={posts.totalDocs}
          initialHasNextPage={posts.hasNextPage}
        />
      </div>
    </div>
  )
}
