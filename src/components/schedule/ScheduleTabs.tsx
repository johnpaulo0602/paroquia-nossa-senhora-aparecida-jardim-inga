import Link from 'next/link'

import { scheduleHref, scheduleTabs, tabLabels, type ScheduleState } from '@/lib/schedule-url'

import styles from './schedule.module.css'

/** Missas · Confissões · Adoração (`?tipo=`). Segmented on desktop, chips on phones. */
export function ScheduleTabs({
  state,
  variant,
  className,
}: {
  state: ScheduleState
  variant: 'segmented' | 'chips'
  className?: string
}) {
  return (
    <nav
      aria-label="Tipo de celebração"
      className={`${variant === 'segmented' ? styles.segmented : styles.tabChips} ${className ?? ''}`}
    >
      <ul>
        {scheduleTabs.map((tab) => (
          <li key={tab}>
            <Link
              aria-current={state.tab === tab ? 'page' : undefined}
              href={scheduleHref(state, { tab, celebration: null, date: null })}
              scroll={false}
            >
              {tabLabels[tab]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** Phones: "Por dia" or "Por capela" (`?ver=`). */
export function ViewSwitch({ state, className }: { state: ScheduleState; className?: string }) {
  return (
    <nav aria-label="Ver horários" className={`${styles.segmented} ${styles.viewSwitch} ${className ?? ''}`}>
      <ul>
        <li>
          <Link aria-current={state.view === 'dia' ? 'page' : undefined} href={scheduleHref(state, { view: 'dia', celebration: null, date: null })} scroll={false}>
            Por dia
          </Link>
        </li>
        <li>
          <Link
            aria-current={state.view === 'capela' ? 'page' : undefined}
            href={scheduleHref(state, { view: 'capela', celebration: null, date: null })}
            scroll={false}
          >
            Por capela
          </Link>
        </li>
      </ul>
    </nav>
  )
}
