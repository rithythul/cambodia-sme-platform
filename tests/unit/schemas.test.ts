import { describe, it, expect } from 'vitest'
import { CreateOrgSchema, CurrencySchema } from '@/lib/schemas/org'

describe('Zod schemas', () => {
  describe('CreateOrgSchema', () => {
    it('validates a valid org', () => {
      const result = CreateOrgSchema.safeParse({
        name: 'Sokha Rice Mill',
        industry: 'RICE_MILLING',
        baseCurrency: 'USD',
        locale: 'km',
        region: 'Battambang',
      })
      expect(result.success).toBe(true)
    })

    it('rejects empty name', () => {
      const result = CreateOrgSchema.safeParse({
        name: '',
        industry: 'RICE_MILLING',
      })
      expect(result.success).toBe(false)
    })

    it('rejects invalid industry', () => {
      const result = CreateOrgSchema.safeParse({
        name: 'Test',
        industry: 'INVALID',
      })
      expect(result.success).toBe(false)
    })
  })

  describe('CurrencySchema', () => {
    it('accepts USD and KHR', () => {
      expect(CurrencySchema.safeParse('USD').success).toBe(true)
      expect(CurrencySchema.safeParse('KHR').success).toBe(true)
    })

    it('rejects other currencies', () => {
      expect(CurrencySchema.safeParse('EUR').success).toBe(false)
    })
  })
})
