# Plan 2: Core Business — Bookkeeping + Inventory/Processing

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the two core business modules that give the app its primary value: transaction bookkeeping with dual-currency support, and inventory management with agro-processing batch tracking.

**Architecture:** Module-based services under `src/modules/`. Each module has its own service layer, Zod schemas, API routes, and React components. Services contain business logic; API routes are thin wrappers. All money stored as integer cents.

**Tech Stack:** Next.js 16, TypeScript, Prisma, Zod, Tailwind + shadcn/ui, Vitest

**Spec:** `docs/designs/cambodia-sme-platform.md`
**Depends on:** Plan 1 (Foundation) — complete

---

## File Structure

```
src/
├── modules/
│   ├── bookkeeping/
│   │   ├── schemas/
│   │   │   └── transaction.ts          # Zod schemas for transaction CRUD
│   │   ├── services/
│   │   │   └── transaction.service.ts  # Transaction business logic
│   │   └── components/
│   │       ├── transaction-form.tsx    # Create/edit transaction form
│   │       ├── transaction-list.tsx    # Transaction list with filters
│   │       └── pnl-summary.tsx        # Profit & Loss summary card
│   ├── inventory/
│   │   ├── schemas/
│   │   │   ├── product.ts             # Zod schemas for product CRUD
│   │   │   └── batch.ts              # Zod schemas for processing batch
│   │   ├── services/
│   │   │   ├── product.service.ts     # Product + stock management
│   │   │   └── batch.service.ts       # Processing batch logic
│   │   └── components/
│   │       ├── product-form.tsx       # Add/edit product
│   │       ├── product-list.tsx       # Product grid with stock levels
│   │       ├── batch-form.tsx         # Create processing batch
│   │       └── batch-list.tsx         # Batch history with ratios
├── app/
│   └── [locale]/
│       ├── business/
│       │   ├── page.tsx               # Business hub (tabs: transactions, inventory)
│       │   ├── transactions/
│       │   │   ├── page.tsx           # Transaction list page
│       │   │   └── new/page.tsx       # New transaction page
│       │   ├── inventory/
│       │   │   ├── page.tsx           # Product list page
│       │   │   └── new/page.tsx       # New product page
│       │   └── processing/
│       │       ├── page.tsx           # Batch list page
│       │       └── new/page.tsx       # New batch page
│       └── api/
│           ├── transactions/
│           │   └── route.ts           # GET list, POST create
│           ├── products/
│           │   └── route.ts           # GET list, POST create
│           └── batches/
│               └── route.ts           # GET list, POST create
tests/
├── unit/
│   ├── transaction-service.test.ts
│   ├── product-service.test.ts
│   └── batch-service.test.ts
```

---

## Task 1: Transaction Schemas + Service

**Files:**
- Create: `src/modules/bookkeeping/schemas/transaction.ts`
- Create: `src/modules/bookkeeping/services/transaction.service.ts`
- Create: `tests/unit/transaction-service.test.ts`

- [ ] **Step 1: Write transaction Zod schemas**

Create `src/modules/bookkeeping/schemas/transaction.ts`:
```typescript
import { z } from 'zod'

export const CreateTransactionSchema = z.object({
  type: z.enum(['income', 'expense']),
  amountCents: z.number().int().positive('Amount must be positive'),
  currency: z.enum(['USD', 'KHR']),
  exchangeRate: z.number().positive().optional(),
  description: z.string().max(500).optional(),
  date: z.coerce.date().default(() => new Date()),
  categoryId: z.string().optional(),
  accountId: z.string().optional(),
  contactId: z.string().optional(),
})

export type CreateTransaction = z.infer<typeof CreateTransactionSchema>

export const TransactionFilterSchema = z.object({
  type: z.enum(['income', 'expense']).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  categoryId: z.string().optional(),
  contactId: z.string().optional(),
  limit: z.number().int().min(1).max(100).default(50),
  offset: z.number().int().min(0).default(0),
})

export type TransactionFilter = z.infer<typeof TransactionFilterSchema>
```

- [ ] **Step 2: Write failing tests for transaction service**

Create `tests/unit/transaction-service.test.ts`:
```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createTransaction, getTransactions, getPnlSummary } from '@/modules/bookkeeping/services/transaction.service'

// Mock Prisma
vi.mock('@/lib/db', () => ({
  prisma: {
    transaction: {
      create: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
      aggregate: vi.fn(),
    },
    account: {
      update: vi.fn(),
    },
    $transaction: vi.fn((fn: any) => fn({
      transaction: {
        create: vi.fn().mockResolvedValue({
          id: 'tx-1',
          type: 'income',
          amountCents: 5000,
          currency: 'USD',
          orgId: 'org-1',
        }),
      },
      account: {
        update: vi.fn(),
      },
    })),
  },
}))

describe('transaction service', () => {
  describe('createTransaction', () => {
    it('creates a transaction with valid data', async () => {
      const result = await createTransaction({
        type: 'income',
        amountCents: 5000,
        currency: 'USD',
        description: 'Rice sale',
      }, 'org-1')

      expect(result).toBeDefined()
      expect(result.id).toBe('tx-1')
    })

    it('rejects negative amounts', async () => {
      await expect(
        createTransaction({
          type: 'income',
          amountCents: -100,
          currency: 'USD',
        }, 'org-1')
      ).rejects.toThrow()
    })
  })

  describe('getPnlSummary', () => {
    it('calculates income minus expenses', () => {
      const summary = getPnlSummary(
        [
          { type: 'income', amountCents: 10000, currency: 'USD' },
          { type: 'income', amountCents: 5000, currency: 'USD' },
          { type: 'expense', amountCents: 3000, currency: 'USD' },
        ] as any
      )

      expect(summary.totalIncomeCents).toBe(15000)
      expect(summary.totalExpenseCents).toBe(3000)
      expect(summary.netProfitCents).toBe(12000)
    })

    it('handles empty transactions', () => {
      const summary = getPnlSummary([])
      expect(summary.totalIncomeCents).toBe(0)
      expect(summary.totalExpenseCents).toBe(0)
      expect(summary.netProfitCents).toBe(0)
    })
  })
})
```

- [ ] **Step 3: Run tests to verify they fail**

```bash
bunx vitest run tests/unit/transaction-service.test.ts
```

- [ ] **Step 4: Implement transaction service**

Create `src/modules/bookkeeping/services/transaction.service.ts`:
```typescript
import { prisma } from '@/lib/db'
import { CreateTransactionSchema, TransactionFilterSchema } from '../schemas/transaction'
import type { CreateTransaction, TransactionFilter } from '../schemas/transaction'

export async function createTransaction(data: CreateTransaction, orgId: string) {
  const validated = CreateTransactionSchema.parse(data)

  return prisma.$transaction(async (tx: any) => {
    const transaction = await tx.transaction.create({
      data: {
        ...validated,
        orgId,
      },
    })

    // Update account balance if accountId provided
    if (validated.accountId) {
      const delta = validated.type === 'income'
        ? validated.amountCents
        : -validated.amountCents

      await tx.account.update({
        where: { id: validated.accountId },
        data: { balanceCents: { increment: delta } },
      })
    }

    return transaction
  })
}

export async function getTransactions(orgId: string, filters?: TransactionFilter) {
  const validated = TransactionFilterSchema.parse(filters || {})

  const where: any = { orgId }
  if (validated.type) where.type = validated.type
  if (validated.categoryId) where.categoryId = validated.categoryId
  if (validated.contactId) where.contactId = validated.contactId
  if (validated.startDate || validated.endDate) {
    where.date = {}
    if (validated.startDate) where.date.gte = validated.startDate
    if (validated.endDate) where.date.lte = validated.endDate
  }

  const [transactions, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      orderBy: { date: 'desc' },
      take: validated.limit,
      skip: validated.offset,
      include: { category: true, contact: true, account: true },
    }),
    prisma.transaction.count({ where }),
  ])

  return { transactions, total }
}

export function getPnlSummary(
  transactions: Array<{ type: string; amountCents: number; currency: string }>
) {
  let totalIncomeCents = 0
  let totalExpenseCents = 0

  for (const tx of transactions) {
    if (tx.type === 'income') {
      totalIncomeCents += tx.amountCents
    } else {
      totalExpenseCents += tx.amountCents
    }
  }

  return {
    totalIncomeCents,
    totalExpenseCents,
    netProfitCents: totalIncomeCents - totalExpenseCents,
  }
}
```

- [ ] **Step 5: Run tests**

```bash
bunx vitest run tests/unit/transaction-service.test.ts
```

- [ ] **Step 6: Commit**

```bash
git add src/modules/bookkeeping/ tests/unit/transaction-service.test.ts
git commit -m "feat: add transaction service with create, list, and P&L summary"
```

---

## Task 2: Transaction API Routes

**Files:**
- Create: `src/app/api/transactions/route.ts`

- [ ] **Step 1: Create transaction API routes**

Create `src/app/api/transactions/route.ts`:
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { createTransaction, getTransactions } from '@/modules/bookkeeping/services/transaction.service'
import { CreateTransactionSchema, TransactionFilterSchema } from '@/modules/bookkeeping/schemas/transaction'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const orgId = (session.user as any).orgId
  const searchParams = Object.fromEntries(req.nextUrl.searchParams)

  try {
    const filters = TransactionFilterSchema.parse({
      ...searchParams,
      limit: searchParams.limit ? Number(searchParams.limit) : undefined,
      offset: searchParams.offset ? Number(searchParams.offset) : undefined,
    })
    const result = await getTransactions(orgId, filters)
    return NextResponse.json(result)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const orgId = (session.user as any).orgId
  const body = await req.json()

  try {
    const transaction = await createTransaction(body, orgId)
    return NextResponse.json(transaction, { status: 201 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}
```

- [ ] **Step 2: Verify build**

```bash
bun run build
```

- [ ] **Step 3: Commit**

```bash
git add src/app/api/transactions/
git commit -m "feat: add transaction API routes (GET list, POST create)"
```

---

## Task 3: Product Schemas + Service

**Files:**
- Create: `src/modules/inventory/schemas/product.ts`
- Create: `src/modules/inventory/services/product.service.ts`
- Create: `tests/unit/product-service.test.ts`

- [ ] **Step 1: Write product Zod schemas**

Create `src/modules/inventory/schemas/product.ts`:
```typescript
import { z } from 'zod'

export const CreateProductSchema = z.object({
  name: z.string().min(1).max(200),
  type: z.enum(['raw_material', 'finished_good']),
  unit: z.enum(['kg', 'ton', 'bag', 'piece', 'liter']),
  currentStock: z.number().int().min(0).default(0),
  reorderLevel: z.number().int().min(0).optional(),
})

export type CreateProduct = z.infer<typeof CreateProductSchema>

export const StockMovementSchema = z.object({
  type: z.enum(['in', 'out', 'adjustment', 'waste']),
  quantity: z.number().int().positive(),
  productId: z.string(),
  transactionId: z.string().optional(),
  batchId: z.string().optional(),
})

export type StockMovement = z.infer<typeof StockMovementSchema>
```

- [ ] **Step 2: Write failing tests**

Create `tests/unit/product-service.test.ts`:
```typescript
import { describe, it, expect, vi } from 'vitest'
import { adjustStock, checkLowStock } from '@/modules/inventory/services/product.service'

vi.mock('@/lib/db', () => ({
  prisma: {
    product: {
      create: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn(),
    },
    stockMovement: {
      create: vi.fn(),
    },
    $transaction: vi.fn((fn: any) => fn({
      product: {
        update: vi.fn().mockResolvedValue({ id: 'p-1', currentStock: 150 }),
      },
      stockMovement: {
        create: vi.fn().mockResolvedValue({ id: 'sm-1' }),
      },
    })),
  },
}))

describe('product service', () => {
  describe('adjustStock', () => {
    it('increases stock on "in" movement', async () => {
      const result = await adjustStock({
        type: 'in',
        quantity: 100,
        productId: 'p-1',
      }, 'org-1')

      expect(result.currentStock).toBe(150)
    })
  })

  describe('checkLowStock', () => {
    it('returns products below reorder level', () => {
      const products = [
        { id: '1', name: 'Rice', currentStock: 5, reorderLevel: 10 },
        { id: '2', name: 'Cashew', currentStock: 50, reorderLevel: 20 },
        { id: '3', name: 'Cassava', currentStock: 3, reorderLevel: null },
      ] as any

      const lowStock = checkLowStock(products)
      expect(lowStock).toHaveLength(1)
      expect(lowStock[0].name).toBe('Rice')
    })

    it('returns empty array when no products are low', () => {
      const products = [
        { id: '1', name: 'Rice', currentStock: 50, reorderLevel: 10 },
      ] as any

      expect(checkLowStock(products)).toHaveLength(0)
    })
  })
})
```

- [ ] **Step 3: Run tests to verify they fail**

```bash
bunx vitest run tests/unit/product-service.test.ts
```

- [ ] **Step 4: Implement product service**

Create `src/modules/inventory/services/product.service.ts`:
```typescript
import { prisma } from '@/lib/db'
import { CreateProductSchema, StockMovementSchema } from '../schemas/product'
import type { CreateProduct, StockMovement } from '../schemas/product'

export async function createProduct(data: CreateProduct, orgId: string) {
  const validated = CreateProductSchema.parse(data)
  return prisma.product.create({
    data: { ...validated, orgId },
  })
}

export async function getProducts(orgId: string) {
  return prisma.product.findMany({
    where: { orgId },
    orderBy: { name: 'asc' },
  })
}

export async function adjustStock(data: StockMovement, orgId: string) {
  const validated = StockMovementSchema.parse(data)

  return prisma.$transaction(async (tx: any) => {
    const delta = validated.type === 'in' || validated.type === 'adjustment'
      ? validated.quantity
      : -validated.quantity

    const product = await tx.product.update({
      where: { id: validated.productId },
      data: { currentStock: { increment: delta } },
    })

    await tx.stockMovement.create({
      data: {
        type: validated.type,
        quantity: validated.quantity,
        productId: validated.productId,
        transactionId: validated.transactionId,
        batchId: validated.batchId,
        orgId,
      },
    })

    return product
  })
}

export function checkLowStock(
  products: Array<{ id: string; name: string; currentStock: number; reorderLevel: number | null }>
) {
  return products.filter(p =>
    p.reorderLevel !== null && p.currentStock < p.reorderLevel
  )
}
```

- [ ] **Step 5: Run tests**

```bash
bunx vitest run tests/unit/product-service.test.ts
```

- [ ] **Step 6: Commit**

```bash
git add src/modules/inventory/ tests/unit/product-service.test.ts
git commit -m "feat: add product service with stock adjustment and low stock detection"
```

---

## Task 4: Processing Batch Schemas + Service

**Files:**
- Create: `src/modules/inventory/schemas/batch.ts`
- Create: `src/modules/inventory/services/batch.service.ts`
- Create: `tests/unit/batch-service.test.ts`

- [ ] **Step 1: Write batch Zod schemas**

Create `src/modules/inventory/schemas/batch.ts`:
```typescript
import { z } from 'zod'

const BatchItemSchema = z.object({
  productId: z.string(),
  quantity: z.number().int().positive(),
})

export const CreateBatchSchema = z.object({
  name: z.string().max(200).optional(),
  date: z.coerce.date().default(() => new Date()),
  inputs: z.array(BatchItemSchema).min(1, 'At least one input required'),
  outputs: z.array(BatchItemSchema).min(1, 'At least one output required'),
  notes: z.string().max(1000).optional(),
})

export type CreateBatch = z.infer<typeof CreateBatchSchema>
```

- [ ] **Step 2: Write failing tests**

Create `tests/unit/batch-service.test.ts`:
```typescript
import { describe, it, expect, vi } from 'vitest'
import { calculateConversionRatio, calculateWastePercent } from '@/modules/inventory/services/batch.service'

describe('batch service', () => {
  describe('calculateConversionRatio', () => {
    it('calculates output/input ratio', () => {
      // 500kg paddy → 325kg milled rice = 0.65 ratio
      const ratio = calculateConversionRatio(500, 325)
      expect(ratio).toBeCloseTo(0.65)
    })

    it('handles zero input', () => {
      expect(calculateConversionRatio(0, 100)).toBe(0)
    })
  })

  describe('calculateWastePercent', () => {
    it('calculates waste percentage', () => {
      // 500kg in, 325kg out = 35% waste
      const waste = calculateWastePercent(500, 325)
      expect(waste).toBeCloseTo(35)
    })

    it('returns 0 when no waste', () => {
      expect(calculateWastePercent(100, 100)).toBe(0)
    })

    it('handles zero input', () => {
      expect(calculateWastePercent(0, 0)).toBe(0)
    })
  })
})
```

- [ ] **Step 3: Run tests to verify they fail**

```bash
bunx vitest run tests/unit/batch-service.test.ts
```

- [ ] **Step 4: Implement batch service**

Create `src/modules/inventory/services/batch.service.ts`:
```typescript
import { prisma } from '@/lib/db'
import { CreateBatchSchema } from '../schemas/batch'
import type { CreateBatch } from '../schemas/batch'

export function calculateConversionRatio(totalInput: number, totalOutput: number): number {
  if (totalInput === 0) return 0
  return totalOutput / totalInput
}

export function calculateWastePercent(totalInput: number, totalOutput: number): number {
  if (totalInput === 0) return 0
  return ((totalInput - totalOutput) / totalInput) * 100
}

export async function createBatch(data: CreateBatch, orgId: string) {
  const validated = CreateBatchSchema.parse(data)

  const totalInputQty = validated.inputs.reduce((sum, i) => sum + i.quantity, 0)
  const totalOutputQty = validated.outputs.reduce((sum, o) => sum + o.quantity, 0)

  return prisma.$transaction(async (tx: any) => {
    // Create the batch
    const batch = await tx.processingBatch.create({
      data: {
        name: validated.name,
        date: validated.date,
        conversionRatio: calculateConversionRatio(totalInputQty, totalOutputQty),
        wastePercent: calculateWastePercent(totalInputQty, totalOutputQty),
        notes: validated.notes,
        orgId,
        inputs: {
          create: validated.inputs.map(i => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
        },
        outputs: {
          create: validated.outputs.map(o => ({
            productId: o.productId,
            quantity: o.quantity,
          })),
        },
      },
      include: { inputs: true, outputs: true },
    })

    // Deduct input stock
    for (const input of validated.inputs) {
      await tx.product.update({
        where: { id: input.productId },
        data: { currentStock: { decrement: input.quantity } },
      })
      await tx.stockMovement.create({
        data: {
          type: 'out',
          quantity: input.quantity,
          productId: input.productId,
          batchId: batch.id,
          orgId,
        },
      })
    }

    // Add output stock
    for (const output of validated.outputs) {
      await tx.product.update({
        where: { id: output.productId },
        data: { currentStock: { increment: output.quantity } },
      })
      await tx.stockMovement.create({
        data: {
          type: 'in',
          quantity: output.quantity,
          productId: output.productId,
          batchId: batch.id,
          orgId,
        },
      })
    }

    return batch
  })
}

export async function getBatches(orgId: string) {
  return prisma.processingBatch.findMany({
    where: { orgId },
    orderBy: { date: 'desc' },
    include: {
      inputs: { include: { product: true } },
      outputs: { include: { product: true } },
    },
  })
}
```

- [ ] **Step 5: Run tests**

```bash
bunx vitest run tests/unit/batch-service.test.ts
```

- [ ] **Step 6: Commit**

```bash
git add src/modules/inventory/schemas/batch.ts src/modules/inventory/services/batch.service.ts tests/unit/batch-service.test.ts
git commit -m "feat: add processing batch service with conversion ratio and waste tracking"
```

---

## Task 5: Product + Batch API Routes

**Files:**
- Create: `src/app/api/products/route.ts`
- Create: `src/app/api/batches/route.ts`

- [ ] **Step 1: Create product API routes**

Create `src/app/api/products/route.ts`:
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { createProduct, getProducts } from '@/modules/inventory/services/product.service'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const orgId = (session.user as any).orgId
  const products = await getProducts(orgId)
  return NextResponse.json(products)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const orgId = (session.user as any).orgId
  const body = await req.json()
  try {
    const product = await createProduct(body, orgId)
    return NextResponse.json(product, { status: 201 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}
```

- [ ] **Step 2: Create batch API routes**

Create `src/app/api/batches/route.ts`:
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { createBatch, getBatches } from '@/modules/inventory/services/batch.service'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const orgId = (session.user as any).orgId
  const batches = await getBatches(orgId)
  return NextResponse.json(batches)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const orgId = (session.user as any).orgId
  const body = await req.json()
  try {
    const batch = await createBatch(body, orgId)
    return NextResponse.json(batch, { status: 201 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}
```

- [ ] **Step 3: Verify build**

```bash
bun run build
```

- [ ] **Step 4: Commit**

```bash
git add src/app/api/products/ src/app/api/batches/
git commit -m "feat: add product and batch API routes"
```

---

## Task 6: i18n — Add Business Module Translations

**Files:**
- Modify: `src/messages/en.json`, `src/messages/km.json`, `src/messages/zh.json`

- [ ] **Step 1: Add business module translations to all 3 files**

Add these sections to each JSON file:

English (`en.json`):
```json
"business": {
  "title": "Business",
  "transactions": "Transactions",
  "inventory": "Inventory",
  "processing": "Processing"
},
"transactions": {
  "title": "Transactions",
  "new": "New Transaction",
  "income": "Income",
  "expense": "Expense",
  "amount": "Amount",
  "currency": "Currency",
  "category": "Category",
  "description": "Description",
  "date": "Date",
  "contact": "Contact",
  "noTransactions": "No transactions yet",
  "pnl": "Profit & Loss",
  "totalIncome": "Total Income",
  "totalExpense": "Total Expenses",
  "netProfit": "Net Profit"
},
"inventory": {
  "title": "Inventory",
  "newProduct": "New Product",
  "name": "Product Name",
  "type": "Type",
  "rawMaterial": "Raw Material",
  "finishedGood": "Finished Good",
  "unit": "Unit",
  "currentStock": "Current Stock",
  "reorderLevel": "Reorder Level",
  "lowStock": "Low Stock"
},
"processing": {
  "title": "Processing",
  "newBatch": "New Batch",
  "batchName": "Batch Name",
  "inputs": "Inputs",
  "outputs": "Outputs",
  "conversionRatio": "Conversion Ratio",
  "wastePercent": "Waste %",
  "notes": "Notes"
}
```

Khmer (`km.json`):
```json
"business": {
  "title": "អាជីវកម្ម",
  "transactions": "ប្រតិបត្តិការ",
  "inventory": "សារពើភ័ណ្ឌ",
  "processing": "ផលិតកម្ម"
},
"transactions": {
  "title": "ប្រតិបត្តិការ",
  "new": "ប្រតិបត្តិការថ្មី",
  "income": "ចំណូល",
  "expense": "ចំណាយ",
  "amount": "ចំនួនទឹកប្រាក់",
  "currency": "រូបិយប័ណ្ណ",
  "category": "ប្រភេទ",
  "description": "ការពិពណ៌នា",
  "date": "កាលបរិច្ឆេទ",
  "contact": "ទំនាក់ទំនង",
  "noTransactions": "មិនទាន់មានប្រតិបត្តិការ",
  "pnl": "ចំណេញ និង ខាត",
  "totalIncome": "ចំណូលសរុប",
  "totalExpense": "ចំណាយសរុប",
  "netProfit": "ចំណេញសុទ្ធ"
},
"inventory": {
  "title": "សារពើភ័ណ្ឌ",
  "newProduct": "ផលិតផលថ្មី",
  "name": "ឈ្មោះផលិតផល",
  "type": "ប្រភេទ",
  "rawMaterial": "វត្ថុធាតុដើម",
  "finishedGood": "ផលិតផលសម្រេច",
  "unit": "ឯកតា",
  "currentStock": "ស្តុកបច្ចុប្បន្ន",
  "reorderLevel": "កម្រិតបញ្ជាទិញឡើងវិញ",
  "lowStock": "ស្តុកទាប"
},
"processing": {
  "title": "ផលិតកម្ម",
  "newBatch": "បាច់ថ្មី",
  "batchName": "ឈ្មោះបាច់",
  "inputs": "វត្ថុធាតុចូល",
  "outputs": "ផលិតផលចេញ",
  "conversionRatio": "អត្រាបំលែង",
  "wastePercent": "ភាគរយកាកសំណល់",
  "notes": "កំណត់ចំណាំ"
}
```

Chinese (`zh.json`):
```json
"business": {
  "title": "业务",
  "transactions": "交易",
  "inventory": "库存",
  "processing": "加工"
},
"transactions": {
  "title": "交易",
  "new": "新交易",
  "income": "收入",
  "expense": "支出",
  "amount": "金额",
  "currency": "货币",
  "category": "类别",
  "description": "描述",
  "date": "日期",
  "contact": "联系人",
  "noTransactions": "暂无交易",
  "pnl": "损益",
  "totalIncome": "总收入",
  "totalExpense": "总支出",
  "netProfit": "净利润"
},
"inventory": {
  "title": "库存",
  "newProduct": "新产品",
  "name": "产品名称",
  "type": "类型",
  "rawMaterial": "原材料",
  "finishedGood": "成品",
  "unit": "单位",
  "currentStock": "当前库存",
  "reorderLevel": "补货水平",
  "lowStock": "库存不足"
},
"processing": {
  "title": "加工",
  "newBatch": "新批次",
  "batchName": "批次名称",
  "inputs": "投入",
  "outputs": "产出",
  "conversionRatio": "转化率",
  "wastePercent": "废料比例",
  "notes": "备注"
}
```

- [ ] **Step 2: Commit**

```bash
git add src/messages/
git commit -m "feat: add business module translations (KH/EN/ZH)"
```

---

## Task 7: Business UI Pages

**Files:**
- Create: `src/modules/bookkeeping/components/transaction-form.tsx`
- Create: `src/modules/bookkeeping/components/transaction-list.tsx`
- Create: `src/modules/bookkeeping/components/pnl-summary.tsx`
- Create: `src/modules/inventory/components/product-form.tsx`
- Create: `src/modules/inventory/components/product-list.tsx`
- Create: `src/modules/inventory/components/batch-form.tsx`
- Create: `src/modules/inventory/components/batch-list.tsx`
- Create: `src/app/[locale]/business/page.tsx`
- Create: `src/app/[locale]/business/transactions/page.tsx`
- Create: `src/app/[locale]/business/transactions/new/page.tsx`
- Create: `src/app/[locale]/business/inventory/page.tsx`
- Create: `src/app/[locale]/business/inventory/new/page.tsx`
- Create: `src/app/[locale]/business/processing/page.tsx`
- Create: `src/app/[locale]/business/processing/new/page.tsx`

This is a large UI task. The components should use shadcn/ui, the translations from Task 6, the CurrencyDisplay component from Plan 1, and the EmptyState component for empty lists.

- [ ] **Step 1: Create all module components**

Each component is a client component using `useTranslations`. Forms use shadcn Input, Button, Label, Card. Lists use Card layouts with CurrencyDisplay for amounts.

Key patterns:
- Transaction form: type toggle (income/expense), amount input, currency selector, description, date
- Transaction list: filtered list with date, type badge, amount, category
- P&L summary: 3 cards (income, expenses, net profit) with CurrencyDisplay
- Product form: name, type (raw/finished), unit selector, reorder level
- Product list: grid of product cards with stock level indicator
- Batch form: select inputs (products + quantities), select outputs, auto-calculate ratio
- Batch list: cards showing input→output with conversion ratio and waste %

- [ ] **Step 2: Create all page routes**

Business hub page with tabs linking to transactions, inventory, processing.
Each sub-section has a list page and a new/create page.

- [ ] **Step 3: Verify build**

```bash
bun run build
```

- [ ] **Step 4: Commit**

```bash
git add src/modules/bookkeeping/components/ src/modules/inventory/components/ src/app/\[locale\]/business/
git commit -m "feat: add business UI pages for transactions, inventory, and processing"
```

---

## Task 8: Final Verification

- [ ] **Step 1: Run all tests**

```bash
bunx vitest run
```

- [ ] **Step 2: Verify build**

```bash
bun run build
```

- [ ] **Step 3: Commit if needed**

```bash
git add -A && git commit -m "chore: Plan 2 complete — bookkeeping + inventory + processing"
```
