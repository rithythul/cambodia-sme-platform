import { z } from 'zod'

export const ParseTransactionSchema = z.object({
  type: z.enum(['income', 'expense']),
  amountCents: z.number().int().positive(),
  currency: z.enum(['USD', 'KHR']),
  description: z.string(),
  categoryHint: z.string().optional(),
  dateHint: z.string().optional(),
})

export type ParsedTransaction = z.infer<typeof ParseTransactionSchema>

export const ChatMessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string(),
})

export type ChatMessage = z.infer<typeof ChatMessageSchema>
