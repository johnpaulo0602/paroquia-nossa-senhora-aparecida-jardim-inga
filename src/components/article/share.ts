'use client'

export type ShareData = { title: string; summary: string; url: string }

export const whatsappHref = ({ title, url }: ShareData) =>
  `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`

/** Copies text, falling back to a hidden textarea where the Clipboard API is missing. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Permission refused or insecure context: try the fallback below.
  }
  const field = document.createElement('textarea')
  field.value = text
  field.setAttribute('readonly', '')
  field.style.position = 'fixed'
  field.style.opacity = '0'
  document.body.appendChild(field)
  field.select()
  let copied = false
  try {
    copied = document.execCommand('copy')
  } catch {
    copied = false
  }
  field.remove()
  return copied
}

/** The phone's share sheet. Returns false when the browser has none. */
export async function nativeShare({ title, summary, url }: ShareData): Promise<boolean> {
  if (typeof navigator.share !== 'function') return false
  try {
    await navigator.share({ title, text: summary, url })
  } catch {
    // The reader closed the sheet: nothing else to do.
  }
  return true
}

export const isPhoneWidth = () => window.matchMedia('(max-width: 768px)').matches

export const COPIED_MS = 2000
