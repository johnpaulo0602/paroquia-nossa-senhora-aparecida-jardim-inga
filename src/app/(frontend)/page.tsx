import type { Metadata } from 'next'

import { HomeSections } from '@/components/home/HomeSections'
import { CelebrationDetails } from '@/components/schedule/CelebrationDetails'
import { CelebrationDialog, DialogOpenerTracker } from '@/components/schedule/CelebrationDialog'
import { addDays, isDateKey, parishDateKey } from '@/lib/agenda'
import { getSiteURL } from '@/lib/deploy-env'
import { findEventOccurrences } from '@/lib/event-occurrences'
import { type HeroSlide, highlightsToSlides } from '@/lib/hero-slides'
import { homeEvents, homeMasses, massSummaries, pickHomePosts } from '@/lib/home'
import { activeDuring, getCMS } from '@/lib/payload'
import { weeklySchedule, weeklySummary } from '@/lib/schedule'
import { communityByID, findCelebration, loadScheduleData, scheduleWindow } from '@/lib/schedule-data'
import { defaultScheduleState, scheduleHref } from '@/lib/schedule-url'
import { baseOpenGraph, baseTwitter } from '@/lib/seo'

const description =
  'Paróquia Nossa Senhora Aparecida no Jardim Ingá, Luziânia-GO: horários de missa e confissão, agenda, sacramentos, comunidades e notícias da paróquia.'

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  description,
  openGraph: { ...baseOpenGraph, description },
  twitter: { ...baseTwitter, description },
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>

const single = (value: string | string[] | undefined) => (typeof value === 'string' ? value : null)

export default async function Home({ searchParams }: { searchParams: SearchParams }) {
  const query = await searchParams
  // `?missa=<id>&data=<date>` opens the same details dialog as /horarios.
  const missa = single(query.missa)
  const missaDate = isDateKey(single(query.data)) ? single(query.data) : null

  const payload = await getCMS()
  const now = new Date()
  const today = parishDateKey(now)

  const [home, highlights, posts, occurrences, communities, projects, sponsors, schedule, settings] =
    await Promise.all([
      payload.findGlobal({ slug: 'home-page', depth: 2, draft: false, overrideAccess: false }),
      payload.find({
        collection: 'highlights',
        depth: 2,
        draft: false,
        limit: 6,
        overrideAccess: false,
        sort: 'order',
        where: { and: [{ placement: { contains: 'home' } }, activeDuring(now)] },
      }),
      payload.find({
        collection: 'posts',
        depth: 1,
        draft: false,
        limit: 12,
        overrideAccess: false,
        sort: '-publishedAt',
      }),
      findEventOccurrences(payload, {
        filters: [{ archived: { not_equals: true } }],
        from: today,
        to: addDays(today, 365),
        depth: 1,
      }),
      payload.find({
        collection: 'communities',
        depth: 1,
        draft: false,
        limit: 12,
        overrideAccess: false,
        sort: 'order',
        where: { active: { equals: true } },
      }),
      payload.find({
        collection: 'projects',
        depth: 0,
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
        where: { and: [{ approved: { equals: true } }, activeDuring(now)] },
      }),
      loadScheduleData(payload, scheduleWindow(today, missaDate)),
      payload.findGlobal({ slug: 'site-settings', depth: 0, draft: false, overrideAccess: false }),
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

  const found = missa ? findCelebration(schedule, missa, missaDate) : null
  const foundCommunity = found
    ? communityByID(schedule.communities, found.mode === 'day' ? found.item.community : found.rule.community)
    : null
  const foundType = found ? (found.mode === 'day' ? found.item.celebrationType : found.rule.celebrationType || 'other') : 'mass'
  const dialog = found ? (
    <CelebrationDialog closeHref="/" titleId="detalhes-titulo">
      <CelebrationDetails
        community={foundCommunity}
        found={found}
        otherTimes={
          foundCommunity
            ? weeklySummary(weeklySchedule(schedule.rules, { from: today, type: foundType }).get(String(foundCommunity.id)))
            : null
        }
        otherTimesLabel={foundType === 'mass' ? 'Outras missas nesta igreja' : 'Outros horários nesta igreja'}
        settings={settings}
        shareUrl={`${getSiteURL()}${scheduleHref(defaultScheduleState, {
          celebration: missa,
          date: found.mode === 'day' ? found.item.date : null,
        })}`}
        titleId="detalhes-titulo"
        today={today}
      />
    </CelebrationDialog>
  ) : null

  return (
    <>
      <DialogOpenerTracker />
      <HomeSections
        communities={communities.docs}
        dialog={dialog}
        events={homeEvents(occurrences, now)}
        home={home}
        masses={homeMasses(schedule, now)}
        massSummaries={massSummaries(schedule.rules, today)}
        posts={pickHomePosts(posts.docs)}
        projects={projects.docs}
        slides={slides}
        sponsors={sponsors.docs}
        today={today}
      />
    </>
  )
}
