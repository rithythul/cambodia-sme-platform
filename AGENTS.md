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

**Plan 1 (Foundation) — COMPLETE:**
- Next.js 16 + TypeScript + Tailwind + shadcn/ui
- PostgreSQL + Prisma 7 (22 models, 5 enums)
- KID OAuth auth with auto org creation
- Trilingual i18n (KH/EN/ZH) with next-intl v4
- Responsive layout: sidebar (desktop), bottom nav (mobile), FAB
- Integer money math (USD/KHR dual currency)
- Zod schemas, Vitest, Playwright configured

**Plan 2 (Core Business) — COMPLETE:**
- Bookkeeping: transactions, categories, P&L summary
- Inventory: products, stock levels, low stock detection
- Processing: batches with conversion ratio + waste tracking
- All with services, API routes, UI pages, i18n

**Plan 3 (Commerce) — PARTIALLY COMPLETE:**
- Contacts (suppliers/buyers): DONE
- Orders (purchase/sales): DONE
- **Invoices + PDF generation: NOT STARTED** ← Resume here
- **Excel export: NOT STARTED**
- **Invoice UI + export buttons: NOT STARTED**
- **Business hub update: NOT STARTED**

**Plans 4-6 — NOT STARTED**

## How to Continue

**Follow the spec and plans in `docs/`:**

1. **`docs/designs/cambodia-sme-platform.md`** — The full design spec. Source of truth for features, architecture, data model, UX, and scope.

2. **`docs/superpowers/plans/`** — Implementation plans:
   - `2026-03-19-plan1-foundation.md` — DONE
   - `2026-03-19-plan2-core-business.md` — DONE
   - `2026-03-19-plan3-commerce.md` — **Resume from Task 3** (Invoice Service + PDF)

3. **Plans 4-6 need to be written and executed. Follow the design spec for scope:**
   - **Plan 4: AI Layer** — Google Gemini integration, NLP transaction entry ("bought 500kg rice for $200" → parsed transaction), voice input (Google STT + Khmer), photo-based receipt OCR (Gemini Vision), streaming chat assistant, multi-model router abstraction
   - **Plan 5: Intelligence & Growth** — Proactive AI advisor (daily batch + real-time urgent alerts via pg-boss), price intelligence (anonymized benchmarks across users, 5+ org minimum, differential privacy noise), loan readiness score (0-100 with anomaly detection + audit trail), community/peer network (forum + buyer-supplier matching), seasonal crop calendar, gamification (streaks, badges, milestones)
   - **Plan 6: Dashboard & Polish** — Action-first dashboard (urgent → metrics → discover), 5-step onboarding wizard with industry templates (rice milling, cassava, cashew, etc.), PWA + TWA for Play Store, offline sync (IndexedDB + service worker, last-write-wins + conflict queue for financial records), notification service (Telegram bot API)

## Tech Stack

| Layer | Choice |
|-------|--------|
| Framework | Next.js 16 (App Router) + TypeScript |
| UI | Tailwind CSS + shadcn/ui (base-ui variant) |
| Database | PostgreSQL + Prisma 7 |
| Auth | NextAuth.js + KID OAuth (KOOMPI ID) |
| AI | Google Gemini API (primary), multi-model router |
| Voice | Google Speech-to-Text (Khmer) |
| i18n | next-intl v4 (Khmer/English/Chinese) |
| Jobs | pg-boss (PostgreSQL-native) |
| Storage | DigitalOcean Spaces (S3-compatible) |
| Export | exceljs (Excel), @react-pdf/renderer (PDF) |
| Testing | Vitest (unit), Playwright (e2e) |
| Hosting | DigitalOcean App Platform (Singapore) |

## Architecture

Modular monolith. Each module in `src/modules/` has:
- `schemas/` — Zod validation
- `services/` — Business logic (Prisma queries)
- `components/` — React client components

API routes in `src/app/api/` are thin wrappers around services with auth guards.
Pages in `src/app/[locale]/` use next-intl for translations.

## Key Architecture Decisions

- **Multi-tenancy:** PostgreSQL RLS (row-level security)
- **Money:** Integer cents storage (no floating point)
- **Dual currency:** USD + KHR with exchange rate per transaction
- **Offline:** Service worker + IndexedDB, last-write-wins + conflict queue for financial records
- **AI costs:** Tiered usage limits (50 free / 500 premium per month)
- **Price privacy:** 5+ org minimum + differential privacy noise for benchmarks
- **Fraud detection:** AI anomaly detection on loan scores + audit trail
- **Background jobs:** pg-boss (PostgreSQL-native, no Redis needed)
- **Dashboard performance:** Materialized views + background refresh via pg-boss

## Constraints

- **Always use `bun`**, never npm/npx
- **Khmer typography:** line-height 1.8-2.0 (prevents character stack overlap)
- **Touch targets:** 44px minimum on all interactive elements
- **Empty states:** Warm, actionable messages ("Log your first sale!" not "No items found")
- **No AI slop:** No purple gradients, no 3-column icon grids, no generic hero sections
- **DESIGN.md not yet created** — run design consultation before visual polish

## Current Test Status

- **41 unit tests passing** across 6 test files
- **Build clean** with 21+ routes
- No database running yet (tests mock Prisma)

## File Structure

```
src/
├── app/
│   ├── [locale]/           # i18n route prefix
│   │   ├── layout.tsx      # Root layout with nav shell
│   │   ├── page.tsx        # Dashboard placeholder
│   │   ├── auth/login/     # KID OAuth login
│   │   └── business/       # Business module pages
│   │       ├── transactions/
│   │       ├── inventory/
│   │       ├── processing/
│   │       ├── contacts/
│   │       └── orders/
│   └── api/                # API routes
├── components/
│   ├── layout/             # Sidebar, BottomNav, FAB, Header
│   ├── shared/             # EmptyState, CurrencyDisplay, LocaleSwitcher
│   └── ui/                 # shadcn/ui components
├── lib/                    # DB, auth, i18n, money, schemas
├── modules/
│   ├── bookkeeping/        # Transaction service + components
│   ├── inventory/          # Product + batch service + components
│   ├── suppliers/          # Contact + order service + components
│   ├── invoicing/          # (Plan 3 - resume here)
│   ├── finance/            # (Plan 5)
│   └── ai/                 # (Plan 4)
├── services/               # Shared services (notification, export)
└── messages/               # i18n JSON (en, km, zh)
```

## Deferred Items (TODOS)

1. ABA/Wing Bank API Integration (blocked by partnerships)
2. CSV/PDF Bank Statement Import
3. Multi-Organization Support
4. Admin Dashboard (post-launch)
5. Product Analytics — PostHog (post-launch)
