'use client'

import { createContext, type ReactNode, useContext, useEffect, useState } from 'react'

export type TocItem = { id: string; text: string; level: 2 | 3 }

type ReadingState = {
  /** Share of the article read, 0 to 1. */
  progress: number
  /** Id of the last section whose heading went past the top of the screen. */
  activeId: string | null
  items: TocItem[]
  readingTime: number
}

const ReadingContext = createContext<ReadingState>({
  progress: 0,
  activeId: null,
  items: [],
  readingTime: 1,
})

export const useReading = () => useContext(ReadingContext)

export const ARTICLE_ID = 'artigo'

const headerHeight = () =>
  Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 0

/**
 * Tracks how far the reader is in the article (scroll of `#artigo`) and which section is on
 * screen, for the progress bars, the "Nesta página" list and the phone reading bar.
 */
export function ReadingProvider({
  items,
  readingTime,
  children,
}: {
  items: TocItem[]
  readingTime: number
  children: ReactNode
}) {
  const [progress, setProgress] = useState(0)
  const [activeId, setActiveId] = useState<string | null>(null)

  useEffect(() => {
    const article = document.getElementById(ARTICLE_ID)
    if (!article) return
    let frame = 0
    const measure = () => {
      frame = 0
      const top = headerHeight()
      const box = article.getBoundingClientRect()
      const visibleHeight = window.innerHeight - top
      const total = box.height - visibleHeight
      const read = top - box.top
      setProgress(total <= 0 ? (read > 0 ? 1 : 0) : Math.min(1, Math.max(0, read / total)))
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => {
    const targets = items
      .map((item) => document.getElementById(item.id))
      .filter((element): element is HTMLElement => Boolean(element))
    if (!targets.length) return

    // The active section is the last one whose top went above the line under the sticky
    // header. One observer watches a 1px band on that line; the other catches long jumps
    // (a click in the list, End key) that skip the band.
    const line = Math.round(headerHeight() + 24)
    const update = () => {
      const last = [...targets]
        .reverse()
        .find((target) => target.getBoundingClientRect().top < line + 1)
      setActiveId(last?.id ?? null)
    }
    const band = new IntersectionObserver(update, {
      rootMargin: `-${line}px 0px -${Math.max(0, window.innerHeight - line - 1)}px 0px`,
    })
    const viewport = new IntersectionObserver(update)
    targets.forEach((target) => {
      band.observe(target)
      viewport.observe(target)
    })
    update()
    return () => {
      band.disconnect()
      viewport.disconnect()
    }
  }, [items])

  return (
    <ReadingContext.Provider value={{ progress, activeId, items, readingTime }}>
      {children}
    </ReadingContext.Provider>
  )
}

/** Thin gold bar under the header with how much of the article was read. */
export function ReadingProgress() {
  const { progress } = useReading()
  const percent = Math.round(progress * 100)
  return (
    <div
      aria-label="Progresso da leitura"
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={percent}
      className="article-progress"
      role="progressbar"
    >
      <span style={{ transform: `scaleX(${progress})` }} />
    </div>
  )
}
