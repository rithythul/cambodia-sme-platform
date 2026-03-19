import { z } from 'zod'

export const CreateTransactionSchema = z.object({
  type: z.enum(['income', 'expense']),
  amountCents: z.number().int().positive('Amount must be positive'),
  currency: z.enum(['USD', 'KHR']),
  exchangeRate: z.number().positive().optional(),
  description: z.string().max(500).optional(),
  date: z.coerce.date().default(() => new Date()),
  categoryId: z.string().optional(),
  accountId: z.string().optional(),
  contactId: z.string().optional(),
})

export type CreateTransaction = z.infer<typeof CreateTransactionSchema>

export const TransactionFilterSchema = z.object({
  type: z.enum(['income', 'expense']).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  categoryId: z.string().optional(),
  contactId: z.string().optional(),
  limit: z.number().int().min(1).max(100).default(50),
  offset: z.number().int().min(0).default(0),
})

export type TransactionFilter = z.infer<typeof TransactionFilterSchema>
