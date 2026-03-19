import { prisma } from '@/lib/db'
import { CreateOrderSchema, UpdateOrderStatusSchema, type CreateOrder } from '../schemas/order'

/**
 * Validates input with Zod, calculates totalCents from items, and creates an Order with items.
 */
export async function createOrder(data: CreateOrder, orgId: string) {
  const validated = CreateOrderSchema.parse(data)

  const totalCents = validated.items.reduce(
    (sum, item) => sum + item.quantity * item.unitPriceCents,
    0,
  )

  return prisma.order.create({
    data: {
      type: validated.type,
      currency: validated.currency,
      contactId: validated.contactId ?? null,
      totalCents,
      orgId,
      items: {
        create: validated.items.map((item) => ({
          description: item.description,
          quantity: item.quantity,
          unitPriceCents: item.unitPriceCents,
        })),
      },
    },
    include: {
      contact: true,
      items: true,
    },
  })
}

/**
 * Returns all orders for an org, with contact and items included.
 */
export async function getOrders(orgId: string) {
  return prisma.order.findMany({
    where: { orgId },
    include: {
      contact: true,
      items: true,
    },
    orderBy: { createdAt: 'desc' },
  })
}

/**
 * Updates order status, verifying org ownership. Throws if not found.
 */
export async function updateOrderStatus(id: string, status: string, orgId: string) {
  const validated = UpdateOrderStatusSchema.parse({ status })

  const existing = await prisma.order.findFirst({
    where: { id, orgId },
  })

  if (!existing) {
    throw new Error('Order not found or access denied')
  }

  return prisma.order.update({
    where: { id },
    data: { status: validated.status },
  })
}
