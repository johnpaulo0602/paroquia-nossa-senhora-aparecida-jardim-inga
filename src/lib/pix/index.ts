import QRCode from 'qrcode'

import type { SiteSetting } from '@/payload-types'

import { buildPixPayload, type PixKeyType } from './brcode'
import { formatCNPJ, pixKeyError, pixKeyTypeLabels } from './validate'

export type PixData = {
  key: string
  keyTypeLabel: string
  beneficiaryName: string
  cnpj: string
  payload: string
  qrSvg: string
}

/**
 * The PIX block of the donation card, or null when the CMS data is incomplete or invalid.
 * The QR is always generated here from the payload, never from an uploaded image.
 */
export async function getPixData(settings: SiteSetting): Promise<PixData | null> {
  const pix = settings.pix
  const key = pix?.key?.trim()
  const keyType = pix?.keyType as PixKeyType | null | undefined
  const beneficiaryName = pix?.beneficiaryName?.trim()
  const cnpj = pix?.cnpj?.trim()
  const city = pix?.city?.trim()

  if (!key || !keyType || !beneficiaryName || !cnpj || !city) return null
  if (pixKeyError(key, keyType)) return null

  const payload = buildPixPayload({ key, keyType, beneficiaryName, city })
  const qrSvg = await QRCode.toString(payload, {
    type: 'svg',
    errorCorrectionLevel: 'M',
    margin: 0,
    color: { dark: '#0c1c35ff', light: '#ffffffff' },
  })

  return {
    key,
    keyTypeLabel: pixKeyTypeLabels[keyType],
    beneficiaryName,
    cnpj: formatCNPJ(cnpj),
    payload,
    qrSvg,
  }
}
