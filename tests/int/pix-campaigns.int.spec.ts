import type { Payload } from 'payload'
import { describe, expect, it, vi } from 'vitest'

import { getActiveCampaigns, isActiveCampaign, selectActiveCampaigns } from '@/lib/campaigns'
import { buildPixPayload, crc16, normalizePixKey, sanitizeText } from '@/lib/pix/brcode'
import { formatCNPJ, isValidCNPJ, pixKeyError } from '@/lib/pix/validate'

/** Reads an EMV field (id + 2-digit length + value) from the top level of a payload. */
const readField = (payload: string, id: string): string | undefined => {
  let i = 0
  while (i < payload.length) {
    const fieldId = payload.slice(i, i + 2)
    const length = Number(payload.slice(i + 2, i + 4))
    const value = payload.slice(i + 4, i + 4 + length)
    if (fieldId === id) return value
    i += 4 + length
  }
  return undefined
}

// CNPJ fictício, só com dígitos verificadores válidos (não é de nenhuma entidade real).
const TEST_CNPJ = '11.222.333/0001-81'

describe('PIX: CRC16', () => {
  it('bate com o valor de referência do CRC-16/CCITT-FALSE', () => {
    expect(crc16('123456789')).toBe('29B1')
  })

  it('gera o payload de exemplo do manual do Banco Central', () => {
    const payload = buildPixPayload({
      key: '123e4567-e12b-12d1-a456-426655440000',
      keyType: 'random',
      beneficiaryName: 'Fulano de Tal',
      city: 'BRASILIA',
    })
    expect(payload).toBe(
      '00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3D',
    )
  })

  it('termina com o CRC do próprio conteúdo', () => {
    const payload = buildPixPayload({
      key: TEST_CNPJ,
      keyType: 'cnpj',
      beneficiaryName: 'Paróquia Teste',
      city: 'Luziânia',
    })
    expect(payload.slice(-4)).toBe(crc16(payload.slice(0, -4)))
    expect(readField(payload, '53')).toBe('986')
    expect(readField(payload, '58')).toBe('BR')
    expect(readField(payload, '26')).toBe('0014br.gov.bcb.pix0114' + '11222333000181')
  })
})

describe('PIX: textos dos campos 59 e 60', () => {
  it('remove acentos do nome e da cidade', () => {
    const payload = buildPixPayload({
      key: TEST_CNPJ,
      keyType: 'cnpj',
      beneficiaryName: 'Paróquia São João',
      city: 'Luziânia',
    })
    expect(readField(payload, '59')).toBe('Paroquia Sao Joao')
    expect(readField(payload, '60')).toBe('Luziania')
  })

  it('corta o nome em 25 e a cidade em 15 caracteres', () => {
    const payload = buildPixPayload({
      key: TEST_CNPJ,
      keyType: 'cnpj',
      beneficiaryName: 'Paróquia Nossa Senhora Aparecida do Jardim Ingá',
      city: 'Santo Antônio do Descoberto',
    })
    const name = readField(payload, '59')
    const city = readField(payload, '60')
    expect(name).toBe('Paroquia Nossa Senhora Ap')
    expect(name?.length).toBeLessThanOrEqual(25)
    expect(city).toBe('Santo Antonio d')
    expect(city?.length).toBeLessThanOrEqual(15)
  })

  it('não deixa espaço sobrando depois do corte', () => {
    expect(sanitizeText('Paróquia   Nossa  Senhora', 9)).toBe('Paroquia')
  })
})

describe('PIX: chaves e CNPJ', () => {
  it('normaliza a chave conforme o tipo', () => {
    expect(normalizePixKey(TEST_CNPJ, 'cnpj')).toBe('11222333000181')
    expect(normalizePixKey('(61) 99999-0000', 'phone')).toBe('+5561999990000')
    expect(normalizePixKey('Secretaria@Exemplo.org', 'email')).toBe('secretaria@exemplo.org')
  })

  it('valida os dígitos do CNPJ', () => {
    expect(isValidCNPJ(TEST_CNPJ)).toBe(true)
    expect(isValidCNPJ('11.222.333/0001-82')).toBe(false)
    expect(isValidCNPJ('00.000.000/0000-00')).toBe(false)
    expect(isValidCNPJ('123')).toBe(false)
    // CNPJ alfanumérico (exemplo da Receita Federal).
    expect(isValidCNPJ('12.ABC.345/01DE-35')).toBe(true)
  })

  it('formata o CNPJ com a máscara', () => {
    expect(formatCNPJ('11222333000181')).toBe(TEST_CNPJ)
  })

  it('confere a chave pelo tipo escolhido', () => {
    expect(pixKeyError(TEST_CNPJ, 'cnpj')).toBeNull()
    expect(pixKeyError('11.222.333/0001-80', 'cnpj')).not.toBeNull()
    expect(pixKeyError('alguem@exemplo.org', 'email')).toBeNull()
    expect(pixKeyError('alguem@', 'email')).not.toBeNull()
    expect(pixKeyError('(61) 99999-0000', 'phone')).toBeNull()
    expect(pixKeyError('9999', 'phone')).not.toBeNull()
    expect(pixKeyError('123e4567-e12b-12d1-a456-426655440000', 'random')).toBeNull()
    expect(pixKeyError('abc', 'random')).not.toBeNull()
    expect(pixKeyError('abc', null)).not.toBeNull()
  })
})

describe('campanhas ativas', () => {
  const now = new Date('2026-12-04T15:00:00.000Z')
  const campaign = (overrides: Record<string, unknown> = {}) => ({
    id: '',
    isCampaign: true,
    active: true,
    _status: 'published' as const,
    startsAt: '2026-11-01T12:00:00.000Z',
    endsAt: '2027-03-13T12:00:00.000Z',
    ...overrides,
  })

  it('antes do início não está ativa', () => {
    expect(isActiveCampaign(campaign({ startsAt: '2026-12-05T12:00:00.000Z' }), now)).toBe(false)
  })

  it('durante o período está ativa', () => {
    expect(isActiveCampaign(campaign(), now)).toBe(true)
  })

  it('depois do fim não está ativa', () => {
    expect(isActiveCampaign(campaign({ endsAt: '2026-12-03T12:00:00.000Z' }), now)).toBe(false)
  })

  it('exige campanha publicada, visível, marcada e com as duas datas', () => {
    expect(isActiveCampaign(campaign({ _status: 'draft' }), now)).toBe(false)
    expect(isActiveCampaign(campaign({ active: false }), now)).toBe(false)
    expect(isActiveCampaign(campaign({ isCampaign: false }), now)).toBe(false)
    expect(isActiveCampaign(campaign({ endsAt: null }), now)).toBe(false)
  })

  it('ordena pelo término e mostra no máximo 3', () => {
    const docs = [
      campaign({ endsAt: '2027-05-01T00:00:00.000Z', id: 'c' }),
      campaign({ endsAt: '2026-12-20T00:00:00.000Z', id: 'a' }),
      campaign({ endsAt: '2026-12-01T00:00:00.000Z', id: 'encerrada' }),
      campaign({ endsAt: '2027-01-10T00:00:00.000Z', id: 'b' }),
      campaign({ endsAt: '2027-06-01T00:00:00.000Z', id: 'd' }),
    ]
    expect(selectActiveCampaigns(docs, now).map((doc) => doc.id)).toEqual(['a', 'b', 'c'])
  })

  it('consulta só campanhas publicadas e dentro das datas, ordenadas pelo término', async () => {
    const find = vi.fn().mockResolvedValue({
      docs: [campaign({ id: 'a' }), campaign({ id: 'rascunho', _status: 'draft' })],
    })
    const docs = await getActiveCampaigns(now, { find } as unknown as Payload)
    expect(docs.map((doc) => doc.id)).toEqual(['a'])
    const args = find.mock.calls[0][0]
    expect(args).toMatchObject({ collection: 'projects', sort: 'endsAt', limit: 3, draft: false })
    expect(args.overrideAccess).toBe(false)
    expect(JSON.stringify(args.where)).toContain(now.toISOString())
  })
})
