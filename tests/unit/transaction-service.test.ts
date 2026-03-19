import { describe, it, expect, vi, beforeEach } from 'vitest'
import { getPnlSummary, createTransaction, getTransactions } from '@/modules/bookkeeping/services/transaction.service'

// Mock Prisma
vi.mock('@/lib/db', () => ({
  prisma: {
    transaction: {
      create: vi.fn(),
      findMany: vi.fn(),
    },
    account: {
      update: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}))

import { prisma } from '@/lib/db'

const mockTransaction = {
  id: 'txn_1',
  type: 'income',
  amountCents: 10000,
  currency: 'USD',
  exchangeRate: null,
  description: 'Rice sale',
  date: new Date('2026-01-15'),
  categoryId: null,
  accountId: null,
  contactId: null,
  orgId: 'org_1',
  receiptUrl: null,
  createdAt: new Date('2026-01-15'),
}

describe('Transaction Service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('createTransaction', () => {
    it('creates a transaction with valid data and returns it', async () => {
      const mockCreate = vi.mocked(prisma.transaction.create)
      mockCreate.mockResolvedValue(mockTransaction as any)

      const result = await createTransaction(
        {
          type: 'income',
          amountCents: 10000,
          currency: 'USD',
          description: 'Rice sale',
          date: new Date('2026-01-15'),
        },
        'org_1',
      )

      expect(mockCreate).toHaveBeenCalledOnce()
      expect(result).toEqual(mockTransaction)
    })

    it('rejects negative amounts (Zod validation)', async () => {
      await expect(
        createTransaction(
          {
            type: 'income',
            amountCents: -500,
            currency: 'USD',
          },
          'org_1',
        ),
      ).rejects.toThrow()
    })

    it('rejects zero amount (Zod validation)', async () => {
      await expect(
        createTransaction(
          {
            type: 'expense',
            amountCents: 0,
            currency: 'KHR',
          },
          'org_1',
        ),
      ).rejects.toThrow()
    })

    it('rejects invalid transaction type', async () => {
      await expect(
        createTransaction(
          {
            type: 'transfer' as any,
            amountCents: 1000,
            currency: 'USD',
          },
          'org_1',
        ),
      ).rejects.toThrow()
    })

    it('rejects invalid currency', async () => {
      await expect(
        createTransaction(
          {
            type: 'income',
            amountCents: 1000,
            currency: 'EUR' as any,
          },
          'org_1',
        ),
      ).rejects.toThrow()
    })
  })

  describe('getTransactions', () => {
    it('returns list of transactions for an org', async () => {
      const mockFindMany = vi.mocked(prisma.transaction.findMany)
      mockFindMany.mockResolvedValue([mockTransaction] as any)

      const result = await getTransactions('org_1')

      expect(mockFindMany).toHaveBeenCalledOnce()
      expect(mockFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ orgId: 'org_1' }),
        }),
      )
      expect(result).toHaveLength(1)
    })

    it('applies type filter when provided', async () => {
      const mockFindMany = vi.mocked(prisma.transaction.findMany)
      mockFindMany.mockResolvedValue([] as any)

      await getTransactions('org_1', { type: 'expense' })

      expect(mockFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            orgId: 'org_1',
            type: 'expense',
          }),
        }),
      )
    })

    it('applies pagination via limit and offset', async () => {
      const mockFindMany = vi.mocked(prisma.transaction.findMany)
      mockFindMany.mockResolvedValue([] as any)

      await getTransactions('org_1', { limit: 10, offset: 20 })

      expect(mockFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          take: 10,
          skip: 20,
        }),
      )
    })
  })

  describe('getPnlSummary', () => {
    it('correctly sums income and expenses', () => {
      const transactions = [
        { ...mockTransaction, type: 'income', amountCents: 50000 },
        { ...mockTransaction, type: 'income', amountCents: 30000 },
        { ...mockTransaction, type: 'expense', amountCents: 20000 },
        { ...mockTransaction, type: 'expense', amountCents: 5000 },
      ]

      const summary = getPnlSummary(transactions as any)

      expect(summary.totalIncomeCents).toBe(80000)
      expect(summary.totalExpenseCents).toBe(25000)
      expect(summary.netProfitCents).toBe(55000)
    })

    it('handles empty array', () => {
      const summary = getPnlSummary([])

      expect(summary.totalIncomeCents).toBe(0)
      expect(summary.totalExpenseCents).toBe(0)
      expect(summary.netProfitCents).toBe(0)
    })

    it('handles only income transactions', () => {
      const transactions = [
        { ...mockTransaction, type: 'income', amountCents: 15000 },
      ]

      const summary = getPnlSummary(transactions as any)

      expect(summary.totalIncomeCents).toBe(15000)
      expect(summary.totalExpenseCents).toBe(0)
      expect(summary.netProfitCents).toBe(15000)
    })

    it('handles only expense transactions', () => {
      const transactions = [
        { ...mockTransaction, type: 'expense', amountCents: 8000 },
      ]

      const summary = getPnlSummary(transactions as any)

      expect(summary.totalIncomeCents).toBe(0)
      expect(summary.totalExpenseCents).toBe(8000)
      expect(summary.netProfitCents).toBe(-8000)
    })
  })
})
