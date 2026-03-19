import { z } from 'zod'
import { UserRoleSchema } from './shared'

export const CreateUserSchema = z.object({
  name: z.string().min(1).max(100),
  phone: z.string().regex(/^\+855\d{8,9}$/, 'Must be a valid Cambodian phone number').optional(),
  email: z.string().email().optional(),
  role: UserRoleSchema.default('OWNER'),
  orgId: z.string().cuid(),
}).refine(data => data.phone || data.email, {
  message: 'Either phone or email is required',
})

export type CreateUser = z.infer<typeof CreateUserSchema>
