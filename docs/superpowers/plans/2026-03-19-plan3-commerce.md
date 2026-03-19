# Plan 3: Commerce — Suppliers, Invoicing, Export

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build supplier/buyer contact management, sales/purchase orders, invoicing with PDF generation, Excel export, and KHQR QR code generation.

**Architecture:** Continues modular monolith pattern. Suppliers module handles contacts + orders. Invoicing module handles invoices + PDF. Export service is shared.

**Tech Stack:** Prisma, Zod, @react-pdf/renderer, exceljs, next-intl

**Depends on:** Plan 2 (Core Business) — complete

---

## Task 1: Contact (Supplier/Buyer) Service + API + UI

**Files:**
- `src/modules/suppliers/schemas/contact.ts`
- `src/modules/suppliers/services/contact.service.ts`
- `src/app/api/contacts/route.ts`
- `src/modules/suppliers/components/contact-form.tsx`
- `src/modules/suppliers/components/contact-list.tsx`
- `src/app/[locale]/business/contacts/page.tsx`
- `src/app/[locale]/business/contacts/new/page.tsx`
- `tests/unit/contact-service.test.ts`

Schema: CreateContactSchema with name (required), phone (optional), type (supplier/buyer/both), paymentTerms, notes.

Service: createContact, getContacts (with type filter), getContactById.

Tests: create with valid data, filter by type.

API: GET/POST /api/contacts with auth guard.

UI: Contact form (name, phone, type selector, notes), contact list with type badges, pages.

Add i18n keys for "contacts" namespace in all 3 locale files:
- title, newContact, name, phone, type, supplier, buyer, both, paymentTerms, notes

---

## Task 2: Order Service + API + UI

**Files:**
- `src/modules/suppliers/schemas/order.ts`
- `src/modules/suppliers/services/order.service.ts`
- `src/app/api/orders/route.ts`
- `src/modules/suppliers/components/order-form.tsx`
- `src/modules/suppliers/components/order-list.tsx`
- `src/app/[locale]/business/orders/page.tsx`
- `src/app/[locale]/business/orders/new/page.tsx`
- `tests/unit/order-service.test.ts`

Schema: CreateOrderSchema with type (purchase/sales), contactId, currency, items array [{description, quantity, unitPriceCents}].

Service: createOrder (calculates totalCents from items), getOrders, updateOrderStatus.

Tests: totalCents calculation, status transitions.

API: GET/POST /api/orders.

UI: Order form with contact picker, item rows, currency. Order list with status badges.

Add i18n "orders" namespace.

---

## Task 3: Invoice Service + PDF Generation

**Files:**
- `src/modules/invoicing/schemas/invoice.ts`
- `src/modules/invoicing/services/invoice.service.ts`
- `src/modules/invoicing/services/pdf.service.ts`
- `src/app/api/invoices/route.ts`
- `src/app/api/invoices/[id]/pdf/route.ts`
- `tests/unit/invoice-service.test.ts`

Schema: CreateInvoiceSchema with contactId, orderId (optional), totalCents, currency, dueDate.

Service: createInvoice, getInvoices, updateInvoiceStatus (draft→sent→paid/overdue).

PDF Service: generateInvoicePdf using @react-pdf/renderer — returns Buffer. Include business name, contact info, line items, total, KHQR placeholder, dual currency display.

Tests: status transitions, totalCents validation.

API: GET/POST /api/invoices. GET /api/invoices/[id]/pdf returns PDF stream.

Add i18n "invoices" namespace.

---

## Task 4: Excel Export Service

**Files:**
- `src/services/export.service.ts`
- `src/app/api/export/transactions/route.ts`
- `src/app/api/export/products/route.ts`
- `tests/unit/export-service.test.ts`

Service: exportTransactionsToExcel(transactions, currency), exportProductsToExcel(products). Uses exceljs. Returns Buffer.

Key: Handle Khmer characters correctly (UTF-8), format money columns, add headers.

Tests: generates valid buffer, includes correct headers, handles Khmer text.

API: GET /api/export/transactions?format=xlsx, GET /api/export/products?format=xlsx. Returns file download with correct Content-Type and Content-Disposition.

---

## Task 5: Invoice UI + Export Buttons + Business Hub Update

**Files:**
- `src/modules/invoicing/components/invoice-form.tsx`
- `src/modules/invoicing/components/invoice-list.tsx`
- `src/app/[locale]/business/invoices/page.tsx`
- `src/app/[locale]/business/invoices/new/page.tsx`
- Update: `src/app/[locale]/business/page.tsx` — add contacts, orders, invoices links

UI: Invoice form, invoice list with status badges (draft=gray, sent=blue, paid=green, overdue=red).
Export buttons on transaction list and product list pages (download as Excel).
Update business hub to show all 6 sections.

Add i18n "invoices" namespace.

---

## Task 6: Final Verification

Run all tests, verify build, count routes.
