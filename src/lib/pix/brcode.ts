/**
 * Static PIX "copia e cola" payload (BR Code, EMV QRCPS-MPM), following the Banco Central
 * "Manual de Padrões para Iniciação do PIX". Only the fields a static, no-amount charge needs:
 *
 * 00 payload format · 26 merchant account (GUI br.gov.bcb.pix + key) · 52 category ·
 * 53 currency (986, BRL) · 58 country · 59 beneficiary name · 60 city ·
 * 62 additional data (05 txid "***") · 63 CRC16.
 */

export type PixKeyType = 'cnpj' | 'email' | 'phone' | 'random'

export type PixPayloadInput = {
  key: string
  keyType?: PixKeyType | null
  beneficiaryName: string
  city: string
}

const NAME_MAX = 25
const CITY_MAX = 15

/** One EMV field: id, two-digit length, value. */
const field = (id: string, value: string): string => {
  if (value.length > 99) throw new Error(`Campo ${id} do PIX passa de 99 caracteres.`)
  return `${id}${String(value.length).padStart(2, '0')}${value}`
}

/** CRC16-CCITT-FALSE (polynomial 0x1021, initial value 0xFFFF), as four uppercase hex digits. */
export function crc16(text: string): string {
  let crc = 0xffff
  for (const byte of new TextEncoder().encode(text)) {
    crc ^= byte << 8
    for (let bit = 0; bit < 8; bit++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

/**
 * Strips accents and anything outside plain printable ASCII, collapses spaces and cuts to
 * `max` characters. Bank apps show fields 59 and 60 as is, so they must stay readable.
 */
export function sanitizeText(value: string, max: number): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^\x20-\x7e]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
    .trim()
}

/** The key as the PIX directory stores it: digits for CNPJ, +55… for phones, lower case otherwise. */
export function normalizePixKey(key: string, keyType?: PixKeyType | null): string {
  const value = key.trim()
  switch (keyType) {
    case 'cnpj':
      return value.replace(/[^0-9A-Za-z]/g, '').toUpperCase()
    case 'phone': {
      const digits = value.replace(/\D/g, '')
      return `+${digits.startsWith('55') && digits.length > 11 ? digits : `55${digits}`}`
    }
    case 'email':
    case 'random':
      return value.toLowerCase()
    default:
      return value
  }
}

/** Builds the full payload, CRC included. */
export function buildPixPayload({ key, keyType, beneficiaryName, city }: PixPayloadInput): string {
  const name = sanitizeText(beneficiaryName, NAME_MAX)
  const town = sanitizeText(city, CITY_MAX)
  const pixKey = normalizePixKey(key, keyType)

  if (!pixKey) throw new Error('Chave PIX vazia.')
  if (!name) throw new Error('Nome do favorecido vazio.')
  if (!town) throw new Error('Cidade vazia.')

  const body =
    field('00', '01') +
    field('26', field('00', 'br.gov.bcb.pix') + field('01', pixKey)) +
    field('52', '0000') +
    field('53', '986') +
    field('58', 'BR') +
    field('59', name) +
    field('60', town) +
    field('62', field('05', '***')) +
    '6304'

  return body + crc16(body)
}
