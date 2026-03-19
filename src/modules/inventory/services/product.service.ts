import { prisma } from '@/lib/db'
import {
  CreateProductSchema,
  StockMovementSchema,
  type CreateProduct,
  type StockMovement,
} from '../schemas/product'

/**
 * Validates input with Zod and creates a Product record in the database.
 */
export async function createProduct(data: CreateProduct, orgId: string) {
  const validated = CreateProductSchema.parse(data)

  return prisma.product.create({
    data: {
      name: validated.name,
      type: validated.type,
      unit: validated.unit,
      currentStock: validated.currentStock,
      reorderLevel: validated.reorderLevel ?? null,
      orgId,
    },
  })
}

/**
 * Returns all products for the given org, ordered by name ascending.
 */
export async function getProducts(orgId: string) {
  return prisma.product.findMany({
    where: { orgId },
    orderBy: { name: 'asc' },
  })
}

/**
 * Validates a stock movement, updates the product's currentStock, and
 * records a StockMovement entry — all inside a single Prisma $transaction.
 *
 * 'in' and 'adjustment' increment stock; 'out' and 'waste' decrement stock.
 */
export async function adjustStock(data: StockMovement, orgId: string) {
  const validated = StockMovementSchema.parse(data)

  const isIncrement = validated.type === 'in' || validated.type === 'adjustment'
  const delta = isIncrement ? validated.quantity : -validated.quantity

  return prisma.$transaction(async (tx) => {
    const updatedProduct = await tx.product.update({
      where: { id: validated.productId },
      data: { currentStock: { increment: delta } },
    })

    const movement = await tx.stockMovement.create({
      data: {
        type: validated.type,
        quantity: validated.quantity,
        productId: validated.productId,
        transactionId: validated.transactionId ?? null,
        batchId: validated.batchId ?? null,
        orgId,
      },
    })

    return { product: updatedProduct, movement }
  })
}

type ProductLike = { currentStock: number; reorderLevel: number | null }

/**
 * Pure function: returns products whose currentStock is below their reorderLevel.
 * Products with a null reorderLevel are ignored.
 */
export function checkLowStock<T extends ProductLike>(products: T[]): T[] {
  return products.filter(
    (p) => p.reorderLevel !== null && p.currentStock < p.reorderLevel,
  )
}
