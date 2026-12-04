import type { PixKeyType } from './brcode'

/**
 * CNPJ check digits. Accepts the numeric CNPJ and the alphanumeric one (Receita Federal,
 * from July 2026): each of the first 12 characters is worth its ASCII code minus 48.
 */
export function isValidCNPJ(value: string | null | undefined): boolean {
  const cnpj = (value ?? '').replace(/[.\-/\s]/g, '').toUpperCase()
  if (!/^[0-9A-Z]{12}[0-9]{2}$/.test(cnpj)) return false
  if (/^(\d)\1{13}$/.test(cnpj)) return false

  const checkDigit = (base: string): number => {
    let weight = 2
    let sum = 0
    for (let i = base.length - 1; i >= 0; i--) {
      sum += (base.charCodeAt(i) - 48) * weight
      weight = weight === 9 ? 2 : weight + 1
    }
    const rest = sum % 11
    return rest < 2 ? 0 : 11 - rest
  }

  const first = checkDigit(cnpj.slice(0, 12))
  const second = checkDigit(cnpj.slice(0, 12) + first)
  return cnpj.endsWith(`${first}${second}`)
}

/** 00.000.000/0000-00, or the input unchanged when it does not have 14 characters. */
export function formatCNPJ(value: string): string {
  const cnpj = value.replace(/[^0-9A-Za-z]/g, '').toUpperCase()
  if (cnpj.length !== 14) return value.trim()
  return `${cnpj.slice(0, 2)}.${cnpj.slice(2, 5)}.${cnpj.slice(5, 8)}/${cnpj.slice(8, 12)}-${cnpj.slice(12)}`
}

/** One @, no spaces, and a dot inside the domain. Split-based to avoid regex backtracking. */
const isEmail = (value: string): boolean => {
  if (/\s/.test(value)) return false
  const parts = value.split('@')
  if (parts.length !== 2 || !parts[0]) return false
  const domain = parts[1]
  const dot = domain.lastIndexOf('.')
  return dot > 0 && dot < domain.length - 1
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Error message in Portuguese, or null when the key fits its type. */
export function pixKeyError(key: string, keyType: PixKeyType | null | undefined): string | null {
  const value = key.trim()
  switch (keyType) {
    case 'cnpj':
      return isValidCNPJ(value) ? null : 'CNPJ inválido: confira os números.'
    case 'email':
      return isEmail(value) && value.length <= 77 ? null : 'E-mail inválido.'
    case 'phone': {
      const digits = value.replace(/\D/g, '')
      const national = digits.startsWith('55') && digits.length > 11 ? digits.slice(2) : digits
      return /^[1-9]{2}9?\d{8}$/.test(national)
        ? null
        : 'Telefone inválido: use DDD e número, ex.: (61) 99999-0000.'
    }
    case 'random':
      return UUID.test(value)
        ? null
        : 'Chave aleatória inválida: cole os 36 caracteres, com os hífens.'
    default:
      return 'Escolha o tipo da chave.'
  }
}

export const pixKeyTypeLabels: Record<PixKeyType, string> = {
  cnpj: 'CNPJ',
  email: 'E-mail',
  phone: 'Telefone',
  random: 'Chave aleatória',
}
