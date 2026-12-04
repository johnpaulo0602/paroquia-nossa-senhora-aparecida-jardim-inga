'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

import { agendaHref, parseAgendaQuery } from '@/lib/agenda'

/** The canonical /agenda URL for what a filter form holds (empty fields left out). */
const formHref = (form: HTMLFormElement) => {
  const query: Record<string, string> = {}
  for (const [key, value] of new FormData(form)) if (typeof value === 'string' && value) query[key] = value
  return agendaHref(parseAgendaQuery(query).state)
}

/**
 * Progressive enhancement for /agenda, which works without JavaScript:
 * - the desktop selects and switch navigate as soon as they change (no "Aplicar");
 * - filter forms navigate client-side to a clean URL;
 * - a sideways swipe on the week strip changes the week.
 */
export function AgendaEnhancer() {
  const router = useRouter()

  useEffect(() => {
    const root = document.documentElement
    root.dataset.agendaJs = ''

    const onChange = (event: Event) => {
      const form = event.target instanceof Element ? event.target.closest<HTMLFormElement>('form[data-autosubmit]') : null
      if (form) router.push(formHref(form), { scroll: false })
    }
    const onSubmit = (event: SubmitEvent) => {
      const form = event.target instanceof Element ? event.target.closest<HTMLFormElement>('form[data-agenda-form]') : null
      if (!form) return
      event.preventDefault()
      router.push(formHref(form), { scroll: false })
    }

    let start: { x: number; y: number; strip: HTMLElement } | null = null
    const onTouchStart = (event: TouchEvent) => {
      const strip = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-swipe-next]') : null
      const touch = event.touches[0]
      start = strip && touch ? { x: touch.clientX, y: touch.clientY, strip } : null
    }
    const onTouchEnd = (event: TouchEvent) => {
      const touch = event.changedTouches[0]
      if (!start || !touch) return
      const dx = touch.clientX - start.x
      const dy = touch.clientY - start.y
      const href = dx < 0 ? start.strip.dataset.swipeNext : start.strip.dataset.swipePrevious
      start = null
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5 && href) router.push(href, { scroll: false })
    }

    document.addEventListener('change', onChange)
    document.addEventListener('submit', onSubmit)
    document.addEventListener('touchstart', onTouchStart, { passive: true })
    document.addEventListener('touchend', onTouchEnd)
    return () => {
      delete root.dataset.agendaJs
      document.removeEventListener('change', onChange)
      document.removeEventListener('submit', onSubmit)
      document.removeEventListener('touchstart', onTouchStart)
      document.removeEventListener('touchend', onTouchEnd)
    }
  }, [router])

  return null
}
