# Plan 6: Dashboard & Polish

> **Goal:** Build action-first dashboard, onboarding wizard, PWA support, offline sync, and notification service.

**Tech Stack:** Service Worker, IndexedDB, Telegram Bot API

**Depends on:** Plan 5 (Intelligence)

---

## Task 1: Action-First Dashboard

**Files:**
- `src/app/[locale]/page.tsx` (update)
- `src/components/dashboard/urgent-section.tsx`
- `src/components/dashboard/metrics-section.tsx`
- `src/components/dashboard/discover-section.tsx`

Layout:
1. **Urgent** — overdue invoices, low stock, anomalies (requires action)
2. **Metrics** — today's revenue, outstanding receivables, inventory value
3. **Discover** — AI insights, price trends, seasonal tips

---

## Task 2: 5-Step Onboarding Wizard

**Files:**
- `src/components/onboarding/onboarding-wizard.tsx`
- `src/app/[locale]/onboarding/page.tsx`
- `src/modules/onboarding/services/setup.service.ts`

Steps:
1. Business name & type (select: rice mill, cassava, cashew, retail, other)
2. Base currency (USD/KHR)
3. Add first product
4. Add first supplier (optional)
5. Done → redirect to dashboard

Apply industry template for default categories.

---

## Task 3: PWA Manifest & Icons

**Files:**
- `public/manifest.json`
- `public/icons/` (192px, 512px)
- `src/app/layout.tsx` (add manifest link)

Enable:
- Add to home screen
- App icon
- Standalone mode

---

## Task 4: Service Worker & Offline

**Files:**
- `public/sw.js`
- `src/lib/offline-db.ts`

Features:
- Cache static assets
- IndexedDB for offline data
- Queue mutations when offline
- Sync when back online
- Last-write-wins for conflicts
- Manual review queue for financial conflicts

---

## Task 5: IndexedDB Schema

**Files:**
- `src/lib/indexeddb.ts`

Tables:
- `offline_transactions`
- `offline_products`
- `offline_contacts`
- `sync_queue`

---

## Task 6: Telegram Bot Notification

**Files:**
- `src/services/notification.service.ts`
- `src/services/telegram.service.ts`
- `src/app/api/notifications/preferences/route.ts`

Features:
- Connect Telegram account
- Preferences: daily summary, urgent alerts, invoice reminders
- `/start` command to link account

---

## Task 7: Notification Preferences UI

**Files:**
- `src/app/[locale]/settings/notifications/page.tsx`
- `src/components/settings/notification-preferences.tsx`

Toggle:
- Daily summary
- Urgent alerts
- Invoice reminders
- Price alerts

---

## Task 8: Settings Pages

**Files:**
- `src/app/[locale]/settings/page.tsx`
- `src/app/[locale]/settings/profile/page.tsx`
- `src/app/[locale]/settings/business/page.tsx`
- `src/app/[locale]/settings/language/page.tsx`

Settings:
- Profile (name, email)
- Business (name, type, currency)
- Language (KH/EN/ZH)
- Notifications
- Subscription status

---

## Task 9: Final Verification

Run tests, verify build, count routes, test PWA install flow.
