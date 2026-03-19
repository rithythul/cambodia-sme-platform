# Plan 1: Foundation & Core Infrastructure

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Scaffold the Cambodia SME platform with auth, database, i18n, shared layout, and service layer — a working app shell that all modules plug into.

**Architecture:** Next.js App Router modular monolith. PostgreSQL with Prisma + RLS for multi-tenancy. next-intl for Khmer/English/Chinese. Phone OTP auth via NextAuth.js. Module boundaries enforced by directory structure.

**Tech Stack:** Next.js 15, TypeScript, Tailwind CSS, shadcn/ui, PostgreSQL, Prisma, NextAuth.js, next-intl, Zod, pg-boss, Vitest, Playwright

**Spec:** `docs/designs/cambodia-sme-platform.md`

**Related Plans:**
- Plan 2: Bookkeeping + Inventory (depends on this)
- Plan 3: Commerce (depends on Plan 2)
- Plan 4: AI Layer (depends on this)
- Plan 5: Intelligence & Growth (depends on Plans 2-4)
- Plan 6: Dashboard & Polish (depends on all)

---

## File Structure

```
cambodia-sme/
├── prisma/
│   ├── schema.prisma                    # Full DB schema + RLS policies
│   └── seed.ts                          # Seed data (categories, seasonal events)
├── src/
│   ├── app/
│   │   ├── [locale]/                    # i18n locale prefix
│   │   │   ├── layout.tsx               # Root layout with nav shell
│   │   │   ├── page.tsx                 # Dashboard placeholder
│   │   │   ├── auth/
│   │   │   │   ├── login/page.tsx       # KID OAuth login (redirect to KOOMPI ID)
│   │   │   │   └── callback/page.tsx    # OAuth callback handler
│   │   │   └── settings/
│   │   │       └── page.tsx             # Org settings placeholder
│   │   └── api/
│   │       ├── auth/[...nextauth]/route.ts   # NextAuth handler (KID OAuth provider)
│   │       └── health/route.ts              # Health check endpoint
│   ├── components/
│   │   ├── layout/
│   │   │   ├── sidebar.tsx              # Desktop sidebar nav
│   │   │   ├── bottom-nav.tsx           # Mobile bottom nav
│   │   │   ├── fab.tsx                  # Floating Action Button
│   │   │   └── header.tsx               # Top header with org name + new entry
│   │   ├── ui/                          # shadcn/ui components (generated)
│   │   └── shared/
│   │       ├── empty-state.tsx          # Reusable empty state component
│   │       ├── currency-display.tsx     # Dual currency formatter
│   │       └── locale-switcher.tsx      # Language switcher KH/EN/ZH
│   ├── lib/
│   │   ├── db.ts                        # Prisma client singleton
│   │   ├── auth.ts                      # NextAuth config (KID OAuth)
│   │   ├── i18n.ts                      # next-intl config
│   │   ├── money.ts                     # Integer money math utilities
│   │   └── schemas/
│   │       ├── org.ts                   # Organization Zod schema
│   │       ├── user.ts                  # User Zod schema
│   │       └── shared.ts               # Shared types (Currency, Locale, etc.)
│   ├── modules/                         # Module boundaries (empty for now)
│   │   ├── bookkeeping/
│   │   ├── inventory/
│   │   ├── suppliers/
│   │   ├── invoicing/
│   │   ├── finance/
│   │   └── ai/
│   ├── services/
│   │   └── notification.service.ts      # Telegram + SMS notification
│   └── messages/
│       ├── en.json                      # English translations
│       ├── km.json                      # Khmer translations
│       └── zh.json                      # Chinese translations
├── tests/
│   └── unit/
│       ├── money.test.ts               # Money math utilities
│       ├── schemas.test.ts             # Zod schema validation
│       └── db.test.ts                  # Prisma client singleton
├── .env.example
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── vitest.config.ts
├── playwright.config.ts
└── package.json
```

---

## Task 1: Project Scaffold

**Files:**
- Create: `package.json`, `next.config.ts`, `tailwind.config.ts`, `tsconfig.json`, `.env.example`, `.gitignore`

- [ ] **Step 1: Initialize Next.js project**

```bash
npx create-next-app@latest cambodia-sme --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
cd cambodia-sme
```

- [ ] **Step 2: Install core dependencies**

```bash
npm install @prisma/client next-auth @auth/prisma-adapter next-intl zod pg-boss @aws-sdk/client-s3 exceljs @react-pdf/renderer
npm install -D prisma vitest @vitejs/plugin-react @playwright/test @testing-library/react @testing-library/jest-dom
```

- [ ] **Step 3: Install and init shadcn/ui**

```bash
npx shadcn@latest init
npx shadcn@latest add button card input label dialog dropdown-menu sheet tabs toast avatar badge separator skeleton
```

- [ ] **Step 4: Create `.env.example`**

```env
# Database
DATABASE_URL="postgresql://user:pass@localhost:5432/cambodia_sme"
DATABASE_POOL_URL="postgresql://user:pass@localhost:6432/cambodia_sme"

# Auth (KID OAuth — register at https://dash.koompi.org)
NEXTAUTH_SECRET="change-me"
NEXTAUTH_URL="http://localhost:3000"
KID_CLIENT_ID=""
KID_CLIENT_SECRET=""

# AI
GOOGLE_GEMINI_API_KEY=""

# Storage
DO_SPACES_ENDPOINT=""
DO_SPACES_KEY=""
DO_SPACES_SECRET=""
DO_SPACES_BUCKET=""

# Telegram
TELEGRAM_BOT_TOKEN=""

# Google Speech-to-Text
GOOGLE_STT_API_KEY=""
```

- [ ] **Step 5: Configure Vitest**

Create `vitest.config.ts`:
```typescript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

Create `tests/setup.ts`:
```typescript
import '@testing-library/jest-dom/vitest'
```

- [ ] **Step 6: Configure Playwright**

Create `playwright.config.ts`:
```typescript
import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  webServer: {
    command: 'npm run dev',
    port: 3000,
    reuseExistingServer: !process.env.CI,
  },
  use: {
    baseURL: 'http://localhost:3000',
    locale: 'en',
  },
})
```

- [ ] **Step 7: Verify scaffold builds**

```bash
npm run build
```
Expected: Build succeeds with no errors.

- [ ] **Step 8: Commit**

```bash
git init && git add -A && git commit -m "chore: scaffold Next.js project with Tailwind, shadcn, Vitest, Playwright"
```

---

## Task 2: Database Schema + Prisma

**Files:**
- Create: `prisma/schema.prisma`, `src/lib/db.ts`

- [ ] **Step 1: Write failing test for Prisma client**

Create `tests/unit/db.test.ts`:
```typescript
import { describe, it, expect } from 'vitest'

describe('db module', () => {
  it('exports a prisma client', async () => {
    const { prisma } = await import('@/lib/db')
    expect(prisma).toBeDefined()
    expect(typeof prisma.$connect).toBe('function')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run tests/unit/db.test.ts
```
Expected: FAIL — module not found.

- [ ] **Step 3: Initialize Prisma and write schema**

```bash
npx prisma init
```

Write `prisma/schema.prisma`:
```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Currency {
  USD
  KHR
}

enum Locale {
  en
  km
  zh
}

enum UserRole {
  OWNER
  STAFF
  ACCOUNTANT
}

enum OrgIndustry {
  RICE_MILLING
  CASSAVA_PROCESSING
  CASHEW_PROCESSING
  RUBBER_PROCESSING
  PEPPER_PROCESSING
  FISH_PROCESSING
  GARMENT
  RETAIL
  FOOD_BEVERAGE
  SERVICES
  OTHER
}

enum SubscriptionTier {
  FREE
  PREMIUM
}

model Organization {
  id            String          @id @default(cuid())
  name          String
  industry      OrgIndustry
  baseCurrency  Currency        @default(USD)
  locale        Locale          @default(km)
  tier          SubscriptionTier @default(FREE)
  region        String?
  createdAt     DateTime        @default(now())
  updatedAt     DateTime        @updatedAt

  users         User[]
  transactions  Transaction[]
  products      Product[]
  contacts      Contact[]
  orders        Order[]
  invoices      Invoice[]
  categories    Category[]
  accounts      Account[]
  stockMovements StockMovement[]
  processingBatches ProcessingBatch[]
  financialReports FinancialReport[]
  loanScores    LoanReadinessScore[]
  chatHistories ChatHistory[]
  insights      Insight[]
  communityPosts CommunityPost[]
  streaks       Streak[]

  @@map("organizations")
}

model User {
  id            String    @id @default(cuid())
  phone         String?   @unique
  email         String?   @unique
  name          String
  role          UserRole  @default(OWNER)
  orgId         String
  org           Organization @relation(fields: [orgId], references: [id])
  createdAt     DateTime  @default(now())

  chatHistories ChatHistory[]
  streaks       Streak[]

  @@map("users")
}

model Account {
  id            String    @id @default(cuid())
  name          String
  type          String    // cash, aba, wing, other
  currency      Currency
  balanceCents  Int       @default(0)
  orgId         String
  org           Organization @relation(fields: [orgId], references: [id])

  transactions  Transaction[]

  @@map("accounts")
}

model Category {
  id            String    @id @default(cuid())
  name          String
  type          String    // income, expense
  isSystem      Boolean   @default(false)
  orgId         String
  org           Organization @relation(fields: [orgId], references: [id])

  transactions  Transaction[]

  @@map("categories")
}

model Transaction {
  id            String    @id @default(cuid())
  type          String    // income, expense
  amountCents   Int
  currency      Currency
  exchangeRate  Float?    // rate to base currency at time of entry
  description   String?
  receiptUrl    String?
  date          DateTime  @default(now())
  categoryId    String?
  category      Category? @relation(fields: [categoryId], references: [id])
  accountId     String?
  account       Account?  @relation(fields: [accountId], references: [id])
  contactId     String?
  contact       Contact?  @relation(fields: [contactId], references: [id])
  orgId         String
  org           Organization @relation(fields: [orgId], references: [id])
  createdAt     DateTime  @default(now())

  stockMovements StockMovement[]
  orderItems    OrderItem[]

  @@index([orgId, date])
  @@map("transactions")
}

model Product {
  id            String    @id @default(cuid())
  name          String
  type          String    // raw_material, finished_good
  unit          String    // kg, ton, bag, piece, liter
  currentStock  Int       @default(0) // in smallest unit
  reorderLevel  Int?
  orgId         String
  org           Organization @relation(fields: [orgId], references: [id])

  stockMovements   StockMovement[]
  batchInputs      BatchInput[]
  batchOutputs     BatchOutput[]

  @@map("products")
}

model StockMovement {
  id            String    @id @default(cuid())
  type          String    // in, out, adjustment, waste
  quantity      Int
  productId     String
  product       Product   @relation(fields: [productId], references: [id])
  transactionId String?
  transaction   Transaction? @relation(fields: [transactionId], references: [id])
  batchId       String?
  batch         ProcessingBatch? @relation(fields: [batchId], references: [id])
  orgId         String
  org           Organization @relation(fields: [orgId], references: [id])
  createdAt     DateTime  @default(now())

  @@index([orgId, createdAt])
  @@map("stock_movements")
}

model ProcessingBatch {
  id              String    @id @default(cuid())
  name            String?
  date            DateTime  @default(now())
  conversionRatio Float?    // calculated: output / input
  wastePercent    Float?
  notes           String?
  orgId           String
  org             Organization @relation(fields: [orgId], references: [id])
  createdAt       DateTime  @default(now())

  inputs          BatchInput[]
  outputs         BatchOutput[]
  stockMovements  StockMovement[]

  @@map("processing_batches")
}

model BatchInput {
  id        String @id @default(cuid())
  quantity  Int
  productId String
  product   Product @relation(fields: [productId], references: [id])
  batchId   String
  batch     ProcessingBatch @relation(fields: [batchId], references: [id])

  @@map("batch_inputs")
}

model BatchOutput {
  id        String @id @default(cuid())
  quantity  Int
  productId String
  product   Product @relation(fields: [productId], references: [id])
  batchId   String
  batch     ProcessingBatch @relation(fields: [batchId], references: [id])

  @@map("batch_outputs")
}

model Contact {
  id            String    @id @default(cuid())
  name          String
  phone         String?
  type          String    // supplier, buyer, both
  paymentTerms  String?
  notes         String?
  orgId         String
  org           Organization @relation(fields: [orgId], references: [id])

  transactions  Transaction[]
  orders        Order[]
  invoices      Invoice[]

  @@map("contacts")
}

model Order {
  id            String    @id @default(cuid())
  type          String    // purchase, sales
  status        String    @default("draft") // draft, confirmed, fulfilled, cancelled
  totalCents    Int       @default(0)
  currency      Currency
  contactId     String?
  contact       Contact?  @relation(fields: [contactId], references: [id])
  orgId         String
  org           Organization @relation(fields: [orgId], references: [id])
  createdAt     DateTime  @default(now())

  items         OrderItem[]
  invoices      Invoice[]

  @@map("orders")
}

model OrderItem {
  id            String    @id @default(cuid())
  description   String
  quantity      Int
  unitPriceCents Int
  orderId       String
  order         Order     @relation(fields: [orderId], references: [id])
  transactionId String?
  transaction   Transaction? @relation(fields: [transactionId], references: [id])

  @@map("order_items")
}

model Invoice {
  id            String    @id @default(cuid())
  status        String    @default("draft") // draft, sent, paid, overdue
  totalCents    Int
  currency      Currency
  dueDate       DateTime?
  pdfUrl        String?
  contactId     String?
  contact       Contact?  @relation(fields: [contactId], references: [id])
  orderId       String?
  order         Order?    @relation(fields: [orderId], references: [id])
  orgId         String
  org           Organization @relation(fields: [orgId], references: [id])
  createdAt     DateTime  @default(now())

  @@index([orgId, status])
  @@map("invoices")
}

model FinancialReport {
  id            String    @id @default(cuid())
  type          String    // pnl, balance_sheet
  periodStart   DateTime
  periodEnd     DateTime
  dataJson      Json
  pdfUrl        String?
  orgId         String
  org           Organization @relation(fields: [orgId], references: [id])
  createdAt     DateTime  @default(now())

  @@map("financial_reports")
}

model LoanReadinessScore {
  id            String    @id @default(cuid())
  score         Int       // 0-100
  breakdown     Json      // { revenue_trend, profit_margin, record_consistency, ... }
  auditTrail    Json      // { calculated_at, data_quality_flags, ... }
  orgId         String
  org           Organization @relation(fields: [orgId], references: [id])
  createdAt     DateTime  @default(now())

  @@map("loan_readiness_scores")
}

model ChatHistory {
  id            String    @id @default(cuid())
  role          String    // user, assistant
  content       String
  metadata      Json?     // parsed actions, etc.
  userId        String
  user          User      @relation(fields: [userId], references: [id])
  orgId         String
  org           Organization @relation(fields: [orgId], references: [id])
  createdAt     DateTime  @default(now())

  @@index([orgId, userId, createdAt])
  @@map("chat_histories")
}

model Insight {
  id            String    @id @default(cuid())
  type          String    // anomaly, trend, recommendation, alert
  title         String
  body          String
  priority      String    @default("medium") // low, medium, high, urgent
  isRead        Boolean   @default(false)
  orgId         String
  org           Organization @relation(fields: [orgId], references: [id])
  createdAt     DateTime  @default(now())

  @@index([orgId, isRead])
  @@map("insights")
}

model CommunityPost {
  id            String    @id @default(cuid())
  title         String
  body          String
  category      String    // tip, question, marketplace
  isModerated   Boolean   @default(false)
  orgId         String
  org           Organization @relation(fields: [orgId], references: [id])
  createdAt     DateTime  @default(now())

  @@map("community_posts")
}

model Benchmark {
  id            String    @id @default(cuid())
  industry      OrgIndustry
  region        String?
  metric        String    // avg_price_per_kg, avg_margin, avg_yield
  value         Float
  sampleSize    Int
  periodStart   DateTime
  periodEnd     DateTime
  createdAt     DateTime  @default(now())

  @@index([industry, region, metric])
  @@map("benchmarks")
}

model Streak {
  id            String    @id @default(cuid())
  currentStreak Int       @default(0)
  longestStreak Int       @default(0)
  lastActiveDate DateTime?
  totalBadges   Int       @default(0)
  badgesJson    Json      @default("[]")
  userId        String
  user          User      @relation(fields: [userId], references: [id])
  orgId         String
  org           Organization @relation(fields: [orgId], references: [id])

  @@unique([userId, orgId])
  @@map("streaks")
}

model SeasonalEvent {
  id            String    @id @default(cuid())
  name          String
  crop          String
  region        String?
  startMonth    Int       // 1-12
  endMonth      Int       // 1-12
  description   String?
  advice        String?

  @@map("seasonal_events")
}
```

- [ ] **Step 4: Create Prisma client singleton**

Create `src/lib/db.ts`:
```typescript
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: {
      db: {
        url: process.env.DATABASE_POOL_URL || process.env.DATABASE_URL,
      },
    },
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

- [ ] **Step 5: Generate Prisma client and run test**

```bash
npx prisma generate
npx vitest run tests/unit/db.test.ts
```
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add prisma/ src/lib/db.ts tests/unit/db.test.ts
git commit -m "feat: add Prisma schema with all entities and DB client singleton"
```

---

## Task 3: Integer Money Math Utilities

**Files:**
- Create: `src/lib/money.ts`, `tests/unit/money.test.ts`

- [ ] **Step 1: Write failing tests**

Create `tests/unit/money.test.ts`:
```typescript
import { describe, it, expect } from 'vitest'
import {
  centsToDisplay,
  displayToCents,
  convertCurrency,
  formatMoney,
} from '@/lib/money'

describe('money utilities', () => {
  describe('centsToDisplay', () => {
    it('converts cents to display value', () => {
      expect(centsToDisplay(1050)).toBe(10.5)
      expect(centsToDisplay(0)).toBe(0)
      expect(centsToDisplay(1)).toBe(0.01)
    })
  })

  describe('displayToCents', () => {
    it('converts display value to cents', () => {
      expect(displayToCents(10.5)).toBe(1050)
      expect(displayToCents(0.01)).toBe(1)
      expect(displayToCents(0)).toBe(0)
    })

    it('rounds to nearest cent', () => {
      expect(displayToCents(10.555)).toBe(1056)
      expect(displayToCents(10.554)).toBe(1055)
    })
  })

  describe('convertCurrency', () => {
    it('converts USD cents to KHR cents at given rate', () => {
      // $10.00 at 4100 KHR/USD = 41,000 KHR = 4,100,000 KHR cents
      expect(convertCurrency(1000, 4100)).toBe(4100000)
    })

    it('handles zero', () => {
      expect(convertCurrency(0, 4100)).toBe(0)
    })
  })

  describe('formatMoney', () => {
    it('formats USD', () => {
      expect(formatMoney(1050, 'USD')).toBe('$10.50')
    })

    it('formats KHR', () => {
      expect(formatMoney(410000, 'KHR')).toBe('៛4,100')
    })

    it('formats zero', () => {
      expect(formatMoney(0, 'USD')).toBe('$0.00')
    })

    it('formats large KHR amounts without overflow', () => {
      // 10,000 USD in KHR cents = 4,100,000,000
      expect(formatMoney(4100000000, 'KHR')).toBe('៛41,000,000')
    })
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run tests/unit/money.test.ts
```
Expected: FAIL — module not found.

- [ ] **Step 3: Implement money utilities**

Create `src/lib/money.ts`:
```typescript
type CurrencyCode = 'USD' | 'KHR'

export function centsToDisplay(cents: number): number {
  return cents / 100
}

export function displayToCents(display: number): number {
  return Math.round(display * 100)
}

export function convertCurrency(
  amountCents: number,
  exchangeRate: number
): number {
  return Math.round(amountCents * exchangeRate)
}

export function formatMoney(cents: number, currency: CurrencyCode): string {
  const display = centsToDisplay(cents)

  if (currency === 'KHR') {
    // KHR doesn't use decimals in practice
    const whole = Math.round(display)
    return `៛${whole.toLocaleString('en-US')}`
  }

  return `$${display.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}
```

- [ ] **Step 4: Run tests**

```bash
npx vitest run tests/unit/money.test.ts
```
Expected: All PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/money.ts tests/unit/money.test.ts
git commit -m "feat: add integer-based money math utilities with dual currency support"
```

---

## Task 4: Zod Schemas (Shared Validation)

**Files:**
- Create: `src/lib/schemas/shared.ts`, `src/lib/schemas/org.ts`, `src/lib/schemas/user.ts`, `tests/unit/schemas.test.ts`

- [ ] **Step 1: Write failing tests**

Create `tests/unit/schemas.test.ts`:
```typescript
import { describe, it, expect } from 'vitest'
import { CreateOrgSchema, CreateUserSchema, CurrencySchema, LocaleSchema } from '@/lib/schemas/org'

describe('Zod schemas', () => {
  describe('CreateOrgSchema', () => {
    it('validates a valid org', () => {
      const result = CreateOrgSchema.safeParse({
        name: 'Sokha Rice Mill',
        industry: 'RICE_MILLING',
        baseCurrency: 'USD',
        locale: 'km',
        region: 'Battambang',
      })
      expect(result.success).toBe(true)
    })

    it('rejects empty name', () => {
      const result = CreateOrgSchema.safeParse({
        name: '',
        industry: 'RICE_MILLING',
      })
      expect(result.success).toBe(false)
    })

    it('rejects invalid industry', () => {
      const result = CreateOrgSchema.safeParse({
        name: 'Test',
        industry: 'INVALID',
      })
      expect(result.success).toBe(false)
    })
  })

  describe('CurrencySchema', () => {
    it('accepts USD and KHR', () => {
      expect(CurrencySchema.safeParse('USD').success).toBe(true)
      expect(CurrencySchema.safeParse('KHR').success).toBe(true)
    })

    it('rejects other currencies', () => {
      expect(CurrencySchema.safeParse('EUR').success).toBe(false)
    })
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx vitest run tests/unit/schemas.test.ts
```
Expected: FAIL.

- [ ] **Step 3: Implement schemas**

Create `src/lib/schemas/shared.ts`:
```typescript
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
```

Create `src/lib/schemas/org.ts`:
```typescript
import { z } from 'zod'
import { CurrencySchema, LocaleSchema, OrgIndustrySchema } from './shared'

export { CurrencySchema, LocaleSchema }

export const CreateOrgSchema = z.object({
  name: z.string().min(1, 'Organization name is required').max(100),
  industry: OrgIndustrySchema,
  baseCurrency: CurrencySchema.default('USD'),
  locale: LocaleSchema.default('km'),
  region: z.string().max(100).optional(),
})

export type CreateOrg = z.infer<typeof CreateOrgSchema>
```

Create `src/lib/schemas/user.ts`:
```typescript
import { z } from 'zod'
import { UserRoleSchema } from './shared'

export const CreateUserSchema = z.object({
  name: z.string().min(1).max(100),
  phone: z.string().regex(/^\+855\d{8,9}$/, 'Must be a valid Cambodian phone number').optional(),
  email: z.string().email().optional(),
  role: UserRoleSchema.default('OWNER'),
  orgId: z.string().cuid(),
}).refine(data => data.phone || data.email, {
  message: 'Either phone or email is required',
})

export type CreateUser = z.infer<typeof CreateUserSchema>
```

- [ ] **Step 4: Run tests**

```bash
npx vitest run tests/unit/schemas.test.ts
```
Expected: All PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/schemas/ tests/unit/schemas.test.ts
git commit -m "feat: add Zod validation schemas for org, user, and shared types"
```

---

## Task 5: i18n Setup (Khmer / English / Chinese)

**Files:**
- Create: `src/lib/i18n.ts`, `src/messages/en.json`, `src/messages/km.json`, `src/messages/zh.json`, `src/middleware.ts`

- [ ] **Step 1: Configure next-intl**

Create `src/lib/i18n.ts`:
```typescript
import { getRequestConfig } from 'next-intl/server'

export const locales = ['en', 'km', 'zh'] as const
export const defaultLocale = 'km'

export default getRequestConfig(async ({ locale }) => ({
  messages: (await import(`../messages/${locale}.json`)).default,
}))
```

Create `src/middleware.ts`:
```typescript
import createMiddleware from 'next-intl/middleware'
import { locales, defaultLocale } from '@/lib/i18n'

export default createMiddleware({
  locales,
  defaultLocale,
})

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
}
```

- [ ] **Step 2: Create translation files**

Create `src/messages/en.json`:
```json
{
  "common": {
    "appName": "SME Platform",
    "loading": "Loading...",
    "error": "Something went wrong",
    "retry": "Try again",
    "save": "Save",
    "cancel": "Cancel",
    "delete": "Delete",
    "edit": "Edit",
    "back": "Back",
    "next": "Next",
    "done": "Done",
    "search": "Search"
  },
  "nav": {
    "home": "Home",
    "business": "Business",
    "ai": "AI Assistant",
    "community": "Community",
    "more": "More"
  },
  "auth": {
    "login": "Log In",
    "signup": "Sign Up",
    "phone": "Phone Number",
    "enterOtp": "Enter the code we sent to {phone}",
    "resendOtp": "Didn't receive it? Resend",
    "logout": "Log Out"
  },
  "dashboard": {
    "goodMorning": "Good morning",
    "goodAfternoon": "Good afternoon",
    "goodEvening": "Good evening",
    "urgentActions": "Needs Attention",
    "keyMetrics": "Today's Numbers",
    "discover": "Insights"
  },
  "empty": {
    "transactions": "Log your first sale! Try saying 'sold 10kg rice'",
    "inventory": "Add your first product. Start with what you sell most.",
    "suppliers": "Add your first supplier. Who do you buy from most?",
    "invoices": "Create your first invoice. Get paid faster with KHQR.",
    "reports": "Need 1 month of data for your first report. Keep logging!",
    "loanScore": "Log 3 months of transactions to see your loan readiness score.",
    "community": "Be the first to share a tip!"
  }
}
```

Create `src/messages/km.json`:
```json
{
  "common": {
    "appName": "វេទិកា SME",
    "loading": "កំពុងផ្ទុក...",
    "error": "មានបញ្ហាកើតឡើង",
    "retry": "ព្យាយាមម្តងទៀត",
    "save": "រក្សាទុក",
    "cancel": "បោះបង់",
    "delete": "លុប",
    "edit": "កែសម្រួល",
    "back": "ថយក្រោយ",
    "next": "បន្ទាប់",
    "done": "រួចរាល់",
    "search": "ស្វែងរក"
  },
  "nav": {
    "home": "ទំព័រដើម",
    "business": "អាជីវកម្ម",
    "ai": "ជំនួយការ AI",
    "community": "សហគមន៍",
    "more": "ច្រើនទៀត"
  },
  "auth": {
    "login": "ចូល",
    "signup": "ចុះឈ្មោះ",
    "phone": "លេខទូរស័ព្ទ",
    "enterOtp": "បញ្ចូលលេខកូដដែលយើងផ្ញើទៅ {phone}",
    "resendOtp": "មិនទទួលបាន? ផ្ញើម្តងទៀត",
    "logout": "ចាកចេញ"
  },
  "dashboard": {
    "goodMorning": "អរុណសួស្តី",
    "goodAfternoon": "ទិវាសួស្តី",
    "goodEvening": "សាយណ្ហសួស្តី",
    "urgentActions": "ត្រូវការការយកចិត្តទុកដាក់",
    "keyMetrics": "លេខថ្ងៃនេះ",
    "discover": "ការយល់ដឹង"
  },
  "empty": {
    "transactions": "កត់ត្រាការលក់ដំបូងរបស់អ្នក! សាកល្បងនិយាយថា 'លក់ស្រូវ ១០គីឡូ'",
    "inventory": "បន្ថែមផលិតផលដំបូងរបស់អ្នក។ ចាប់ផ្តើមពីអ្វីដែលអ្នកលក់ច្រើនបំផុត។",
    "suppliers": "បន្ថែមអ្នកផ្គត់ផ្គង់ដំបូងរបស់អ្នក។ អ្នកទិញពីនរណាច្រើនបំផុត?",
    "invoices": "បង្កើតវិក្កយបត្រដំបូងរបស់អ្នក។ ទទួលប្រាក់លឿនជាងមុនជាមួយ KHQR។",
    "reports": "ត្រូវការទិន្នន័យ ១ ខែសម្រាប់របាយការណ៍ដំបូង។ បន្តកត់ត្រា!",
    "loanScore": "កត់ត្រាប្រតិបត្តិការ ៣ ខែដើម្បីមើលពិន្ទុត្រៀមខ្ចីប្រាក់។",
    "community": "ក្លាយជាអ្នកដំបូងដែលចែករំលែកគន្លឹះ!"
  }
}
```

Create `src/messages/zh.json`:
```json
{
  "common": {
    "appName": "中小企业平台",
    "loading": "加载中...",
    "error": "出了点问题",
    "retry": "重试",
    "save": "保存",
    "cancel": "取消",
    "delete": "删除",
    "edit": "编辑",
    "back": "返回",
    "next": "下一步",
    "done": "完成",
    "search": "搜索"
  },
  "nav": {
    "home": "首页",
    "business": "业务",
    "ai": "AI助手",
    "community": "社区",
    "more": "更多"
  },
  "auth": {
    "login": "登录",
    "signup": "注册",
    "phone": "手机号码",
    "enterOtp": "请输入发送至 {phone} 的验证码",
    "resendOtp": "没有收到？重新发送",
    "logout": "退出"
  },
  "dashboard": {
    "goodMorning": "早上好",
    "goodAfternoon": "下午好",
    "goodEvening": "晚上好",
    "urgentActions": "需要关注",
    "keyMetrics": "今日数据",
    "discover": "洞察"
  },
  "empty": {
    "transactions": "记录您的第一笔销售！试试说'卖了10公斤大米'",
    "inventory": "添加您的第一个产品。从您最常卖的开始。",
    "suppliers": "添加您的第一个供应商。您最常从谁那里买？",
    "invoices": "创建您的第一张发票。用KHQR更快收款。",
    "reports": "需要1个月的数据才能生成第一份报告。继续记录！",
    "loanScore": "记录3个月的交易即可查看您的贷款准备分数。",
    "community": "成为第一个分享建议的人！"
  }
}
```

- [ ] **Step 3: Update next.config.ts for i18n**

Add to `next.config.ts`:
```typescript
import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./src/lib/i18n.ts')

const nextConfig = {}

export default withNextIntl(nextConfig)
```

- [ ] **Step 4: Verify build succeeds with i18n**

```bash
npm run build
```
Expected: Build succeeds.

- [ ] **Step 5: Commit**

```bash
git add src/lib/i18n.ts src/middleware.ts src/messages/ next.config.ts
git commit -m "feat: add trilingual i18n with next-intl (Khmer, English, Chinese)"
```

---

## Task 6: Auth (NextAuth + KID OAuth)

**Files:**
- Create: `src/lib/auth.ts`, `src/app/api/auth/[...nextauth]/route.ts`
- Create: `src/app/[locale]/auth/login/page.tsx`, `src/app/[locale]/auth/callback/page.tsx`

**Reference:** KID OAuth docs at https://dash.koompi.org/llms.txt
- OAuth base URL: `https://oauth.koompi.org`
- SDK: `@koompi/oauth`
- Scopes: `profile.basic profile.contact wallet.read`

- [ ] **Step 1: Install KID OAuth SDK**

```bash
npm install @koompi/oauth
```

- [ ] **Step 2: Configure NextAuth with custom KID OAuth provider**

Create `src/lib/auth.ts`:
```typescript
import { type NextAuthOptions } from 'next-auth'
import { prisma } from '@/lib/db'

// Custom KID OAuth provider
// Docs: https://dash.koompi.org/llms.txt
const KIDProvider = {
  id: 'koompi-id',
  name: 'KOOMPI ID',
  type: 'oauth' as const,
  authorization: {
    url: 'https://oauth.koompi.org/v2/oauth',
    params: {
      scope: 'profile.basic profile.contact wallet.read',
    },
  },
  token: 'https://oauth.koompi.org/v2/oauth/token',
  userinfo: 'https://oauth.koompi.org/v2/oauth/userinfo',
  clientId: process.env.KID_CLIENT_ID!,
  clientSecret: process.env.KID_CLIENT_SECRET!,
  profile(profile: any) {
    // KID returns { user: { _id, fullname, email, wallet_address } }
    const user = profile.user || profile
    return {
      id: user._id,
      name: user.fullname,
      email: user.email,
      walletAddress: user.wallet_address,
    }
  },
}

export const authOptions: NextAuthOptions = {
  providers: [KIDProvider],
  callbacks: {
    async signIn({ user, account }) {
      if (!user.id) return false

      // Upsert user + org in our DB on first login
      const existingUser = await prisma.user.findFirst({
        where: { id: user.id },
      })

      if (!existingUser) {
        // First login — create org + user
        const org = await prisma.organization.create({
          data: {
            name: `${user.name}'s Business`,
            industry: 'OTHER',
            baseCurrency: 'USD',
            locale: 'km',
          },
        })

        await prisma.user.create({
          data: {
            id: user.id,
            name: user.name || 'User',
            email: user.email,
            role: 'OWNER',
            orgId: org.id,
          },
        })
      }

      return true
    },

    async jwt({ token, user, account }) {
      if (user) {
        token.userId = user.id
        token.walletAddress = (user as any).walletAddress

        // Fetch orgId from DB
        const dbUser = await prisma.user.findFirst({
          where: { id: user.id },
          select: { orgId: true },
        })
        if (dbUser) token.orgId = dbUser.orgId
      }

      // Store KID tokens for wallet operations
      if (account) {
        token.accessToken = account.access_token
        token.refreshToken = account.refresh_token
      }

      return token
    },

    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.userId
        ;(session.user as any).orgId = token.orgId
        ;(session.user as any).walletAddress = token.walletAddress
      }
      return session
    },
  },
  pages: {
    signIn: '/auth/login',
  },
  session: { strategy: 'jwt' },
}
```

- [ ] **Step 3: Create NextAuth route handler**

Create `src/app/api/auth/[...nextauth]/route.ts`:
```typescript
import NextAuth from 'next-auth'
import { authOptions } from '@/lib/auth'

const handler = NextAuth(authOptions)
export { handler as GET, handler as POST }
```

- [ ] **Step 4: Create login page**

Create `src/app/[locale]/auth/login/page.tsx`:
```typescript
'use client'

import { signIn } from 'next-auth/react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

export default function LoginPage() {
  const t = useTranslations('auth')

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">{t('login')}</CardTitle>
          <CardDescription>{t('loginDescription')}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            onClick={() => signIn('koompi-id', { callbackUrl: '/' })}
            className="w-full min-h-[44px] text-base"
          >
            {t('loginWithKID')}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
```

- [ ] **Step 5: Update .env.example with KID credentials**

Add to `.env.example`:
```env
# KID OAuth (KOOMPI ID)
# Register at https://dash.koompi.org
KID_CLIENT_ID=""
KID_CLIENT_SECRET=""
```

Remove the old SMS/Twilio env vars:
```env
# Remove these — no longer needed:
# SMS_PROVIDER_API_KEY, SMS_PROVIDER_URL
# TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER
```

- [ ] **Step 6: Update i18n auth translations**

Add to all 3 message files (`en.json`, `km.json`, `zh.json`):

In `en.json` auth section:
```json
"loginDescription": "Sign in with your KOOMPI ID to manage your business",
"loginWithKID": "Sign in with KOOMPI ID"
```

In `km.json` auth section:
```json
"loginDescription": "ចូលដោយប្រើ KOOMPI ID ដើម្បីគ្រប់គ្រងអាជីវកម្មរបស់អ្នក",
"loginWithKID": "ចូលដោយប្រើ KOOMPI ID"
```

In `zh.json` auth section:
```json
"loginDescription": "使用KOOMPI ID登录来管理您的业务",
"loginWithKID": "使用KOOMPI ID登录"
```

- [ ] **Step 7: Verify build**

```bash
npm run build
```
Expected: Build succeeds.

- [ ] **Step 8: Commit**

```bash
git add src/lib/auth.ts src/app/api/auth/ src/app/\[locale\]/auth/ .env.example src/messages/
git commit -m "feat: add KID OAuth auth via KOOMPI ID with auto org creation on first login"
```

---

## Task 7: Shared Layout (Sidebar + Bottom Nav + FAB)

**Files:**
- Create: `src/components/layout/sidebar.tsx`, `src/components/layout/bottom-nav.tsx`, `src/components/layout/fab.tsx`, `src/components/layout/header.tsx`
- Modify: `src/app/[locale]/layout.tsx`

- [ ] **Step 1: Create sidebar component**

Create `src/components/layout/sidebar.tsx`:
```typescript
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Home, Briefcase, Bot, Users, MoreHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { key: 'home', href: '/', icon: Home },
  { key: 'business', href: '/business', icon: Briefcase },
  { key: 'ai', href: '/ai', icon: Bot },
  { key: 'community', href: '/community', icon: Users },
  { key: 'more', href: '/more', icon: MoreHorizontal },
]

export function Sidebar() {
  const t = useTranslations('nav')
  const pathname = usePathname()

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:border-r lg:bg-background lg:h-screen lg:fixed">
      <div className="p-6">
        <h1 className="text-xl font-bold">{t('home')}</h1>
      </div>
      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.key}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                'min-h-[44px]', // 44px touch target
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-muted'
              )}
            >
              <item.icon className="h-5 w-5" />
              {t(item.key)}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
```

- [ ] **Step 2: Create bottom nav component**

Create `src/components/layout/bottom-nav.tsx`:
```typescript
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Home, Briefcase, Bot, MoreHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { key: 'home', href: '/', icon: Home },
  { key: 'business', href: '/business', icon: Briefcase },
  { key: 'ai', href: '/ai', icon: Bot },
  { key: 'more', href: '/more', icon: MoreHorizontal },
]

export function BottomNav() {
  const t = useTranslations('nav')
  const pathname = usePathname()

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-background border-t">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.key}
              href={item.href}
              className={cn(
                'flex flex-col items-center gap-1 min-w-[64px] min-h-[44px] justify-center',
                isActive ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              <item.icon className="h-5 w-5" />
              <span className="text-xs">{t(item.key)}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
```

- [ ] **Step 3: Create FAB component**

Create `src/components/layout/fab.tsx`:
```typescript
'use client'

import { useState } from 'react'
import { Plus, Camera, Mic, FileText, X } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Fab() {
  const [isOpen, setIsOpen] = useState(false)

  const actions = [
    { key: 'camera', icon: Camera, label: 'Photo', href: '/entry/photo' },
    { key: 'voice', icon: Mic, label: 'Voice', href: '/entry/voice' },
    { key: 'manual', icon: FileText, label: 'Manual', href: '/entry/manual' },
  ]

  return (
    <div className="lg:hidden fixed bottom-20 right-4 z-50">
      {isOpen && (
        <div className="flex flex-col-reverse gap-3 mb-3">
          {actions.map((action) => (
            <button
              key={action.key}
              className="flex items-center gap-2 bg-primary text-primary-foreground rounded-full px-4 py-3 shadow-lg min-h-[44px]"
              onClick={() => setIsOpen(false)}
            >
              <action.icon className="h-5 w-5" />
              <span className="text-sm font-medium">{action.label}</span>
            </button>
          ))}
        </div>
      )}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'rounded-full p-4 shadow-lg transition-transform min-h-[56px] min-w-[56px]',
          'flex items-center justify-center',
          isOpen
            ? 'bg-muted text-muted-foreground rotate-45'
            : 'bg-primary text-primary-foreground'
        )}
        aria-label={isOpen ? 'Close menu' : 'New entry'}
      >
        {isOpen ? <X className="h-6 w-6" /> : <Plus className="h-6 w-6" />}
      </button>
    </div>
  )
}
```

- [ ] **Step 4: Create header component**

Create `src/components/layout/header.tsx`:
```typescript
'use client'

import { useTranslations } from 'next-intl'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LocaleSwitcher } from '@/components/shared/locale-switcher'

export function Header() {
  const t = useTranslations('common')

  return (
    <header className="sticky top-0 z-30 bg-background border-b">
      <div className="flex items-center justify-between h-14 px-4 lg:px-6">
        <h2 className="text-lg font-semibold lg:hidden">{t('appName')}</h2>
        <div className="flex items-center gap-2">
          <div className="hidden lg:block">
            <Button size="sm">
              <Plus className="h-4 w-4 mr-1" />
              New Entry
            </Button>
          </div>
          <LocaleSwitcher />
        </div>
      </div>
    </header>
  )
}
```

- [ ] **Step 5: Create locale switcher**

Create `src/components/shared/locale-switcher.tsx`:
```typescript
'use client'

import { useLocale } from 'next-intl'
import { useRouter, usePathname } from 'next/navigation'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'

const localeNames: Record<string, string> = {
  km: 'ខ្មែរ',
  en: 'English',
  zh: '中文',
}

export function LocaleSwitcher() {
  const locale = useLocale()
  const router = useRouter()
  const pathname = usePathname()

  function switchLocale(newLocale: string) {
    const segments = pathname.split('/')
    segments[1] = newLocale
    router.push(segments.join('/'))
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="min-h-[44px]">
          {localeNames[locale]}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {Object.entries(localeNames).map(([code, name]) => (
          <DropdownMenuItem
            key={code}
            onClick={() => switchLocale(code)}
            className="min-h-[44px]"
          >
            {name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
```

- [ ] **Step 6: Assemble root layout**

Create `src/app/[locale]/layout.tsx`:
```typescript
import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'
import { Sidebar } from '@/components/layout/sidebar'
import { BottomNav } from '@/components/layout/bottom-nav'
import { Fab } from '@/components/layout/fab'
import { Header } from '@/components/layout/header'
import '@/app/globals.css'

export default async function LocaleLayout({
  children,
  params: { locale },
}: {
  children: React.ReactNode
  params: { locale: string }
}) {
  const messages = await getMessages()

  return (
    <html lang={locale}>
      <body
        className={locale === 'km' ? 'leading-[1.8]' : 'leading-normal'}
      >
        <NextIntlClientProvider messages={messages}>
          <div className="flex min-h-screen">
            <Sidebar />
            <div className="flex-1 lg:ml-64">
              <Header />
              <main className="p-4 lg:p-6 pb-24 lg:pb-6">
                {children}
              </main>
            </div>
          </div>
          <BottomNav />
          <Fab />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
```

- [ ] **Step 7: Create dashboard placeholder**

Create `src/app/[locale]/page.tsx`:
```typescript
import { useTranslations } from 'next-intl'

export default function DashboardPage() {
  const t = useTranslations('dashboard')

  const hour = new Date().getHours()
  const greeting =
    hour < 12 ? t('goodMorning') : hour < 18 ? t('goodAfternoon') : t('goodEvening')

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{greeting}</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Placeholder cards — will be populated by Plan 6 */}
      </div>
    </div>
  )
}
```

- [ ] **Step 8: Verify build**

```bash
npm run build
```
Expected: Build succeeds.

- [ ] **Step 9: Commit**

```bash
git add src/components/ src/app/
git commit -m "feat: add responsive layout with sidebar, bottom nav, FAB, and i18n locale switcher"
```

---

## Task 8: Empty State + Currency Display Components

**Files:**
- Create: `src/components/shared/empty-state.tsx`, `src/components/shared/currency-display.tsx`

- [ ] **Step 1: Create empty state component**

Create `src/components/shared/empty-state.tsx`:
```typescript
import { ReactNode } from 'react'

interface EmptyStateProps {
  message: string
  action?: ReactNode
  icon?: ReactNode
}

export function EmptyState({ message, action, icon }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      {icon && <div className="mb-4 text-muted-foreground">{icon}</div>}
      <p className="text-muted-foreground text-lg mb-4 max-w-md">
        {message}
      </p>
      {action && <div>{action}</div>}
    </div>
  )
}
```

- [ ] **Step 2: Create currency display component**

Create `src/components/shared/currency-display.tsx`:
```typescript
import { formatMoney } from '@/lib/money'

interface CurrencyDisplayProps {
  cents: number
  currency: 'USD' | 'KHR'
  className?: string
}

export function CurrencyDisplay({ cents, currency, className }: CurrencyDisplayProps) {
  return (
    <span className={className}>
      {formatMoney(cents, currency)}
    </span>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/shared/
git commit -m "feat: add reusable empty state and currency display components"
```

---

## Task 9: Health Check + Module Stubs

**Files:**
- Create: `src/app/api/health/route.ts`, module directory stubs

- [ ] **Step 1: Create health check endpoint**

Create `src/app/api/health/route.ts`:
```typescript
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`
    return NextResponse.json({ status: 'ok', db: 'connected' })
  } catch {
    return NextResponse.json(
      { status: 'error', db: 'disconnected' },
      { status: 503 }
    )
  }
}
```

- [ ] **Step 2: Create module directory stubs**

```bash
mkdir -p src/modules/{bookkeeping,inventory,suppliers,invoicing,finance,ai}/{services,components,schemas}
```

Each module gets a barrel export. Create `src/modules/bookkeeping/index.ts` (repeat for each):
```typescript
// Bookkeeping module — implementation in Plan 2
export {}
```

- [ ] **Step 3: Commit**

```bash
git add src/app/api/health/ src/modules/
git commit -m "feat: add health check endpoint and module directory structure"
```

---

## Task 10: Seed Data

**Files:**
- Create: `prisma/seed.ts`

- [ ] **Step 1: Write seed script**

Create `prisma/seed.ts`:
```typescript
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

  // Note: defaultCategories are org-scoped (require orgId). They are created per-org
  // during onboarding (Plan 6). Export this array for the onboarding wizard to use.
  // We don't insert them here because there's no org yet.
  console.log(`Category templates: ${defaultCategories.length} items (created per-org during onboarding)`)
  console.log('Seed complete: seasonal events inserted')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
```

- [ ] **Step 2: Add seed script to package.json**

Add to `package.json`:
```json
{
  "prisma": {
    "seed": "tsx prisma/seed.ts"
  }
}
```

```bash
npm install -D tsx
```

- [ ] **Step 3: Commit**

```bash
git add prisma/seed.ts package.json
git commit -m "feat: add seed data for categories and Cambodian seasonal calendar"
```

---

## Task 11: Final Verification

- [ ] **Step 1: Run all unit tests**

```bash
npx vitest run
```
Expected: All tests pass.

- [ ] **Step 2: Run build**

```bash
npm run build
```
Expected: Build succeeds with no errors.

- [ ] **Step 3: Run dev server and verify manually**

```bash
npm run dev
```
Visit `http://localhost:3000` — should see:
- Dashboard with greeting in Khmer (default locale)
- Sidebar on desktop, bottom nav on mobile
- FAB button on mobile
- Locale switcher works (KH → EN → ZH)
- `/api/health` returns `{ status: "ok" }` (if DB is connected) or `{ status: "error" }` (expected without DB)

- [ ] **Step 4: Final commit**

```bash
git add -A && git commit -m "chore: Plan 1 complete — foundation scaffold with auth, i18n, layout, and DB schema"
```

---

## What's Next

**Plan 2: Core Business (Bookkeeping + Inventory/Processing)** — the core business logic modules that give the app its primary value. Depends on this plan being complete.
