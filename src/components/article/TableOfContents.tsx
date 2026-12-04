'use client'

import { type MouseEvent, useRef } from 'react'

import { Icon } from '@/components/site/Icon'

import { type TocItem, useReading } from './ReadingProvider'
import styles from './article.module.css'

export const TOC_DETAILS_ID = 'nesta-pagina'

/** Scrolls to a section and moves the focus there, so keyboard and reader users follow. */
export function goToSection(id: string) {
  const target = document.getElementById(id)
  if (!target) return
  target.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    block: 'start',
  })
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
  target.focus({ preventScroll: true })
  history.replaceState(null, '', `#${id}`)
}

function TocList({
  items,
  onPick,
}: {
  items: TocItem[]
  onPick?: (event: MouseEvent, id: string) => void
}) {
  const { activeId } = useReading()
  return (
    <ol className={styles.tocList}>
      {items.map((item) => (
        <li key={item.id}>
          <a
            aria-current={activeId === item.id ? 'location' : undefined}
            className={styles.tocLink}
            data-level={item.level}
            href={`#${item.id}`}
            onClick={onPick ? (event) => onPick(event, item.id) : undefined}
          >
            {item.level === 3 && <Icon name="corner-down-right" />}
            <span>{item.text}</span>
          </a>
        </li>
      ))}
    </ol>
  )
}

/** Desktop: the card at the top of the side column, with what is left to read. */
export function TocCard() {
  const { items, progress, readingTime } = useReading()
  const left = Math.max(0, Math.ceil((1 - progress) * readingTime))
  return (
    <nav aria-labelledby="toc-card-title" className={styles.tocCard}>
      <span className={styles.tocTitle} id="toc-card-title">
        <Icon name="list" />
        Nesta página
      </span>
      <TocList items={items} />
      <div className={styles.tocProgress}>
        <span aria-hidden="true" className={styles.tocTrack}>
          <span style={{ transform: `scaleX(${progress})` }} />
        </span>
        faltam {left} min
      </div>
    </nav>
  )
}

/** Up to 1024px: a collapsible list right under the cover. A pick closes it and scrolls. */
export function TocDetails() {
  const { items } = useReading()
  const ref = useRef<HTMLDetailsElement>(null)
  return (
    <details className={styles.tocDetails} id={TOC_DETAILS_ID} open ref={ref}>
      <summary>
        <span className={styles.tocSummaryTitle}>
          <Icon name="list" />
          Nesta página
        </span>
        <span className={styles.tocCount}>
          {items.length} {items.length === 1 ? 'seção' : 'seções'}
          <Icon name="chevron-down" />
        </span>
      </summary>
      <nav aria-label="Nesta página">
        <TocList
          items={items}
          onPick={(event, id) => {
            event.preventDefault()
            if (ref.current) ref.current.open = false
            // Wait for the list to collapse, so the jump lands where the layout settled.
            window.requestAnimationFrame(() => goToSection(id))
          }}
        />
      </nav>
    </details>
  )
}

/** Phone bar: opens the list under the cover and brings it into view. */
export function openTocDetails() {
  const details = document.getElementById(TOC_DETAILS_ID) as HTMLDetailsElement | null
  if (!details) return
  details.open = true
  details.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    block: 'start',
  })
  details.querySelector('summary')?.focus({ preventScroll: true })
}
