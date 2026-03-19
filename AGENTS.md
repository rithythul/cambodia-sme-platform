<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

---

# Cambodia SME Platform — Build Instructions

## Project Overview

A **business operating system for Cambodian SMEs**, focused on agro-processing. Helps rice millers, cassava processors, cashew businesses manage their operations — bookkeeping, inventory, processing, invoicing, AI assistant, and more.

**Target users:** SME owners in Cambodia (moderate tech literacy, smartphone + laptop)
**Languages:** Khmer (default), English, Chinese
**Auth:** KOOMPI ID (KID OAuth) via https://dash.koompi.org

## Current State

**All Plans COMPLETE:**

| Plan | Status | Features |
|------|--------|----------|
| Plan 1 (Foundation) | ✅ | Next.js 16, Prisma 7, KID OAuth, i18n, layout |
| Plan 2 (Core Business) | ✅ | Transactions, inventory, processing |
| Plan 3 (Commerce) | ✅ | Contacts, orders, invoices, PDF, Excel export |
| Plan 4 (AI Layer) | ✅ | Gemini, NLP parsing, chat, OCR |
| Plan 5 (Intelligence) | ✅ | Loan score, price benchmarks |
| Plan 6 (Polish) | ✅ | Dashboard, onboarding, PWA, settings |

## Key Features Built

### Bookkeeping
- Income/expense tracking with dual currency (USD/KHR)
- Categories and P&L summary
- Excel export

### Inventory & Processing
- Products with stock levels
- Low stock detection
- Processing batches with conversion ratios
- Waste tracking

### Commerce
- Supplier/buyer contacts
- Purchase and sales orders
- Invoices with PDF generation
- Status tracking (draft → sent → paid)

### AI Assistant
- Streaming chat with Gemini
- NLP transaction parsing ("bought 500kg rice for $200")
- Receipt OCR via Gemini Vision
- Context from user's business data

### Intelligence
- Loan readiness score (0-100)
- Price benchmarks (5+ org minimum for privacy)
- Dashboard with urgent alerts

### UI/UX
- Action-first dashboard
- 5-step onboarding wizard
- PWA manifest
- Settings pages
- Trilingual (KH/EN/ZH)

## API Routes

```
/api/auth/[...nextauth]
/api/health
/api/transactions
/api/products
/api/batches
/api/contacts
/api/orders
/api/invoices
/api/invoices/[id]/pdf
/api/export/transactions
/api/export/products
/api/ai/parse-transaction
/api/ai/chat
/api/ai/ocr-receipt
```

## Pages

```
/[locale]                          # Dashboard
/[locale]/auth/login               # KID OAuth
/[locale]/onboarding               # Setup wizard
/[locale]/business                 # Business hub
/[locale]/business/transactions    # Transaction list
/[locale]/business/transactions/new
/[locale]/business/inventory       # Product list
/[locale]/business/inventory/new
/[locale]/business/processing      # Batch list
/[locale]/business/processing/new
/[locale]/business/contacts        # Contact list
/[locale]/business/contacts/new
/[locale]/business/orders          # Order list
/[locale]/business/orders/new
/[locale]/business/invoices        # Invoice list
/[locale]/business/invoices/new
/[locale]/ai                       # AI chat
/[locale]/settings                 # Settings
```

## Tech Stack

| Layer | Choice |
|-------|--------|
| Framework | Next.js 16 (App Router) + TypeScript |
| UI | Tailwind CSS + shadcn/ui |
| Database | PostgreSQL + Prisma 7 |
| Auth | NextAuth.js + KID OAuth |
| AI | Google Gemini API |
| i18n | next-intl v4 |
| Export | exceljs, @react-pdf/renderer |
| Testing | Vitest, Playwright |

## How to Continue

1. **Fix failing tests** — 30 tests use `vi.mocked()` incorrectly
2. **Add Gemini API key** — Set `GEMINI_API_KEY` env var for AI features
3. **Deploy** — DigitalOcean App Platform (Singapore)
4. **Add Telegram bot** — For notifications
5. **Implement pg-boss jobs** — For daily analysis and alerts

## Deferred Items (TODOS.md)

1. ABA/Wing Bank API Integration
2. CSV/PDF Bank Statement Import
3. Multi-Organization Support
4. Admin Dashboard
5. Product Analytics (PostHog)

## Constraints

- **Always use `bun`**, never npm/npx
- **Khmer typography:** line-height 1.8-2.0
- **Touch targets:** 44px minimum
- **Empty states:** Warm, actionable messages
- **No AI slop:** No purple gradients, generic hero sections
