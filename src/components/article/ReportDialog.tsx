'use client'

import { useActionState, useEffect, useRef, useState } from 'react'

import { submitContentReport } from '@/app/(frontend)/comunicacao/[slug]/actions'
import { Icon } from '@/components/site/Icon'
import { Tooltip } from '@/components/ui/Tooltip'
import { contentReportReasons } from '@/lib/content-report-reasons'
import type { ContentReportState } from '@/lib/content-report'

import styles from './article.module.css'

const OPEN_EVENT = 'article:report'
const DIALOG_ID = 'avise-a-paroquia'

const truncate = (text: string, max = 40) =>
  text.length > max ? `${text.slice(0, max).trimEnd()}…` : text

/** "Algo errado nesta página? Avise a paróquia": opens the dialog below. */
export function ReportLink({ className }: { className?: string }) {
  return (
    <p className={className ? `${styles.reportLink} ${className}` : styles.reportLink}>
      <Icon name="flag" />
      Algo errado nesta página?{' '}
      <button
        aria-haspopup="dialog"
        aria-controls={DIALOG_ID}
        onClick={(event) =>
          document.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: event.currentTarget }))
        }
        type="button"
      >
        Avise a paróquia
      </button>
    </p>
  )
}

const initialState: ContentReportState = { status: 'idle' }

/**
 * The notice form in a native modal `<dialog>`: focus goes to the first field, Esc closes, and
 * the focus returns to the link that opened it. A bottom sheet on phones.
 */
export function ReportDialog({ postId, title }: { postId: number; title: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const openerRef = useRef<HTMLElement | null>(null)
  const [formKey, setFormKey] = useState(0)

  useEffect(() => {
    const onOpen = (event: Event) => {
      openerRef.current = (event as CustomEvent<HTMLElement>).detail ?? null
      const dialog = dialogRef.current
      if (!dialog || dialog.open) return
      dialog.showModal()
      dialog.querySelector<HTMLElement>('fieldset input:checked, fieldset input')?.focus()
    }
    document.addEventListener(OPEN_EVENT, onOpen)
    return () => document.removeEventListener(OPEN_EVENT, onOpen)
  }, [])

  const close = () => dialogRef.current?.close()

  return (
    <dialog
      aria-labelledby="report-title"
      className={styles.dialog}
      id={DIALOG_ID}
      onClick={(event) => {
        // The panel fills the dialog: a click on the dialog itself is on the backdrop.
        if (event.target === event.currentTarget) close()
      }}
      onClose={() => {
        openerRef.current?.focus()
        // A fresh form next time, also after a sent notice.
        setFormKey((key) => key + 1)
      }}
      ref={dialogRef}
    >
      <ReportForm close={close} key={formKey} postId={postId} title={title} />
    </dialog>
  )
}

function ReportForm({
  postId,
  title,
  close,
}: {
  postId: number
  title: string
  close: () => void
}) {
  const [state, action, pending] = useActionState(submitContentReport, initialState)
  const [reason, setReason] = useState<string>(contentReportReasons[0].value)
  const doneRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (state.status === 'success') doneRef.current?.focus()
  }, [state.status])

  const header = (
    <div className={styles.dialogHeader}>
      <span aria-hidden="true" className={styles.dialogIcon}>
        <Icon name="flag" />
      </span>
      <div className={styles.dialogHeading}>
        <h2 id="report-title">Avise a paróquia</h2>
        <p>Página: “{truncate(title)}”</p>
      </div>
      <Tooltip label="Fechar">
        <button aria-label="Fechar" className={styles.roundButton} onClick={close} type="button">
          <Icon name="x" />
        </button>
      </Tooltip>
    </div>
  )

  if (state.status === 'success') {
    return (
      <div className={styles.dialogPanel}>
        {header}
        <p className={styles.dialogSuccess} role="status">
          Obrigado! Seu aviso foi enviado para a secretaria.
        </p>
        <div className={styles.dialogActions}>
          <button className="button" onClick={close} ref={doneRef} type="button">
            Fechar
          </button>
        </div>
      </div>
    )
  }

  return (
    <form action={action} className={styles.dialogPanel}>
      {header}
      <input name="postId" type="hidden" value={postId} />
      <div aria-hidden="true" className={styles.honeypot}>
        <label>
          Site
          <input autoComplete="off" name="website" tabIndex={-1} type="text" />
        </label>
      </div>
      <fieldset className={styles.reasons}>
        <legend>O que você encontrou?</legend>
        {contentReportReasons.map((option) => (
          <label
            className={styles.reason}
            data-checked={reason === option.value}
            key={option.value}
          >
            <input
              checked={reason === option.value}
              name="reason"
              onChange={() => setReason(option.value)}
              type="radio"
              value={option.value}
            />
            <span>
              <span className={styles.reasonLabel}>{option.label}</span>
              {'help' in option && <span className={styles.reasonHelp}>{option.help}</span>}
            </span>
          </label>
        ))}
      </fieldset>
      <label className={styles.field}>
        Conte o que você viu
        <textarea
          maxLength={1000}
          name="details"
          placeholder="Ex.: o horário da missa de domingo mudou para 19h."
          rows={3}
        />
      </label>
      <label className={styles.field}>
        <span>
          Seu e-mail ou WhatsApp{' '}
          <span className={styles.optional}>(opcional, se quiser resposta)</span>
        </span>
        <input autoComplete="email" maxLength={120} name="contact" type="text" />
      </label>
      {state.status === 'error' && (
        <p className={styles.dialogError} role="alert">
          Não foi possível enviar agora. Tente de novo em alguns minutos.
        </p>
      )}
      <div className={styles.dialogFooter}>
        <span>Seu aviso vai para a secretaria paroquial.</span>
        <div className={styles.dialogActions}>
          <button className="button-secondary" onClick={close} type="button">
            Cancelar
          </button>
          <button className="button" disabled={pending} type="submit">
            Enviar aviso
            <Icon name="send" />
          </button>
        </div>
      </div>
    </form>
  )
}
