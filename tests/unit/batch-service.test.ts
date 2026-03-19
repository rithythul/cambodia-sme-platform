import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  calculateConversionRatio,
  calculateWastePercent,
} from '@/modules/inventory/services/batch.service'

// Mock Prisma
vi.mock('@/lib/db', () => ({
  prisma: {
    product: {
      findMany: vi.fn(),
    },
    processingBatch: {
      create: vi.fn(),
      findMany: vi.fn(),
    },
    batchInput: {
      create: vi.fn(),
    },
    batchOutput: {
      create: vi.fn(),
    },
    stockMovement: {
      create: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}))

describe('Batch Service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('calculateConversionRatio', () => {
    it('calculates ratio correctly: 500 input, 325 output = 0.65', () => {
      const result = calculateConversionRatio(500, 325)
      expect(result).toBe(0.65)
    })

    it('returns 0 when input is 0', () => {
      const result = calculateConversionRatio(0, 100)
      expect(result).toBe(0)
    })

    it('handles edge case: equal input and output', () => {
      const result = calculateConversionRatio(100, 100)
      expect(result).toBe(1)
    })

    it('handles decimal results correctly', () => {
      const result = calculateConversionRatio(1000, 333)
      expect(result).toBeCloseTo(0.333, 2)
    })
  })

  describe('calculateWastePercent', () => {
    it('calculates waste percent correctly: 500 input, 325 output = 35%', () => {
      const result = calculateWastePercent(500, 325)
      expect(result).toBe(35)
    })

    it('returns 0% when input equals output', () => {
      const result = calculateWastePercent(100, 100)
      expect(result).toBe(0)
    })

    it('returns 0% when both input and output are 0', () => {
      const result = calculateWastePercent(0, 0)
      expect(result).toBe(0)
    })

    it('calculates 100% waste when output is 0', () => {
      const result = calculateWastePercent(500, 0)
      expect(result).toBe(100)
    })

    it('handles decimal results correctly', () => {
      const result = calculateWastePercent(1000, 750)
      expect(result).toBe(25)
    })
  })
})
