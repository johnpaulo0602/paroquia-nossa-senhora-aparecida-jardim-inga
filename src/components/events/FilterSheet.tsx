'use client'

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react'

import { Icon } from '@/components/site/Icon'

import styles from './agenda.module.css'

const subscribe = () => () => {}

/**
 * Mobile filters as a sheet that rises from the bottom (a modal <dialog>: focus stays inside,
 * Esc closes it). Closes with the close button, a tap outside, a link inside or submitting.
 * Before JavaScript runs (or without it) the same form sits in the page flow, where the
 * "Filtros" link (#agenda-filtros) points.
 */
export function FilterSheet({ children }: { children: ReactNode }) {
  const enhanced = useSyncExternalStore(subscribe, () => true, () => false)
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!enhanced) return
    const open = (event: MouseEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest('[data-open-filters]')) return
      event.preventDefault()
      dialog.current?.showModal()
    }
    document.addEventListener('click', open)
    return () => document.removeEventListener('click', open)
  }, [enhanced])

  if (!enhanced) {
    return (
      <section aria-labelledby="agenda-filtros-titulo" className={styles.sheetFallback} id="agenda-filtros">
        <h2 className={styles.sheetTitle} id="agenda-filtros-titulo">
          Filtros
        </h2>
        {children}
      </section>
    )
  }

  const close = () => dialog.current?.close()

  return (
    <dialog
      aria-labelledby="agenda-filtros-titulo"
      className={styles.sheet}
      id="agenda-filtros"
      onChange={(event) => {
        // The count on the button described the filters as they were.
        const submit = event.currentTarget.querySelector('[data-sheet-submit]')
        if (submit) submit.textContent = 'Ver eventos'
      }}
      onClick={(event) => {
        const target = event.target as Element
        if (target === event.currentTarget || target.closest('a')) close()
      }}
      onSubmit={close}
      ref={dialog}
    >
      <div className={styles.sheetPanel}>
        <div className={styles.sheetHeader}>
          <span aria-hidden="true" className={styles.sheetHandle} />
          <h2 className={styles.sheetTitle} id="agenda-filtros-titulo">
            Filtros
          </h2>
          <button aria-label="Fechar filtros" className={styles.roundButton} onClick={close} type="button">
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
