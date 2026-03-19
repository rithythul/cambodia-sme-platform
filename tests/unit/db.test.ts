import { describe, it, expect } from 'vitest'

describe('db module', () => {
  it('exports a prisma client', async () => {
    const { prisma } = await import('@/lib/db')
    expect(prisma).toBeDefined()
    expect(typeof prisma.$connect).toBe('function')
  })
})
