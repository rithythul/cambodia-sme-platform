import { describe, it, expect, vi, beforeEach } from 'vitest'
import { adjustStock, checkLowStock } from '@/modules/inventory/services/product.service'

// Mock Prisma
vi.mock('@/lib/db', () => ({
  prisma: {
    product: {
      create: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn(),
    },
    stockMovement: {
      create: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}))

import { prisma } from '@/lib/db'

const mockProduct = {
  id: 'prod_1',
  name: 'Rice',
  type: 'raw_material',
  unit: 'kg',
  currentStock: 100,
  reorderLevel: 20,
  orgId: 'org_1',
}

describe('Product Service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('adjustStock', () => {
    it('increases stock on "in" movement', async () => {
      const mockTx = vi.mocked(prisma.$transaction)
      mockTx.mockImplementation(async (fn: any) => {
        return fn({
          product: {
            update: vi.fn().mockResolvedValue({ ...mockProduct, currentStock: 150 }),
          },
          stockMovement: {
            create: vi.fn().mockResolvedValue({
              id: 'mov_1',
              type: 'in',
              quantity: 50,
              productId: 'prod_1',
              orgId: 'org_1',
            }),
          },
        })
      })

      const result = await adjustStock(
        {
          type: 'in',
          quantity: 50,
          productId: 'prod_1',
        },
        'org_1',
      )

      expect(mockTx).toHaveBeenCalledOnce()
      expect(result).toBeDefined()
    })

    it('decreases stock on "out" movement', async () => {
      const mockTx = vi.mocked(prisma.$transaction)
      mockTx.mockImplementation(async (fn: any) => {
        return fn({
          product: {
            update: vi.fn().mockResolvedValue({ ...mockProduct, currentStock: 60 }),
          },
          stockMovement: {
            create: vi.fn().mockResolvedValue({
              id: 'mov_2',
              type: 'out',
              quantity: 40,
              productId: 'prod_1',
              orgId: 'org_1',
            }),
          },
        })
      })

      const result = await adjustStock(
        {
          type: 'out',
          quantity: 40,
          productId: 'prod_1',
        },
        'org_1',
      )

      expect(mockTx).toHaveBeenCalledOnce()
      expect(result).toBeDefined()
    })
  })

  describe('checkLowStock', () => {
    it('returns products below reorder level', () => {
      const products = [
        { ...mockProduct, id: 'prod_1', currentStock: 10, reorderLevel: 20 },
        { ...mockProduct, id: 'prod_2', currentStock: 50, reorderLevel: 20 },
        { ...mockProduct, id: 'prod_3', currentStock: 5, reorderLevel: 30 },
      ]

      const result = checkLowStock(products as any)

      expect(result).toHaveLength(2)
      expect(result.map((p) => p.id)).toEqual(['prod_1', 'prod_3'])
    })

    it('returns empty array when no products are low', () => {
      const products = [
        { ...mockProduct, id: 'prod_1', currentStock: 100, reorderLevel: 20 },
        { ...mockProduct, id: 'prod_2', currentStock: 200, reorderLevel: 50 },
      ]

      const result = checkLowStock(products as any)

      expect(result).toHaveLength(0)
      expect(result).toEqual([])
    })

    it('ignores null reorderLevel', () => {
      const products = [
        { ...mockProduct, id: 'prod_1', currentStock: 5, reorderLevel: null },
        { ...mockProduct, id: 'prod_2', currentStock: 5, reorderLevel: 20 },
      ]

      const result = checkLowStock(products as any)

      // Only prod_2 should appear — prod_1 has null reorderLevel and is ignored
      expect(result).toHaveLength(1)
      expect(result[0].id).toBe('prod_2')
    })
  })
})
