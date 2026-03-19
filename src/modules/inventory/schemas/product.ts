import { z } from 'zod'

export const CreateProductSchema = z.object({
  name: z.string().min(1).max(200),
  type: z.enum(['raw_material', 'finished_good']),
  unit: z.enum(['kg', 'ton', 'bag', 'piece', 'liter']),
  currentStock: z.number().int().min(0).default(0),
  reorderLevel: z.number().int().min(0).optional(),
})

export type CreateProduct = z.infer<typeof CreateProductSchema>

export const StockMovementSchema = z.object({
  type: z.enum(['in', 'out', 'adjustment', 'waste']),
  quantity: z.number().int().positive(),
  productId: z.string(),
  transactionId: z.string().optional(),
  batchId: z.string().optional(),
})

export type StockMovement = z.infer<typeof StockMovementSchema>
