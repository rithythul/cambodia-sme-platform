import { prisma } from '@/lib/db'
import { CreateContactSchema, type CreateContact } from '../schemas/contact'

/**
 * Validates input with Zod and creates a Contact record in the database.
 */
export async function createContact(data: CreateContact, orgId: string) {
  const validated = CreateContactSchema.parse(data)

  return prisma.contact.create({
    data: {
      name: validated.name,
      phone: validated.phone ?? null,
      type: validated.type,
      paymentTerms: validated.paymentTerms ?? null,
      notes: validated.notes ?? null,
      orgId,
    },
  })
}

/**
 * Returns all contacts for an org, optionally filtered by type.
 */
export async function getContacts(orgId: string, type?: 'supplier' | 'buyer' | 'both') {
  const where: Record<string, unknown> = { orgId }

  if (type) {
    where.type = type
  }

  return prisma.contact.findMany({
    where,
    orderBy: { name: 'asc' },
  })
}

/**
 * Returns a single contact by id, verifying org ownership.
 * Returns null if not found or belongs to a different org.
 */
export async function getContactById(id: string, orgId: string) {
  return prisma.contact.findFirst({
    where: { id, orgId },
  })
}
