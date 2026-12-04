import type { Metadata } from 'next'

import { HomeSections } from '@/components/home/HomeSections'
import { addDays, parishDateKey } from '@/lib/agenda'
import { findEventOccurrences, firstOfEach } from '@/lib/event-occurrences'
import { getNextCelebration } from '@/lib/next-celebration'
import { type HeroSlide, highlightsToSlides } from '@/lib/hero-slides'
import { activeDuring, getCMS } from '@/lib/payload'
import { baseOpenGraph, baseTwitter } from '@/lib/seo'

const description =
  'Paróquia Nossa Senhora Aparecida no Jardim Ingá, Luziânia-GO: horários de missa e confissão, agenda, sacramentos, comunidades e notícias da paróquia.'

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  description,
  openGraph: { ...baseOpenGraph, description },
  twitter: { ...baseTwitter, description },
}

export default async function Home() {
  const payload = await getCMS()
  const now = new Date()
  const nowISO = now.toISOString()

  const [home, highlights, posts, events, communities, projects, sponsors, nextCelebration] =
    await Promise.all([
      payload.findGlobal({
        slug: 'home-page',
        depth: 2,
        draft: false,
        overrideAccess: false,
      }),
      payload.find({
        collection: 'highlights',
        depth: 2,
        draft: false,
        limit: 6,
        overrideAccess: false,
        sort: 'order',
        where: {
          and: [{ placement: { contains: 'home' } }, activeDuring(now)],
        },
      }),
      payload.find({
        collection: 'posts',
        depth: 2,
        draft: false,
        limit: 6,
        overrideAccess: false,
        sort: '-publishedAt',
      }),
      // The next three events; a recurring one shows once, on its next date.
      findEventOccurrences(payload, {
        filters: [{ archived: { not_equals: true } }],
        from: parishDateKey(now),
        to: addDays(parishDateKey(now), 365),
        depth: 2,
      }).then((occurrences) => ({
        docs: firstOfEach(occurrences.filter((event) => event.startsAt >= nowISO)).slice(0, 3),
      })),
      payload.find({
        collection: 'communities',
        depth: 2,
        draft: false,
        limit: 12,
        overrideAccess: false,
        sort: 'order',
        where: { active: { equals: true } },
      }),
      payload.find({
        collection: 'projects',
        depth: 2,
        draft: false,
        limit: 3,
        overrideAccess: false,
        sort: 'order',
        where: { active: { equals: true } },
      }),
      payload.find({
        collection: 'sponsors',
        depth: 2,
        draft: false,
        limit: 20,
        overrideAccess: false,
        sort: 'order',
        where: {
          and: [{ approved: { equals: true } }, activeDuring(now)],
        },
      }),
      getNextCelebration(payload, now),
    ])

  const cmsSlides = highlightsToSlides(highlights.docs)
  const slides: HeroSlide[] = cmsSlides.length
    ? cmsSlides
    : [
        {
          kind: 'photo',
          id: 'welcome',
          title: 'Nossa Senhora Aparecida',
          eyebrow: 'Paróquia · Jardim Ingá',
          summary:
            'Este espaço reunirá os destaques da nossa comunidade. Enquanto isso, conheça a paróquia e participe da nossa caminhada.',
          ctaLabel: 'Conheça a paróquia',
          href: '/historia-paroquia',
        },
      ]

  return (
    <HomeSections
      communities={communities.docs}
      events={events.docs}
      home={home}
      liturgyUrl={null}
      nextCelebration={nextCelebration}
      posts={posts.docs}
      projects={projects.docs}
      slides={slides}
      sponsors={sponsors.docs}
    />
  )
}
