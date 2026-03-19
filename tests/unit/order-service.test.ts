import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createOrder, getOrders, updateOrderStatus } from '@/modules/suppliers/services/order.service'

// Mock Prisma
vi.mock('@/lib/db', () => ({
  prisma: {
    order: {
      create: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
    },
  },
}))

import { prisma } from '@/lib/db'

const mockOrder = {
  id: 'order_1',
  type: 'purchase',
  status: 'draft',
  totalCents: 10000,
  currency: 'USD',
  contactId: 'contact_1',
  orgId: 'org_1',
  createdAt: new Date(),
  contact: { id: 'contact_1', name: 'Angkor Supplies' },
  items: [
    { id: 'item_1', description: 'Rice', quantity: 10, unitPriceCents: 500, orderId: 'order_1' },
    { id: 'item_2', description: 'Corn', quantity: 5, unitPriceCents: 1000, orderId: 'order_1' },
  ],
}

describe('Order Service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('createOrder', () => {
    it('calculates totalCents correctly: 2 items [qty:10, price:500] + [qty:5, price:1000] = 10000', async () => {
      const mockCreate = vi.mocked(prisma.order.create)
      mockCreate.mockResolvedValue(mockOrder as any)

      await createOrder(
        {
          type: 'purchase',
          currency: 'USD',
          contactId: 'contact_1',
          items: [
            { description: 'Rice', quantity: 10, unitPriceCents: 500 },
            { description: 'Corn', quantity: 5, unitPriceCents: 1000 },
          ],
        },
        'org_1',
      )

      expect(mockCreate).toHaveBeenCalledOnce()
      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            totalCents: 10000,
          }),
        }),
      )
    })

    it('creates order with valid data and includes items', async () => {
      const mockCreate = vi.mocked(prisma.order.create)
      mockCreate.mockResolvedValue(mockOrder as any)

      const result = await createOrder(
        {
          type: 'purchase',
          currency: 'USD',
          contactId: 'contact_1',
          items: [
            { description: 'Rice', quantity: 10, unitPriceCents: 500 },
            { description: 'Corn', quantity: 5, unitPriceCents: 1000 },
          ],
        },
        'org_1',
      )

      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            type: 'purchase',
            currency: 'USD',
            orgId: 'org_1',
            items: expect.objectContaining({
              create: expect.arrayContaining([
                expect.objectContaining({ description: 'Rice', quantity: 10, unitPriceCents: 500 }),
                expect.objectContaining({ description: 'Corn', quantity: 5, unitPriceCents: 1000 }),
              ]),
            }),
          }),
        }),
      )
      expect(result).toEqual(mockOrder)
    })

    it('rejects empty items array (Zod validation)', async () => {
      await expect(
        createOrder(
          {
            type: 'purchase',
            currency: 'USD',
            items: [],
          },
          'org_1',
        ),
      ).rejects.toThrow()
    })

    it('rejects invalid type (Zod validation)', async () => {
      await expect(
        createOrder(
          {
            type: 'invalid' as any,
            currency: 'USD',
            items: [{ description: 'Rice', quantity: 1, unitPriceCents: 100 }],
          },
          'org_1',
        ),
      ).rejects.toThrow()
    })

    it('creates a sales order without a contact', async () => {
      const salesOrder = { ...mockOrder, type: 'sales', contactId: null }
      const mockCreate = vi.mocked(prisma.order.create)
      mockCreate.mockResolvedValue(salesOrder as any)

      const result = await createOrder(
        {
          type: 'sales',
          currency: 'KHR',
          items: [{ description: 'Product A', quantity: 3, unitPriceCents: 2000 }],
        },
        'org_1',
      )

      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            type: 'sales',
            currency: 'KHR',
          }),
        }),
      )
    })
  })

  describe('getOrders', () => {
    it('returns all orders for an org with contact and items', async () => {
      const mockFindMany = vi.mocked(prisma.order.findMany)
      mockFindMany.mockResolvedValue([mockOrder] as any)

      const result = await getOrders('org_1')

      expect(mockFindMany).toHaveBeenCalledOnce()
      expect(mockFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { orgId: 'org_1' },
          include: expect.objectContaining({
            contact: true,
            items: true,
          }),
        }),
      )
      expect(result).toHaveLength(1)
    })
  })

  describe('updateOrderStatus', () => {
    it('updates status with org ownership check', async () => {
      const mockFindFirst = vi.mocked(prisma.order.findFirst)
      const mockUpdate = vi.mocked(prisma.order.update)
      mockFindFirst.mockResolvedValue(mockOrder as any)
      mockUpdate.mockResolvedValue({ ...mockOrder, status: 'confirmed' } as any)

      const result = await updateOrderStatus('order_1', 'confirmed', 'org_1')

      expect(mockFindFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'order_1', orgId: 'org_1' },
        }),
      )
      expect(mockUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'order_1' },
          data: { status: 'confirmed' },
        }),
      )
    })

    it('throws when order not found or org mismatch', async () => {
      const mockFindFirst = vi.mocked(prisma.order.findFirst)
      mockFindFirst.mockResolvedValue(null)

      await expect(
        updateOrderStatus('nonexistent', 'confirmed', 'org_1'),
      ).rejects.toThrow()
    })
  })
})
