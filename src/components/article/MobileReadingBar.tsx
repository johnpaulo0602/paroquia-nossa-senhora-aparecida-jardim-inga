'use client'

import { useEffect, useState } from 'react'

import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon'
import { Icon } from '@/components/site/Icon'

import { useReading } from './ReadingProvider'
import { useShareActions } from './Share'
import type { ShareData } from './share'
import { openTocDetails } from './TableOfContents'
import styles from './article.module.css'

export const BAR_START_ID = 'artigo-inicio-leitura'
export const RELATED_ID = 'leia-tambem'

/**
 * Phones (≤768px): a bar fixed at the bottom with the current section and how much was read,
 * plus WhatsApp and "Mais opções". It shows once the reader is past the cover and hides when
 * "Leia também" comes into view.
 */
export function MobileReadingBar({ data, hasToc }: { data: ShareData; hasToc: boolean }) {
  const { items, activeId, progress } = useReading()
  const share = useShareActions(data)
  const [pastCover, setPastCover] = useState(false)
  const [atRelated, setAtRelated] = useState(false)

  useEffect(() => {
    const start = document.getElementById(BAR_START_ID)
    const related = document.getElementById(RELATED_ID)
    const observers: IntersectionObserver[] = []
    if (start) {
      const observer = new IntersectionObserver(([entry]) => {
        setPastCover(!entry.isIntersecting && entry.boundingClientRect.top < 0)
      })
      observer.observe(start)
      observers.push(observer)
    }
    if (related) {
      const observer = new IntersectionObserver(([entry]) => {
        setAtRelated(entry.isIntersecting || entry.boundingClientRect.top < 0)
      })
      observer.observe(related)
      observers.push(observer)
    }
    return () => observers.forEach((observer) => observer.disconnect())
  }, [])

  const visible = pastCover && !atRelated
  const current = items.find((item) => item.id === activeId) ?? items[0]
  const percent = Math.round(progress * 100)

  return (
    <div
      aria-hidden={!visible}
      className={styles.mobileBar}
      data-visible={visible}
      inert={!visible}
    >
      {hasToc && current ? (
        <button className={styles.mobileBarToc} onClick={openTocDetails} type="button">
          <Icon name="list" />
          <span className={styles.mobileBarTitle}>{current.text}</span>
          <span className={styles.mobileBarPercent}>{percent}%</span>
          <span className="sr-only">lido. Abrir a lista Nesta página</span>
        </button>
      ) : (
        <span className={styles.mobileBarTocStatic}>
          <span className={styles.mobileBarPercent}>{percent}% lido</span>
        </span>
      )}
      <button
        aria-label="Compartilhar no WhatsApp"
        className={`${styles.roundButton} ${styles.roundButtonSolid}`}
        onClick={share.whatsapp}
        type="button"
      >
        <WhatsAppIcon />
      </button>
      <button
        aria-label="Mais opções"
        className={styles.roundButton}
        onClick={share.more}
        type="button"
      >
        <Icon name="share-2" />
      </button>
    </div>
  )
}
