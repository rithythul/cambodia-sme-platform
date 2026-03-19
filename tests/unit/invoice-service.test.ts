import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createInvoice, getInvoices, updateInvoiceStatus } from '@/modules/invoicing/services/invoice.service'

// Mock Prisma
vi.mock('@/lib/db', () => ({
  prisma: {
    invoice: {
      create: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
    },
  },
}))

import { prisma } from '@/lib/db'

const mockInvoice = {
  id: 'invoice_1',
  status: 'draft',
  totalCents: 50000,
  currency: 'USD',
  dueDate: null,
  pdfUrl: null,
  contactId: 'contact_1',
  orderId: 'order_1',
  orgId: 'org_1',
  createdAt: new Date(),
  contact: { id: 'contact_1', name: 'Angkor Buyer' },
  order: {
    id: 'order_1',
    type: 'sales',
    status: 'confirmed',
    totalCents: 50000,
    currency: 'USD',
    orgId: 'org_1',
    createdAt: new Date(),
    items: [
      { id: 'item_1', description: 'Rice 50kg', quantity: 5, unitPriceCents: 10000, orderId: 'order_1' },
    ],
  },
}

describe('Invoice Service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('createInvoice', () => {
    it('creates invoice with valid data', async () => {
      const mockCreate = vi.mocked(prisma.invoice.create)
      mockCreate.mockResolvedValue(mockInvoice as any)

      const result = await createInvoice(
        {
          contactId: 'contact_1',
          orderId: 'order_1',
          totalCents: 50000,
          currency: 'USD',
        },
        'org_1',
      )

      expect(mockCreate).toHaveBeenCalledOnce()
      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            totalCents: 50000,
            currency: 'USD',
            orgId: 'org_1',
          }),
        }),
      )
      expect(result).toEqual(mockInvoice)
    })

    it('rejects negative totalCents (Zod validation)', async () => {
      await expect(
        createInvoice(
          {
            totalCents: -100,
            currency: 'USD',
          },
          'org_1',
        ),
      ).rejects.toThrow()
    })

    it('rejects invalid currency (Zod validation)', async () => {
      await expect(
        createInvoice(
          {
            totalCents: 1000,
            currency: 'EUR' as any,
          },
          'org_1',
        ),
      ).rejects.toThrow()
    })

    it('creates invoice with KHR currency', async () => {
      const khrInvoice = { ...mockInvoice, currency: 'KHR', totalCents: 200000 }
      const mockCreate = vi.mocked(prisma.invoice.create)
      mockCreate.mockResolvedValue(khrInvoice as any)

      const result = await createInvoice(
        {
          totalCents: 200000,
          currency: 'KHR',
        },
        'org_1',
      )

      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            currency: 'KHR',
          }),
        }),
      )
    })
  })

  describe('getInvoices', () => {
    it('returns all invoices for an org with contact and order included', async () => {
      const mockFindMany = vi.mocked(prisma.invoice.findMany)
      mockFindMany.mockResolvedValue([mockInvoice] as any)

      const result = await getInvoices('org_1')

      expect(mockFindMany).toHaveBeenCalledOnce()
      expect(mockFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { orgId: 'org_1' },
          include: expect.objectContaining({
            contact: true,
            order: true,
          }),
        }),
      )
      expect(result).toHaveLength(1)
    })
  })

  describe('updateInvoiceStatus', () => {
    it('transitions status draft → sent', async () => {
      const mockFindFirst = vi.mocked(prisma.invoice.findFirst)
      const mockUpdate = vi.mocked(prisma.invoice.update)
      mockFindFirst.mockResolvedValue(mockInvoice as any)
      mockUpdate.mockResolvedValue({ ...mockInvoice, status: 'sent' } as any)

      const result = await updateInvoiceStatus('invoice_1', 'sent', 'org_1')

      expect(mockFindFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'invoice_1', orgId: 'org_1' },
        }),
      )
      expect(mockUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'invoice_1' },
          data: { status: 'sent' },
        }),
      )
    })

    it('transitions status draft → sent → paid', async () => {
      const mockFindFirst = vi.mocked(prisma.invoice.findFirst)
      const mockUpdate = vi.mocked(prisma.invoice.update)
      mockFindFirst.mockResolvedValue({ ...mockInvoice, status: 'sent' } as any)
      mockUpdate.mockResolvedValue({ ...mockInvoice, status: 'paid' } as any)

      const result = await updateInvoiceStatus('invoice_1', 'paid', 'org_1')

      expect(mockUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          data: { status: 'paid' },
        }),
      )
    })

    it('transitions status draft → sent → overdue', async () => {
      const mockFindFirst = vi.mocked(prisma.invoice.findFirst)
      const mockUpdate = vi.mocked(prisma.invoice.update)
      mockFindFirst.mockResolvedValue({ ...mockInvoice, status: 'sent' } as any)
      mockUpdate.mockResolvedValue({ ...mockInvoice, status: 'overdue' } as any)

      const result = await updateInvoiceStatus('invoice_1', 'overdue', 'org_1')

      expect(mockUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          data: { status: 'overdue' },
        }),
      )
    })

    it('throws when invoice not found or org mismatch', async () => {
      const mockFindFirst = vi.mocked(prisma.invoice.findFirst)
      mockFindFirst.mockResolvedValue(null)

      await expect(
        updateInvoiceStatus('nonexistent', 'sent', 'org_1'),
      ).rejects.toThrow()
    })

    it('rejects invalid status (Zod validation)', async () => {
      await expect(
        updateInvoiceStatus('invoice_1', 'cancelled' as any, 'org_1'),
      ).rejects.toThrow()
    })
  })
})
