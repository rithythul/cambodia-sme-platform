import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createContact, getContacts, getContactById } from '@/modules/suppliers/services/contact.service'

// Mock Prisma
vi.mock('@/lib/db', () => ({
  prisma: {
    contact: {
      create: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
    },
  },
}))

import { prisma } from '@/lib/db'

const mockContact = {
  id: 'contact_1',
  name: 'Angkor Supplies Co.',
  phone: '+855 12 345 678',
  type: 'supplier',
  paymentTerms: 'Net 30',
  notes: 'Reliable rice supplier',
  orgId: 'org_1',
}

describe('Contact Service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('createContact', () => {
    it('creates a contact with valid data and returns it', async () => {
      const mockCreate = vi.mocked(prisma.contact.create)
      mockCreate.mockResolvedValue(mockContact as any)

      const result = await createContact(
        {
          name: 'Angkor Supplies Co.',
          phone: '+855 12 345 678',
          type: 'supplier',
          paymentTerms: 'Net 30',
          notes: 'Reliable rice supplier',
        },
        'org_1',
      )

      expect(mockCreate).toHaveBeenCalledOnce()
      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            name: 'Angkor Supplies Co.',
            type: 'supplier',
            orgId: 'org_1',
          }),
        }),
      )
      expect(result).toEqual(mockContact)
    })

    it('rejects empty name (Zod validation)', async () => {
      await expect(
        createContact(
          {
            name: '',
            type: 'supplier',
          },
          'org_1',
        ),
      ).rejects.toThrow()
    })

    it('rejects invalid type (Zod validation)', async () => {
      await expect(
        createContact(
          {
            name: 'Test',
            type: 'vendor' as any,
          },
          'org_1',
        ),
      ).rejects.toThrow()
    })

    it('creates a buyer contact', async () => {
      const buyerContact = { ...mockContact, type: 'buyer', id: 'contact_2' }
      const mockCreate = vi.mocked(prisma.contact.create)
      mockCreate.mockResolvedValue(buyerContact as any)

      const result = await createContact(
        { name: 'Phnom Penh Market', type: 'buyer' },
        'org_1',
      )

      expect(result.type).toBe('buyer')
    })

    it('creates a both-type contact', async () => {
      const bothContact = { ...mockContact, type: 'both', id: 'contact_3' }
      const mockCreate = vi.mocked(prisma.contact.create)
      mockCreate.mockResolvedValue(bothContact as any)

      const result = await createContact(
        { name: 'Siem Reap Trading', type: 'both' },
        'org_1',
      )

      expect(result.type).toBe('both')
    })
  })

  describe('getContacts', () => {
    it('returns all contacts for an org when no type filter', async () => {
      const mockFindMany = vi.mocked(prisma.contact.findMany)
      mockFindMany.mockResolvedValue([mockContact] as any)

      const result = await getContacts('org_1')

      expect(mockFindMany).toHaveBeenCalledOnce()
      expect(mockFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ orgId: 'org_1' }),
        }),
      )
      expect(result).toHaveLength(1)
    })

    it('filters by type when provided', async () => {
      const mockFindMany = vi.mocked(prisma.contact.findMany)
      mockFindMany.mockResolvedValue([mockContact] as any)

      await getContacts('org_1', 'supplier')

      expect(mockFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            orgId: 'org_1',
            type: 'supplier',
          }),
        }),
      )
    })

    it('returns all when no type filter is passed', async () => {
      const contacts = [
        mockContact,
        { ...mockContact, id: 'contact_2', type: 'buyer' },
      ]
      const mockFindMany = vi.mocked(prisma.contact.findMany)
      mockFindMany.mockResolvedValue(contacts as any)

      const result = await getContacts('org_1')

      // Where clause should NOT include type when not filtering
      expect(mockFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { orgId: 'org_1' },
        }),
      )
      expect(result).toHaveLength(2)
    })

    it('filters by buyer type', async () => {
      const buyerContact = { ...mockContact, id: 'contact_2', type: 'buyer' }
      const mockFindMany = vi.mocked(prisma.contact.findMany)
      mockFindMany.mockResolvedValue([buyerContact] as any)

      await getContacts('org_1', 'buyer')

      expect(mockFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ type: 'buyer' }),
        }),
      )
    })
  })

  describe('getContactById', () => {
    it('returns a contact by id for the correct org', async () => {
      const mockFindFirst = vi.mocked(prisma.contact.findFirst)
      mockFindFirst.mockResolvedValue(mockContact as any)

      const result = await getContactById('contact_1', 'org_1')

      expect(mockFindFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'contact_1', orgId: 'org_1' },
        }),
      )
      expect(result).toEqual(mockContact)
    })

    it('returns null when contact does not exist', async () => {
      const mockFindFirst = vi.mocked(prisma.contact.findFirst)
      mockFindFirst.mockResolvedValue(null)

      const result = await getContactById('nonexistent', 'org_1')

      expect(result).toBeNull()
    })

    it('returns null when contact belongs to a different org', async () => {
      const mockFindFirst = vi.mocked(prisma.contact.findFirst)
      mockFindFirst.mockResolvedValue(null)

      const result = await getContactById('contact_1', 'org_2')

      expect(mockFindFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'contact_1', orgId: 'org_2' },
        }),
      )
      expect(result).toBeNull()
    })
  })
})
