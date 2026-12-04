'use client'

import { useEffect, useRef, useState } from 'react'

import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon'
import { Icon } from '@/components/site/Icon'
import { Tooltip } from '@/components/ui/Tooltip'

import {
  COPIED_MS,
  copyText,
  isPhoneWidth,
  nativeShare,
  type ShareData,
  whatsappHref,
} from './share'
import { showToast } from './Toast'
import styles from './article.module.css'

/** Copy state for two seconds; on phones the confirmation is a toast instead. */
function useCopyLink(url: string) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const copy = async () => {
    const ok = await copyText(url)
    if (!ok) return
    if (isPhoneWidth()) {
      showToast('Link copiado')
      return
    }
    setCopied(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), COPIED_MS)
  }
  return { copied, copy }
}

const openWhatsApp = (data: ShareData) => {
  window.open(whatsappHref(data), '_blank', 'noopener')
}

/** "Mais opções": the system share sheet, or copying the link where there is none. */
const shareMore = async (data: ShareData, copy: () => Promise<void>) => {
  if (!(await nativeShare(data))) await copy()
}

/** Desktop side column: four round icon buttons with tooltips. */
export function ShareRail({ data }: { data: ShareData }) {
  const { copied, copy } = useCopyLink(data.url)
  return (
    <div className={styles.railShare}>
      <span className={styles.label} id="share-rail-title">
        Compartilhar
      </span>
      <div aria-labelledby="share-rail-title" className={styles.railButtons} role="group">
        <Tooltip label="Compartilhar no WhatsApp">
          <button
            aria-label="Compartilhar no WhatsApp"
            className={styles.roundButton}
            onClick={() => openWhatsApp(data)}
            type="button"
          >
            <WhatsAppIcon />
          </button>
        </Tooltip>
        <Tooltip confirmLabel="Link copiado" confirmed={copied} label="Copiar link">
          <button
            aria-label="Copiar link"
            className={styles.roundButton}
            onClick={copy}
            type="button"
          >
            <Icon name={copied ? 'check' : 'copy'} />
          </button>
        </Tooltip>
        <Tooltip label="Mais opções">
          <button
            aria-label="Mais opções"
            className={styles.roundButton}
            onClick={() => shareMore(data, copy)}
            type="button"
          >
            <Icon name="share-2" />
          </button>
        </Tooltip>
        <Tooltip label="Imprimir">
          <button
            aria-label="Imprimir"
            className={styles.roundButton}
            onClick={() => window.print()}
            type="button"
          >
            <Icon name="printer" />
          </button>
        </Tooltip>
      </div>
    </div>
  )
}

/**
 * "Gostou? Compartilhe." at the end of the article. Desktop: buttons with text. Phones: the
 * text stays for screen readers and the buttons become 44px icons, without tooltips.
 */
export function ShareCard({ data }: { data: ShareData }) {
  const { copied, copy } = useCopyLink(data.url)
  return (
    <div className={styles.shareCard}>
      <p className={styles.shareCardTitle}>Gostou? Compartilhe.</p>
      <div className={styles.shareCardButtons}>
        <button
          className={`${styles.pillButton} ${styles.pillWhatsApp}`}
          onClick={() => openWhatsApp(data)}
          type="button"
        >
          <WhatsAppIcon />
          <span className={styles.pillText}>WhatsApp</span>
        </button>
        <button className={styles.pillButton} onClick={copy} type="button">
          <Icon name={copied ? 'check' : 'copy'} />
          <span aria-live="polite" className={styles.pillText}>
            {copied ? 'Link copiado' : 'Copiar link'}
          </span>
        </button>
        <button className={styles.pillButton} onClick={() => shareMore(data, copy)} type="button">
          <Icon name="share-2" />
          <span className={styles.pillText}>Mais opções</span>
        </button>
      </div>
    </div>
  )
}

/** Phone bar buttons share the same actions, icon-only and without tooltips. */
export function useShareActions(data: ShareData) {
  const { copy } = useCopyLink(data.url)
  return {
    whatsapp: () => openWhatsApp(data),
    more: () => shareMore(data, copy),
  }
}
