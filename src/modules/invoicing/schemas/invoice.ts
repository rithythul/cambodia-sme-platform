import { z } from 'zod'

export const CreateInvoiceSchema = z.object({
  contactId: z.string().optional(),
  orderId: z.string().optional(),
  totalCents: z.number().int().positive(),
  currency: z.enum(['USD', 'KHR']),
  dueDate: z.coerce.date().optional(),
})
export type CreateInvoice = z.infer<typeof CreateInvoiceSchema>

export const UpdateInvoiceStatusSchema = z.object({
  status: z.enum(['draft', 'sent', 'paid', 'overdue']),
})
export type UpdateInvoiceStatus = z.infer<typeof UpdateInvoiceStatusSchema>
