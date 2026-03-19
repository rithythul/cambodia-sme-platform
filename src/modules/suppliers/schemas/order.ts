import { z } from 'zod'

const OrderItemSchema = z.object({
  description: z.string().min(1).max(500),
  quantity: z.number().int().positive(),
  unitPriceCents: z.number().int().positive(),
})

export const CreateOrderSchema = z.object({
  type: z.enum(['purchase', 'sales']),
  contactId: z.string().optional(),
  currency: z.enum(['USD', 'KHR']),
  items: z.array(OrderItemSchema).min(1, 'At least one item required'),
})
export type CreateOrder = z.infer<typeof CreateOrderSchema>

export const UpdateOrderStatusSchema = z.object({
  status: z.enum(['draft', 'confirmed', 'fulfilled', 'cancelled']),
})
