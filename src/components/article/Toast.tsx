'use client'

import { useSyncExternalStore } from 'react'

import { COPIED_MS } from './share'
import styles from './article.module.css'

let message = ''
let hideTimer: number | undefined
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

/** Shows a short message at the bottom of the screen (phones) for two seconds. */
export function showToast(text: string) {
  message = text
  window.clearTimeout(hideTimer)
  hideTimer = window.setTimeout(() => {
    message = ''
    notify()
  }, COPIED_MS)
  notify()
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function Toast() {
  const current = useSyncExternalStore(
    subscribe,
    () => message,
    () => '',
  )
  return (
    <div className={styles.toast} data-visible={Boolean(current)} role="status">
      {current}
    </div>
  )
}
