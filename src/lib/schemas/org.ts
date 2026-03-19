import { z } from 'zod'
import { CurrencySchema, LocaleSchema, OrgIndustrySchema } from './shared'

export { CurrencySchema, LocaleSchema }

export const CreateOrgSchema = z.object({
  name: z.string().min(1, 'Organization name is required').max(100),
  industry: OrgIndustrySchema,
  baseCurrency: CurrencySchema.default('USD'),
  locale: LocaleSchema.default('km'),
  region: z.string().max(100).optional(),
})

export type CreateOrg = z.infer<typeof CreateOrgSchema>
