import { z } from 'zod'

export const CurrencySchema = z.enum(['USD', 'KHR'])
export type Currency = z.infer<typeof CurrencySchema>

export const LocaleSchema = z.enum(['en', 'km', 'zh'])
export type Locale = z.infer<typeof LocaleSchema>

export const OrgIndustrySchema = z.enum([
  'RICE_MILLING', 'CASSAVA_PROCESSING', 'CASHEW_PROCESSING',
  'RUBBER_PROCESSING', 'PEPPER_PROCESSING', 'FISH_PROCESSING',
  'GARMENT', 'RETAIL', 'FOOD_BEVERAGE', 'SERVICES', 'OTHER',
])
export type OrgIndustry = z.infer<typeof OrgIndustrySchema>

export const UserRoleSchema = z.enum(['OWNER', 'STAFF', 'ACCOUNTANT'])
export type UserRole = z.infer<typeof UserRoleSchema>
