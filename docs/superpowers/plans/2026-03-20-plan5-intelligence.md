# Plan 5: Intelligence & Growth

> **Goal:** Build proactive AI advisor, price intelligence, loan readiness scoring, community features, seasonal calendar, and gamification.

**Tech Stack:** pg-boss (background jobs), Prisma, Gemini API

**Depends on:** Plan 4 (AI Layer)

---

## Task 1: Proactive AI Advisor

**Files:**
- `src/modules/intelligence/services/advisor.service.ts`
- `src/modules/intelligence/jobs/daily-analysis.job.ts`
- `src/app/api/insights/route.ts`

Daily batch analysis:
- Scan for anomalies (unusual spending, low stock, overdue invoices)
- Generate actionable insights
- Store in `Insight` table
- Push urgent alerts via Telegram

---

## Task 2: Price Intelligence

**Files:**
- `src/modules/intelligence/services/price-intel.service.ts`
- `src/app/api/price-benchmarks/route.ts`

Features:
- Anonymize transaction data
- Aggregate prices by product/region
- Apply differential privacy noise
- Require 5+ orgs minimum for any benchmark
- Show: "Your rice price: $0.40/kg, Regional avg: $0.38/kg"

---

## Task 3: Loan Readiness Score

**Files:**
- `src/modules/intelligence/services/loan-score.service.ts`
- `src/app/api/loan-score/route.ts`

Scoring engine (0-100):
- Transaction consistency (30 pts)
- Revenue growth (20 pts)
- Profit margin (20 pts)
- Record completeness (15 pts)
- No anomalies/fraud signals (15 pts)

Include audit trail for bank partner review.

---

## Task 4: Anomaly Detection

**Files:**
- `src/modules/intelligence/services/anomaly.service.ts`

Detect:
- Unusual transaction amounts
- Suspicious patterns (potential fraud)
- Missing data periods
- Store flags in `Anomaly` table

---

## Task 5: Community Forum

**Files:**
- `src/modules/community/schemas/post.ts`
- `src/modules/community/services/post.service.ts`
- `src/app/api/community/posts/route.ts`
- `src/app/[locale]/community/page.tsx`
- `src/modules/community/components/post-list.tsx`
- `src/modules/community/components/post-form.tsx`

Features:
- Discussion posts
- Moderation queue
- Anonymous posting option

---

## Task 6: Buyer-Supplier Matching

**Files:**
- `src/modules/community/services/matching.service.ts`
- `src/app/api/community/matches/route.ts`

Match buyers with suppliers based on:
- Product types
- Location/region
- Volume requirements

---

## Task 7: Seasonal Crop Calendar

**Files:**
- `src/modules/intelligence/services/seasonal.service.ts`
- `src/app/api/seasonal-events/route.ts`
- `src/modules/intelligence/components/seasonal-calendar.tsx`

Pre-populate for Cambodia:
- Rice planting/harvest seasons
- Cashew season
- Cassava season
- Send alerts for upcoming events

---

## Task 8: Gamification

**Files:**
- `src/modules/gamification/services/streak.service.ts`
- `src/modules/gamification/services/achievement.service.ts`
- `src/app/api/streaks/route.ts`
- `src/app/api/achievements/route.ts`

Features:
- Daily login/transaction streaks
- Milestone badges (first sale, 100 transactions, etc.)
- Progress towards loan score threshold

---

## Task 9: Final Verification

Run tests, verify build, count routes.
