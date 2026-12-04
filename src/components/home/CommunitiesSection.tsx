import { Button } from '@/components/site/Button'
import { Icon } from '@/components/site/Icon'
import { MediaImage } from '@/components/site/MediaImage'
import { Section } from '@/components/site/Section'
import { SectionHeader } from '@/components/site/SectionHeader'
import { SmartLink } from '@/components/site/SmartLink'
import { TextLink } from '@/components/site/TextLink'
import type { Community, HomePage } from '@/payload-types'

import styles from './HomeSections.module.css'

/**
 * The matriz and the chapels: a 3-column grid of cards, a horizontal carousel with a peek of
 * the next card on phones (a focusable list, so it scrolls with the keyboard too).
 */
export function CommunitiesSection({
  home,
  communities,
  massSummaries,
}: {
  home: HomePage | null
  communities: Community[]
  massSummaries: Map<string, string>
}) {
  return (
    <Section aria-labelledby="home-communities" innerClassName={styles.stack} tone="blue-50">
      <SectionHeader
        action={
          <Button className={styles.desktopOnly} href="/horarios" iconStart="clock" size="sm" variant="secondary">
            Ver todos os horários
          </Button>
        }
        eyebrow="Nossas comunidades"
        intro={home?.communitiesIntro}
        title={home?.communitiesTitle || 'Uma paróquia. Muitos lugares de encontro.'}
        titleId="home-communities"
      />
      {communities.length ? (
        // A scrollable region must be reachable by keyboard (axe: scrollable-region-focusable).
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        <ul aria-label="Comunidades da paróquia" className={styles.communityList} tabIndex={0}>
          {communities.map((community) => {
            const cover = community.cover && typeof community.cover === 'object' && community.cover.url
            return (
              <li key={community.id}>
                <article className={`${styles.card} ${styles.communityCard}`}>
                  <span aria-hidden="true" className={styles.communityCover} data-empty={cover ? undefined : ''}>
                    {cover ? (
                      <MediaImage
                        alt=""
                        image={community.cover}
                        sizes="(max-width: 768px) 280px, (max-width: 1024px) 50vw, 400px"
                      />
                    ) : (
                      <Icon name="church" />
                    )}
                  </span>
                  <span className={styles.communityBody}>
                    <h3 className={styles.communityName}>
                      <SmartLink className={styles.stretched} href={`/comunidades/${community.slug}`}>
                        {community.name}
                      </SmartLink>
                    </h3>
                    {community.region && (
                      <span className={styles.metaIcon}>
                        <Icon name="map-pin" />
                        {community.region}
                      </span>
                    )}
                    <span className={`${styles.metaIcon} ${styles.metaStrong}`}>
                      <Icon name="clock" />
                      {massSummaries.get(String(community.id)) ?? 'Sem missa fixa'}
                    </span>
                    <TextLink className={styles.communityAction}>Horários e como chegar</TextLink>
                  </span>
                </article>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="notice">
          O cadastro das comunidades está em preparação. A secretaria pode orientar você sobre os locais de celebração.
        </p>
      )}
      <TextLink className={styles.phoneOnly} href="/horarios" icon="clock">
        Ver todos os horários
      </TextLink>
    </Section>
  )
}
