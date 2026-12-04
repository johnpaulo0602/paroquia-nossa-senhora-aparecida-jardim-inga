'use client'

import { Icon } from '@/components/site/Icon'

import styles from './schedule.module.css'

/** "Imprimir": opens the browser's print dialog (the print CSS keeps only the week). */
export function PrintButton() {
  return (
    <button className={styles.printButton} onClick={() => window.print()} type="button">
      <Icon name="printer" />
      Imprimir
    </button>
  )
}
