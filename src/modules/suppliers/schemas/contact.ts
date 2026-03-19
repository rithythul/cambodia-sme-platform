import { z } from 'zod'

export const CreateContactSchema = z.object({
  name: z.string().min(1).max(200),
  phone: z.string().max(20).optional(),
  type: z.enum(['supplier', 'buyer', 'both']),
  paymentTerms: z.string().max(500).optional(),
  notes: z.string().max(1000).optional(),
})
export type CreateContact = z.infer<typeof CreateContactSchema>
