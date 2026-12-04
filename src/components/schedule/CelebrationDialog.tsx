'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react'

import { Icon } from '@/components/site/Icon'
import { Tooltip } from '@/components/ui/Tooltip'

import styles from './schedule.module.css'

const noop = () => () => {}
/** False on the server and while hydrating, true afterwards (and on client navigations). */
const useEnhanced = () => useSyncExternalStore(noop, () => true, () => false)

let lastOpener: string | null = null

/**
 * Remembers which card or time opened the dialog (`data-opener`), so closing it can give the
 * focus back to that element even though the page re-rendered in between.
 */
export function DialogOpenerTracker() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const opener = event.target instanceof Element ? event.target.closest('[data-opener]') : null
      if (opener) lastOpener = opener.getAttribute('data-opener')
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [])
  return null
}

/**
 * The celebration details. With JavaScript, a modal `<dialog>` (centered on desktop, a sheet
 * from the bottom on phones) that closes with Esc, the "Fechar" button or a click outside, keeps
 * the focus inside and returns it to the element that opened it. Without JavaScript (and in the
 * HTML a shared `?missa=` link first loads), the same content is a block at the top of the page.
 */
export function CelebrationDialog({
  titleId,
  closeHref,
  children,
}: {
  titleId: string
  closeHref: string
  children: ReactNode
}) {
  const enhanced = useEnhanced()
  const router = useRouter()
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (enhanced && dialog && !dialog.open) dialog.showModal()
  }, [enhanced])

  const onClose = () => {
    const opener = lastOpener ? document.querySelector<HTMLElement>(`[data-opener="${CSS.escape(lastOpener)}"]`) : null
    lastOpener = null
    ;(opener ?? document.getElementById('main-content'))?.focus({ preventScroll: true })
    router.replace(closeHref, { scroll: false })
  }

  if (!enhanced) {
    return (
      <section aria-labelledby={titleId} className={styles.detailsInline}>
        <Link className={styles.dialogClose} href={closeHref} scroll={false}>
          <Icon name="close" />
          <span className="sr-only">Fechar</span>
        </Link>
        {children}
      </section>
    )
  }

  return (
    <dialog
      aria-labelledby={titleId}
      className={styles.dialog}
      onClick={(event) => {
        // The panel fills the dialog; a click on the dialog itself is on the backdrop.
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}
      onClose={onClose}
      ref={ref}
    >
      <div className={styles.dialogPanel}>
        <span aria-hidden="true" className={styles.dialogHandle} />
        <Tooltip className={styles.dialogCloseWrap} label="Fechar">
          <button aria-label="Fechar" className={styles.dialogClose} onClick={() => ref.current?.close()} type="button">
            <Icon name="close" />
          </button>
        </Tooltip>
        {children}
      </div>
    </dialog>
  )
}
