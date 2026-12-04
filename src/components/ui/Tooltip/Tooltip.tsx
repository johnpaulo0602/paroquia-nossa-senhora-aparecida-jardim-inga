'use client'

import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'

import styles from './Tooltip.module.css'

const HOVER_DELAY_MS = 300
const VIEWPORT_GAP = 8

type TooltipProps = {
  /** Same text as the button's `aria-label`, without a final period. */
  label: string
  /** Text shown while `confirmed` is true, such as "Link copiado". Announced politely. */
  confirmLabel?: string
  confirmed?: boolean
  /** One icon-only button or link. Keep its `aria-label`: the tooltip is hidden from readers. */
  children: ReactNode
  className?: string
}

/**
 * Name of an icon-only button, shown on hover (after 300 ms, only with a mouse) and right
 * away on keyboard focus. Opens above the button, or below when there is no room. Use only
 * on icon-only buttons on desktop; never on buttons with text, phone controls or fields.
 */
export function Tooltip({
  label,
  confirmLabel,
  confirmed = false,
  children,
  className,
}: TooltipProps) {
  const wrapRef = useRef<HTMLSpanElement>(null)
  const tipRef = useRef<HTMLSpanElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const [open, setOpen] = useState(false)
  const [side, setSide] = useState<'top' | 'bottom'>('top')
  const [shift, setShift] = useState(0)

  const visible = open || (confirmed && Boolean(confirmLabel))
  const text = confirmed && confirmLabel ? confirmLabel : label

  const clearTimer = () => window.clearTimeout(timer.current)
  const close = useCallback(() => {
    window.clearTimeout(timer.current)
    setOpen(false)
  }, [])

  // Place it before it shows: above unless the viewport has no room, and inside the viewport.
  useLayoutEffect(() => {
    if (!visible) return
    const wrap = wrapRef.current
    const tip = tipRef.current
    if (!wrap || !tip) return
    const box = wrap.getBoundingClientRect()
    const height = tip.offsetHeight + 10
    setSide(box.top - height < VIEWPORT_GAP ? 'bottom' : 'top')
    const width = tip.offsetWidth
    const center = box.left + box.width / 2
    const left = center - width / 2
    const right = center + width / 2
    const maxRight = document.documentElement.clientWidth - VIEWPORT_GAP
    setShift(left < VIEWPORT_GAP ? VIEWPORT_GAP - left : right > maxRight ? maxRight - right : 0)
  }, [visible, text])

  useEffect(() => {
    if (!visible) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [visible, close])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  return (
    <span
      className={className ? `${styles.wrap} ${className}` : styles.wrap}
      onBlur={close}
      onFocus={(event) => {
        const target = event.target as HTMLElement
        if (target.matches(':focus-visible')) {
          clearTimer()
          setOpen(true)
        }
      }}
      onPointerEnter={(event) => {
        if (event.pointerType !== 'mouse') return
        if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
        clearTimer()
        timer.current = window.setTimeout(() => setOpen(true), HOVER_DELAY_MS)
      }}
      onPointerLeave={close}
      ref={wrapRef}
    >
      {children}
      <span
        aria-hidden="true"
        className={styles.tip}
        data-open={visible}
        data-side={side}
        ref={tipRef}
        style={{ '--tip-shift': `${shift}px` } as CSSProperties}
      >
        {text}
        <span className={styles.arrow} />
      </span>
      {confirmLabel && (
        <span aria-live="polite" className="sr-only">
          {confirmed ? confirmLabel : ''}
        </span>
      )}
    </span>
  )
}
