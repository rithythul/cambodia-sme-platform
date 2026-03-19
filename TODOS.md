# TODOS

## Deferred Features

### 1. ABA/Wing Bank API Integration
**What:** Direct integration with ABA and Wing bank APIs for automatic transaction import and reconciliation.
**Why:** Automatic reconciliation is the #1 time-saver for bookkeeping. Manual entry is the biggest friction point.
**Pros:** Eliminates manual data entry for bank transactions, enables real-time balance tracking.
**Cons:** Requires business partnership agreements, API documentation may be limited, ongoing maintenance for API changes.
**Context:** Launch with KHQR + manual entry. Bank APIs require formal agreements. Once secured, this becomes the highest-value feature to add.
**Depends on:** Business agreements with ABA Bank and Wing.

### 2. CSV/PDF Bank Statement Import
**What:** Allow users to upload bank statements (CSV or PDF) for semi-automatic transaction matching.
**Why:** Bridges the gap between manual entry and direct API integration. Works with any bank.
**Pros:** No bank partnership needed, works universally, AI can parse and categorize statement lines.
**Cons:** Not real-time, requires PDF parsing (messy), user effort to download and upload statements.
**Context:** Good interim solution before bank APIs are available. Can use Gemini to parse PDF statements intelligently.
**Depends on:** Nothing — can build anytime.

### 3. WhatsApp/Telegram OTP Authentication
**What:** Add WhatsApp or Telegram as OTP delivery channels alongside SMS.
**Why:** SMS costs $0.02-0.10 per message. At scale, free-tier OTP costs become significant. WhatsApp/Telegram are near-free.
**Pros:** Dramatically lower auth costs, most Cambodians already use these apps.
**Cons:** Less conventional, requires WhatsApp Business API or Telegram Bot setup, some users may not have these apps.
**Context:** Monitor SMS costs after launch. If per-user auth cost exceeds target, prioritize this. Most Cambodian smartphone users have Telegram.
**Depends on:** Launch data on SMS cost per active user.

### 4. Multi-Organization Support
**What:** Allow one user account to manage multiple businesses/organizations with easy switching.
**Why:** Some business owners run multiple operations (e.g., rice milling + transport + retail).
**Pros:** Serves power users, natural premium upsell, increases stickiness.
**Cons:** Adds complexity to auth context, RLS policies need org-switching support, UI needs org picker.
**Context:** Current design: one user = one org. Data model already has org_id separation (RLS), so the DB layer supports this. Main work is auth context + UI.
**Depends on:** User feedback indicating demand from multi-business owners.

### 5. Admin Dashboard
**What:** Internal admin panel for platform management: community moderation, anomaly review, AI cost monitoring per org, platform-wide metrics, user management.
**Why:** The expanded scope (community, price intelligence, loan scoring, fraud detection) generates data and events that need human oversight. Without an admin panel, you'll be running raw SQL queries to manage the platform.
**Pros:** Operational efficiency, faster incident response, better fraud detection, community health.
**Cons:** Development time for an internal tool that users never see.
**Context:** Use direct DB queries and pg-boss dashboard for launch. Build admin panel once operational patterns are clear (what do you actually need to check daily?). Consider using a low-code admin framework (e.g., AdminJS, Retool) to speed this up.
**Effort:** M (human) → S (CC)
**Priority:** P2 — needed within 1 month of launch
**Depends on:** Nothing — can build anytime.

### 6. Product Analytics (PostHog/Mixpanel)
**What:** User behavior tracking: DAU/MAU, feature usage, funnel conversion (free → premium), drop-off points, session recordings.
**Why:** A freemium business lives or dies on conversion and retention metrics. Without analytics, you can't optimize the free-to-premium funnel or know which features drive value.
**Pros:** Data-driven product decisions, conversion optimization, churn prediction.
**Cons:** Privacy considerations (must comply with Cambodia's data protection norms), adds a tracking dependency.
**Context:** PostHog is open-source and self-hostable on DigitalOcean (stays in your infra, good for data sovereignty). Mixpanel is SaaS but easier to set up. Recommend PostHog for privacy and cost.
**Effort:** S (human) → S (CC)
**Priority:** P1 — should be added within 2 weeks of launch
**Depends on:** Nothing — can integrate anytime.
