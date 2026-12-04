import { type ContentReportReason, contentReportReasons } from './content-report-reasons'

export const REPORT_DETAILS_MAX = 1000
export const REPORT_CONTACT_MAX = 120
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000
const RATE_LIMIT_MAX = 5
const MAX_TRACKED_IPS = 5000

export type ContentReportState = { status: 'idle' | 'success' | 'error' }

export type ContentReportInput = {
  postId: number
  reason: ContentReportReason
  details?: string
  contact?: string
}

const reasons = new Set<string>(contentReportReasons.map((option) => option.value))

const clean = (value: FormDataEntryValue | null, max: number, multiline = false) => {
  if (typeof value !== 'string') return undefined
  let text = value.normalize('NFC').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
  text = multiline ? text.replace(/\r\n?/g, '\n').trim() : text.replace(/\s+/g, ' ').trim()
  if (text.length > max) return null
  return text || undefined
}

/**
 * Reads the "Avise a paróquia" form. Returns `'spam'` when the hidden `website` field was
 * filled (the caller pretends it worked) and `null` when anything is invalid.
 */
export function parseContentReport(form: FormData): ContentReportInput | 'spam' | null {
  const honeypot = form.get('website')
  if (typeof honeypot === 'string' && honeypot.trim()) return 'spam'

  const postId = Number(form.get('postId'))
  if (!Number.isSafeInteger(postId) || postId <= 0) return null

  const reason = form.get('reason')
  if (typeof reason !== 'string' || !reasons.has(reason)) return null

  const details = clean(form.get('details'), REPORT_DETAILS_MAX, true)
  const contact = clean(form.get('contact'), REPORT_CONTACT_MAX)
  if (details === null || contact === null) return null

  return { postId, reason: reason as ContentReportReason, details, contact }
}

const sent = new Map<string, number[]>()

/** In-memory limit: 5 notices per IP per hour, per server instance. */
export function allowReport(ip: string, now = Date.now()): boolean {
  const since = now - RATE_LIMIT_WINDOW_MS
  if (sent.size >= MAX_TRACKED_IPS) {
    for (const [key, times] of sent) {
      if (!times.some((time) => time > since)) sent.delete(key)
    }
    if (sent.size >= MAX_TRACKED_IPS) return false
  }
  const recent = (sent.get(ip) ?? []).filter((time) => time > since)
  if (recent.length >= RATE_LIMIT_MAX) {
    sent.set(ip, recent)
    return false
  }
  recent.push(now)
  sent.set(ip, recent)
  return true
}

export const resetReportLimits = () => sent.clear()
