import Link from 'next/link'
import type { ReactNode } from 'react'

import { celebrationName } from '@/components/schedule/labels'
import { Icon, resolveIcon, type IconName } from '@/components/site/Icon'
import { IconTile } from '@/components/site/IconTile'
import { Section } from '@/components/site/Section'
import { SmartLink } from '@/components/site/SmartLink'
import { TextLink } from '@/components/site/TextLink'
import { celebrationCommunity, shortCommunityName, type HomeMasses } from '@/lib/home'
import { formatTime, type DayCelebration } from '@/lib/schedule'
import type { HomePage } from '@/payload-types'

import { relativeWeekday, weekdayAndDay } from './format'
import styles from './HomeSections.module.css'

type Shortcut = { id?: string | null; title?: string | null; description?: string | null; url?: string | null; icon?: string | null }

/** Used while the CMS list is empty, in this order. */
export const defaultShortcuts: (Shortcut & { icon: IconName })[] = [
  { title: 'Agenda', description: 'Encontros e festas', url: '/agenda', icon: 'calendar-days' },
  { title: 'Catequese e crisma', description: 'Inscrições e turmas', url: '/vida/catequese', icon: 'book-open' },
  { title: 'Secretaria', description: 'Atendimento e documentos', url: '/secretaria', icon: 'phone' },
  { title: 'Como chegar', description: 'Matriz e capelas', url: '/comunidades', icon: 'map-pin' },
]

/** `/?missa=<id>&data=<date>`: the home opens the same details dialog as /horarios. */
const massHref = (item: DayCelebration) =>
  `/?missa=${encodeURIComponent(item.id)}&data=${item.date}`

function MassRow({ item }: { item: DayCelebration }) {
  const community = celebrationCommunity(item)
  const detail = [item.feastName || celebrationName(item), community?.region].filter(Boolean).join(' · ')
  return (
    <li>
      <Link
        aria-haspopup="dialog"
        className={styles.massRow}
        data-opener={`${item.id}-${item.date}`}
        href={massHref(item)}
        scroll={false}
      >
        <time className={styles.massTime} dateTime={`${item.date}T${item.time}:00-03:00`}>
          {formatTime(item.time)}
        </time>
        <span className="sr-only">. </span>
        <span className={styles.massCopy}>
          <span className={styles.massPlace}>{community?.name || 'Comunidade'}</span>
          <span className={styles.massDetail}>
            {detail}
            {item.status === 'changed' && ' · horário especial'}
          </span>
        </span>
        <span className="sr-only">. Ver detalhes e como chegar</span>
        <Icon className={styles.massChevron} name="chevron-right" />
      </Link>
    </li>
  )
}

function MassCard({ masses, today }: { masses: HomeMasses | null; today: string }) {
  const title = masses
    ? `${masses.isToday ? 'Missas de hoje' : 'Próxima missa'} · ${weekdayAndDay(masses.date)}`
    : 'Missas e horários'
  const following = masses?.following
  const followingPlace = following ? shortCommunityName(celebrationCommunity(following)) : null

  return (
    <div className={styles.massCard}>
      <h3 className={styles.massTitle}>
        <Icon name="clock" />
        {title}
      </h3>
      {masses ? (
        <ul className={styles.massList}>
          {masses.items.map((item) => (
            <MassRow item={item} key={`${item.id}-${item.date}`} />
          ))}
        </ul>
      ) : (
        <p className={styles.massEmpty}>Os horários da semana estão na página de missas.</p>
      )}
      <div className={styles.massFooter}>
        {masses && masses.more > 0 && (
          <SmartLink className={styles.massMore} href="/horarios">
            +{masses.more} {masses.isToday ? 'hoje' : 'neste dia'}
          </SmartLink>
        )}
        {following && (
          <span className={styles.massFollowing}>
            {relativeWeekday(following.date, today)}:{' '}
            <strong>
              {formatTime(following.time)}
              {followingPlace ? ` · ${followingPlace}` : ''}
            </strong>
          </span>
        )}
        <TextLink className={styles.massAll} href="/horarios" onDark>
          Todos os horários
        </TextLink>
      </div>
    </div>
  )
}

export function TodaySection({
  home,
  masses,
  today,
  dialog,
}: {
  home: HomePage | null
  masses: HomeMasses | null
  today: string
  dialog?: ReactNode
}) {
  const shortcuts: Shortcut[] = (home?.serviceLinks?.length ? home.serviceLinks : defaultShortcuts).slice(0, 4)

  return (
    <Section aria-labelledby="home-today" spacing="compact" tone="blue-50">
      <h2 className="sr-only" id="home-today">
        Hoje na paróquia
      </h2>
      {dialog}
      <div className={styles.todayGrid}>
        <MassCard masses={masses} today={today} />
        <nav aria-label="Atalhos" className={styles.shortcuts}>
          <ul>
            {shortcuts.map(
              (shortcut, index) =>
                shortcut.url && (
                  <li key={shortcut.id || `${shortcut.title}-${index}`}>
                    <SmartLink className={styles.shortcut} href={shortcut.url}>
                      <IconTile
                        name={resolveIcon(shortcut.icon, defaultShortcuts[index]?.icon ?? 'church')}
                        tone="solid"
                      />
                      <span className={styles.shortcutCopy}>
                        <span className={styles.shortcutTitle}>{shortcut.title || 'Saiba mais'}</span>
                        {shortcut.description && (
                          <span className={styles.shortcutText}>{shortcut.description}</span>
                        )}
                      </span>
                      <Icon className={styles.shortcutArrow} name="arrow-right" />
                    </SmartLink>
                  </li>
                ),
            )}
          </ul>
        </nav>
      </div>
    </Section>
  )
}
