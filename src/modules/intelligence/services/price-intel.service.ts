import { prisma } from '@/lib/db'

interface PriceBenchmark {
  productName: string
  userPrice: number
  avgPrice: number
  minPrice: number
  maxPrice: number
  sampleSize: number
  currency: string
}

export async function getPriceBenchmarks(orgId: string): Promise<PriceBenchmark[]> {
  // Get user's products with recent transactions
  const products = await prisma.product.findMany({
    where: { orgId },
    include: {
      stockMovements: {
        where: {
          createdAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Last 30 days
          },
        },
        include: { transaction: true },
      },
    },
  })
  
  const benchmarks: PriceBenchmark[] = []
  
  for (const product of products) {
    // Get user's average price
    const userPrices = product.stockMovements
      .filter(sm => sm.transaction)
      .map(sm => sm.transaction!.amountCents)
    
    if (userPrices.length === 0) continue
    
    const userAvg = userPrices.reduce((a, b) => a + b, 0) / userPrices.length
    
    // Get anonymized prices from other orgs (5+ minimum)
    const otherOrgPrices = await prisma.$queryRaw<Array<{ avg_price: number; min_price: number; max_price: number; count: bigint }>>`
      SELECT 
        AVG(t.amount_cents) as avg_price,
        MIN(t.amount_cents) as min_price,
        MAX(t.amount_cents) as max_price,
        COUNT(DISTINCT t.org_id) as count
      FROM transactions t
      JOIN stock_movements sm ON sm.transaction_id = t.id
      JOIN products p ON p.id = sm.product_id
      WHERE p.name = ${product.name}
        AND t.org_id != ${orgId}
        AND t.created_at > NOW() - INTERVAL '30 days'
      HAVING COUNT(DISTINCT t.org_id) >= 5
    `
    
    if (otherOrgPrices.length > 0 && otherOrgPrices[0].count >= BigInt(5)) {
      const row = otherOrgPrices[0]
      benchmarks.push({
        productName: product.name,
        userPrice: Math.round(userAvg),
        avgPrice: Math.round(Number(row.avg_price)),
        minPrice: Number(row.min_price),
        maxPrice: Number(row.max_price),
        sampleSize: Number(row.count),
        currency: 'USD',
      })
    }
  }
  
  return benchmarks
}
