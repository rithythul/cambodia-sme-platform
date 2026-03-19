import { z } from 'zod'

const BatchItemSchema = z.object({
  productId: z.string(),
  quantity: z.number().int().positive(),
})

export const CreateBatchSchema = z.object({
  name: z.string().max(200).optional(),
  date: z.coerce.date().default(() => new Date()),
  inputs: z.array(BatchItemSchema).min(1, 'At least one input required'),
  outputs: z.array(BatchItemSchema).min(1, 'At least one output required'),
  notes: z.string().max(1000).optional(),
})

export type CreateBatch = z.infer<typeof CreateBatchSchema>
