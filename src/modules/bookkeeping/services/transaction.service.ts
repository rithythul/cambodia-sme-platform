import { prisma } from '@/lib/db'
import {
  CreateTransactionSchema,
  TransactionFilterSchema,
  type CreateTransaction,
  type TransactionFilter,
} from '../schemas/transaction'

/**
 * Validates input with Zod, creates a Transaction record in the database,
 * and optionally updates the linked account's balance.
 */
export async function createTransaction(data: CreateTransaction, orgId: string) {
  const validated = CreateTransactionSchema.parse(data)

  const transaction = await prisma.transaction.create({
    data: {
      type: validated.type,
      amountCents: validated.amountCents,
      currency: validated.currency as 'USD' | 'KHR',
      exchangeRate: validated.exchangeRate ?? null,
      description: validated.description ?? null,
      date: validated.date,
      categoryId: validated.categoryId ?? null,
      accountId: validated.accountId ?? null,
      contactId: validated.contactId ?? null,
      orgId,
    },
  })

  // Optionally update account balance if an account is linked
  if (validated.accountId) {
    const delta =
      validated.type === 'income'
        ? validated.amountCents
        : -validated.amountCents

    await prisma.account.update({
      where: { id: validated.accountId },
      data: { balanceCents: { increment: delta } },
    })
  }

  return transaction
}

/**
 * Returns a filtered, paginated list of transactions for the given org.
 * Includes related category, contact, and account records.
 */
export async function getTransactions(orgId: string, filters?: Partial<TransactionFilter>) {
  const parsed = TransactionFilterSchema.parse(filters ?? {})

  const where: Record<string, unknown> = { orgId }

  if (parsed.type) {
    where.type = parsed.type
  }
  if (parsed.categoryId) {
    where.categoryId = parsed.categoryId
  }
  if (parsed.contactId) {
    where.contactId = parsed.contactId
  }
  if (parsed.startDate || parsed.endDate) {
    where.date = {
      ...(parsed.startDate ? { gte: parsed.startDate } : {}),
      ...(parsed.endDate ? { lte: parsed.endDate } : {}),
    }
  }

  return prisma.transaction.findMany({
    where,
    take: parsed.limit,
    skip: parsed.offset,
    orderBy: { date: 'desc' },
    include: {
      category: true,
      contact: true,
      account: true,
    },
  })
}

type TransactionLike = { type: string; amountCents: number }

/**
 * Pure function: sums income and expenses, returns profit/loss summary.
 */
export function getPnlSummary(transactions: TransactionLike[]) {
  let totalIncomeCents = 0
  let totalExpenseCents = 0

  for (const txn of transactions) {
    if (txn.type === 'income') {
      totalIncomeCents += txn.amountCents
    } else if (txn.type === 'expense') {
      totalExpenseCents += txn.amountCents
    }
  }

  return {
    totalIncomeCents,
    totalExpenseCents,
    netProfitCents: totalIncomeCents - totalExpenseCents,
  }
}
