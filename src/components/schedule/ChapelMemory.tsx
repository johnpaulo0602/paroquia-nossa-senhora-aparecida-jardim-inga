'use client'

import { useEffect } from 'react'

const KEY = 'horarios:capela'

/**
 * Remembers the last chapel opened in "Por capela" (localStorage) and opens it again on the
 * next visit, unless the link already chose one (`?capela=`).
 */
export function ChapelMemory({ chosen }: { chosen: string | null }) {
  useEffect(() => {
    const list = document.querySelector('[data-chapel-list]')
    if (!list) return

    if (!chosen) {
      try {
        const saved = window.localStorage.getItem(KEY)
        const target = saved ? list.querySelector<HTMLDetailsElement>(`details[data-chapel="${CSS.escape(saved)}"]`) : null
        if (target) target.open = true
      } catch {
        // Storage blocked (private mode, policies): the list just starts closed.
      }
    }

    // `toggle` doesn't bubble: listen in the capture phase.
    const onToggle = (event: Event) => {
      const details = event.target
      if (!(details instanceof HTMLDetailsElement) || !details.open || !details.dataset.chapel) return
      try {
        window.localStorage.setItem(KEY, details.dataset.chapel)
      } catch {
        // Ignore: remembering is a convenience.
      }
    }
    list.addEventListener('toggle', onToggle, true)
    return () => list.removeEventListener('toggle', onToggle, true)
  }, [chosen])

  return null
}
