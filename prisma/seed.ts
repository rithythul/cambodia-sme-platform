import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Exported for use by onboarding wizard (Plan 6) — creates these per-org
export const defaultCategories = [
  { name: 'Raw Materials Purchase', type: 'expense', isSystem: true },
  { name: 'Processing Cost', type: 'expense', isSystem: true },
  { name: 'Transport', type: 'expense', isSystem: true },
  { name: 'Labor', type: 'expense', isSystem: true },
  { name: 'Utilities', type: 'expense', isSystem: true },
  { name: 'Equipment', type: 'expense', isSystem: true },
  { name: 'Product Sales', type: 'income', isSystem: true },
  { name: 'Wholesale', type: 'income', isSystem: true },
  { name: 'By-product Sales', type: 'income', isSystem: true },
  { name: 'Other Income', type: 'income', isSystem: true },
]

async function main() {
  // Seasonal events for Cambodia
  const seasonalEvents = [
    { name: 'Rice Harvest (Wet Season)', crop: 'rice', startMonth: 11, endMonth: 1, advice: 'Prepare storage. Paddy prices drop during peak harvest.' },
    { name: 'Rice Harvest (Dry Season)', crop: 'rice', startMonth: 3, endMonth: 5, advice: 'Dry season rice commands higher prices. Consider holding inventory.' },
    { name: 'Cassava Harvest', crop: 'cassava', startMonth: 12, endMonth: 3, advice: 'Process quickly — cassava quality drops within 48h of harvest.' },
    { name: 'Cashew Harvest', crop: 'cashew', startMonth: 2, endMonth: 5, advice: 'Peak buying season. Negotiate bulk prices early.' },
    { name: 'Pepper Harvest', crop: 'pepper', startMonth: 2, endMonth: 5, advice: 'Kampot pepper premium available for certified producers.' },
    { name: 'Mango Season', crop: 'mango', startMonth: 3, endMonth: 6, advice: 'Short shelf life — process or sell within days.' },
    { name: 'Rainy Season Start', crop: 'general', startMonth: 5, endMonth: 5, advice: 'Ensure storage is waterproof. Transport costs may rise.' },
    { name: 'Dry Season Start', crop: 'general', startMonth: 11, endMonth: 11, advice: 'Good roads, lower transport costs. Optimal for bulk purchasing.' },
  ]

  for (const event of seasonalEvents) {
    await prisma.seasonalEvent.upsert({
      where: { id: `seed-${event.crop}-${event.startMonth}` },
      update: event,
      create: { id: `seed-${event.crop}-${event.startMonth}`, ...event },
    })
  }

  console.log(`Category templates: ${defaultCategories.length} items (created per-org during onboarding)`)
  console.log('Seed complete: seasonal events inserted')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
