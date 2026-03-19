import { prisma } from '@/lib/db'
import { CreateInvoiceSchema, UpdateInvoiceStatusSchema, type CreateInvoice } from '../schemas/invoice'

/**
 * Validates input with Zod and creates an Invoice.
 */
export async function createInvoice(data: CreateInvoice, orgId: string) {
  const validated = CreateInvoiceSchema.parse(data)

  return prisma.invoice.create({
    data: {
      totalCents: validated.totalCents,
      currency: validated.currency,
      contactId: validated.contactId ?? null,
      orderId: validated.orderId ?? null,
      dueDate: validated.dueDate ?? null,
      orgId,
    },
    include: {
      contact: true,
      order: {
        include: {
          items: true,
        },
      },
    },
  })
}

/**
 * Returns all invoices for an org, with contact and order included.
 */
export async function getInvoices(orgId: string) {
  return prisma.invoice.findMany({
    where: { orgId },
    include: {
      contact: true,
      order: true,
    },
    orderBy: { createdAt: 'desc' },
  })
}

/**
 * Updates invoice status, verifying org ownership. Throws if not found.
 */
export async function updateInvoiceStatus(id: string, status: string, orgId: string) {
  const validated = UpdateInvoiceStatusSchema.parse({ status })

  const existing = await prisma.invoice.findFirst({
    where: { id, orgId },
  })

  if (!existing) {
    throw new Error('Invoice not found or access denied')
  }

  return prisma.invoice.update({
    where: { id },
    data: { status: validated.status },
  })
}

/**
 * Returns a single invoice by id with contact, order, and order items.
 */
export async function getInvoiceById(id: string, orgId: string) {
  const invoice = await prisma.invoice.findFirst({
    where: { id, orgId },
    include: {
      contact: true,
      order: {
        include: {
          items: true,
        },
      },
    },
  })

  if (!invoice) {
    throw new Error('Invoice not found or access denied')
  }

  return invoice
}
