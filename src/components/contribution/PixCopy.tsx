'use client'

import { useEffect, useRef, useState } from 'react'

import { Icon } from '@/components/site/Icon'

import styles from './contribution.module.css'

/** How long the button stays in its "copied" state. */
export const PIX_COPIED_MS = 2600

type State = 'idle' | 'copied' | 'manual'

type PixCopyProps = {
  pixKey: string
  keyTypeLabel: string
}

/** The key, the copy button and the status line read by screen readers. */
export function PixCopy({ pixKey, keyTypeLabel }: PixCopyProps) {
  const [state, setState] = useState<State>('idle')
  // Bumps on every copy, so the check and the thanks replay their animation.
  const [round, setRound] = useState(0)
  const keyRef = useRef<HTMLSpanElement>(null)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const selectKey = () => {
    const node = keyRef.current
    const selection = window.getSelection()
    if (!node || !selection) return
    const range = document.createRange()
    range.selectNodeContents(node)
    selection.removeAllRanges()
    selection.addRange(range)
  }

  const copy = async () => {
    window.clearTimeout(timer.current)
    try {
      if (!navigator.clipboard) throw new Error('clipboard unavailable')
      await navigator.clipboard.writeText(pixKey)
      setState('copied')
      setRound((value) => value + 1)
      timer.current = window.setTimeout(() => setState('idle'), PIX_COPIED_MS)
    } catch {
      selectKey()
      setState('manual')
    }
  }

  const copied = state === 'copied'

  return (
    <>
      <div className={styles.keyBlock}>
        <span className={styles.keyLabel}>Chave PIX ({keyTypeLabel})</span>
        <span className={styles.keyValue} ref={keyRef}>
          {pixKey}
        </span>
      </div>
      <div className={styles.copyRow}>
        <button
          className={styles.copyButton}
          data-copied={copied}
          onClick={copy}
          type="button"
        >
          {copied ? (
            <Icon className={styles.checkIcon} key={round} name="check" />
          ) : (
            <Icon name="copy" />
          )}
          {copied ? 'Chave copiada' : 'Copiar chave PIX'}
        </button>
        <p className={styles.copyStatus} role="status">
          {copied && (
            <span className={styles.thanks} key={round}>
              Obrigado pela sua partilha. Cole a chave no app do banco.
            </span>
          )}
          {state === 'manual' && <span>Selecione a chave e copie</span>}
        </p>
      </div>
      {/* Visual echo of the status above on phones; the status line is what gets announced. */}
      <div aria-hidden="true" className={styles.toast} data-visible={copied}>
        Chave copiada
      </div>
    </>
  )
}
