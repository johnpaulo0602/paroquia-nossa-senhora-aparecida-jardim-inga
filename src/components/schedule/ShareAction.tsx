'use client'

import { useState, useSyncExternalStore } from 'react'

import { Icon } from '@/components/site/Icon'

import styles from './schedule.module.css'

const noop = () => () => {}

/**
 * "Compartilhar": the phone's share sheet when there is one (navigator.share), otherwise a
 * WhatsApp link and "Copiar link". Without JavaScript the WhatsApp link and the address show.
 */
export function ShareAction({ url, title, text }: { url: string; title: string; text: string }) {
  const nativeShare = useSyncExternalStore(
    noop,
    () => typeof navigator !== 'undefined' && typeof navigator.share === 'function',
    () => false,
  )
  const hydrated = useSyncExternalStore(noop, () => true, () => false)
  const [copied, setCopied] = useState(false)
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <details className={styles.actionDetails}>
      <summary
        className={styles.action}
        onClick={
          nativeShare
            ? (event) => {
                event.preventDefault()
                navigator.share({ title, text, url }).catch(() => {})
              }
            : undefined
        }
      >
        <Icon name="share-2" />
        <span className={styles.actionText}>
          <strong>Compartilhar</strong>
          <span>{nativeShare ? 'Enviar para alguém' : 'WhatsApp ou copiar link'}</span>
        </span>
      </summary>
      <div className={styles.actionMenu}>
        <a href={whatsapp} rel="noopener noreferrer" target="_blank">
          <Icon name="message-circle" />
          Enviar pelo WhatsApp
        </a>
        {hydrated ? (
          <button onClick={copy} type="button">
            <Icon name={copied ? 'check' : 'copy'} />
            <span aria-live="polite">{copied ? 'Link copiado' : 'Copiar link'}</span>
          </button>
        ) : (
          <input aria-label="Link desta celebração" readOnly value={url} />
        )}
      </div>
    </details>
  )
}
