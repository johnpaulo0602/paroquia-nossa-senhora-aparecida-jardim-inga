import type { ReactNode } from 'react'

import { Section } from '@/components/site/Section'
import { SectionHeader } from '@/components/site/SectionHeader'
import type { HomeEvent, HomeMasses } from '@/lib/home'
import type { Community, HomePage as HomePageData, Post, Project } from '@/payload-types'

import { AgendaSection } from './AgendaSection'
import { ChurchSection } from './ChurchSection'
import { CommunitiesSection } from './CommunitiesSection'
import { HeroCarousel, type HeroSlide } from './HeroCarousel'
import { NewsSection } from './NewsSection'
import { PathsSection } from './PathsSection'
import { ProjectsSection } from './ProjectsSection'
import { SponsorsMarquee, type SponsorLogo } from './SponsorsMarquee'
import { TodaySection } from './TodaySection'
import styles from './HomeSections.module.css'

type HomeSectionsProps = {
  home: HomePageData | null
  slides: HeroSlide[]
  masses: HomeMasses | null
  posts: { featured: Post | null; list: Post[] }
  events: HomeEvent[]
  communities: Community[]
  massSummaries: Map<string, string>
  projects: Project[]
  sponsors: SponsorLogo[]
  today: string
  /** The mass details dialog, when the URL asks for one (`?missa=`). */
  dialog?: ReactNode
}

/**
 * The home page, top to bottom. Backgrounds alternate white → light blue → white → white →
 * navy → white → light blue → white, then the navy-950 footer. Titles and intros come from the
 * "Página inicial" global; each section can be switched off there.
 */
export function HomeSections({
  home,
  slides,
  masses,
  posts,
  events,
  communities,
  massSummaries,
  projects,
  sponsors,
  today,
  dialog,
}: HomeSectionsProps) {
  const matrix = communities.find((community) => community.type === 'matrix')
  const directionsHref = matrix ? `/comunidades/${matrix.slug}` : '/comunidades'

  return (
    <div className={styles.home}>
      <div className={`container ${styles.hero}`}>
        <HeroCarousel autoPlay slides={slides} />
      </div>

      <TodaySection dialog={dialog} home={home} masses={masses} today={today} />

      {home?.showCommunication !== false && <NewsSection home={home} {...posts} />}

      {home?.showAgenda !== false && <AgendaSection events={events} today={today} />}

      <ChurchSection directionsHref={directionsHref} home={home} />

      {home?.showSacraments !== false && <PathsSection home={home} />}

      {home?.showCommunities !== false && (
        <CommunitiesSection communities={communities} home={home} massSummaries={massSummaries} />
      )}

      {home?.showProjects !== false && <ProjectsSection home={home} projects={projects} />}

      {home?.showSponsors !== false && sponsors.length > 0 && (
        <Section aria-labelledby="home-sponsors" innerClassName={styles.stack} spacing="flushTop">
          <SectionHeader
            eyebrow="Apoio à comunidade"
            intro={home?.sponsorsIntro || 'Parceiros que apoiam iniciativas da nossa comunidade.'}
            title={home?.sponsorsTitle || 'Nossos patrocinadores'}
            titleId="home-sponsors"
          />
          <SponsorsMarquee sponsors={sponsors} />
        </Section>
      )}
    </div>
  )
}
